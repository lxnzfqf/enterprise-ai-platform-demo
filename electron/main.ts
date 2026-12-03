import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  safeStorage,
  session,
} from "electron";
import path from "path";
import fs from "fs";

app.setPath(
  "userData",
  path.join(app.getPath("appData"), "RoadMind Demo 1.0.5"),
);

type ModelMode = "demo" | "ollama" | "openai";
type ModelConfig = {
  mode: ModelMode;
  endpoint: string;
  model: string;
  apiKey: string;
  temperature: number;
  maxTokens: number;
  timeoutMs: number;
  systemPrompt: string;
  stream: boolean;
};
type ChatMessage = { role: "user" | "assistant"; content: string };
const defaults: ModelConfig = {
  mode: "demo",
  endpoint: "http://127.0.0.1:11434/api/chat",
  model: "qwen3:8b",
  apiKey: "",
  temperature: 0.35,
  maxTokens: 2048,
  timeoutMs: 60000,
  systemPrompt:
    "你是汽车智能驾驶测试企业的知识助手。回答应准确、清晰，并优先引用企业知识库。",
  stream: true,
};
const controllers = new Map<string, AbortController>();
const configPath = () =>
  path.join(app.getPath("userData"), "model-config.json");
const historyPath = () =>
  path.join(app.getPath("userData"), "chat-history.json");
const liveDataPath = () =>
  path.join(app.getPath("userData"), "platform-live-data.json");
const emptyLiveData = () => ({
  documentCount: 0,
  coverage: 0,
  activeEmployees: 0,
  accuracy: 0,
  trainingCompletion: 0,
  savedHours: 0,
  qaCount: 0,
  departments: [],
  dailyTrend: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"].map(
    (n) => ({ n, q: 0, u: 0 }),
  ),
  updatedAt: new Date().toISOString(),
});
const getLiveData = () => {
  try {
    return {
      ...emptyLiveData(),
      ...JSON.parse(fs.readFileSync(liveDataPath(), "utf8")),
    };
  } catch {
    const data = emptyLiveData();
    fs.writeFileSync(liveDataPath(), JSON.stringify(data, null, 2));
    return data;
  }
};
const saveLiveData = (data: unknown) => {
  if (!data || typeof data !== "object") throw new Error("数据格式无效");
  fs.writeFileSync(liveDataPath(), JSON.stringify(data, null, 2));
  return data;
};

function validateConfig(value: unknown): ModelConfig {
  if (!value || typeof value !== "object") throw new Error("模型配置格式无效");
  const v = value as Partial<ModelConfig>;
  if (!["demo", "ollama", "openai"].includes(String(v.mode)))
    throw new Error("不支持的服务类型");
  const endpoint = String(v.endpoint || defaults.endpoint).trim();
  let parsed: URL;
  try {
    parsed = new URL(endpoint);
  } catch {
    throw new Error("接口地址格式不正确");
  }
  if (
    !["http:", "https:"].includes(parsed.protocol) ||
    !["127.0.0.1", "localhost", "::1", "[::1]"].includes(parsed.hostname)
  )
    throw new Error("仅允许连接本机 HTTP/HTTPS 模型服务");
  const model = String(v.model || "").trim();
  if (!model || model.length > 128) throw new Error("模型名称不能为空或过长");
  const apiKey = String(v.apiKey || "");
  if (apiKey.length > 4096) throw new Error("API Key 长度异常");
  const temperature = Number(v.temperature);
  if (!Number.isFinite(temperature) || temperature < 0 || temperature > 2)
    throw new Error("Temperature 应在 0–2 之间");
  const maxTokens = Math.round(Number(v.maxTokens));
  if (!Number.isFinite(maxTokens) || maxTokens < 64 || maxTokens > 32768)
    throw new Error("最大输出长度应在 64–32768 之间");
  const timeoutMs = Math.round(Number(v.timeoutMs ?? defaults.timeoutMs));
  if (!Number.isFinite(timeoutMs) || timeoutMs < 3000 || timeoutMs > 300000)
    throw new Error("请求超时应在 3–300 秒之间");
  const systemPrompt = String(v.systemPrompt || "");
  if (systemPrompt.length > 12000) throw new Error("系统提示词过长");
  return {
    mode: v.mode as ModelMode,
    endpoint,
    model,
    apiKey,
    temperature,
    maxTokens,
    timeoutMs,
    systemPrompt,
    stream: v.stream !== false,
  };
}
function load(): ModelConfig {
  try {
    const stored = JSON.parse(
      fs.readFileSync(configPath(), "utf8"),
    ) as Partial<ModelConfig> & { apiKeyEncrypted?: string };
    let apiKey = "";
    if (stored.apiKeyEncrypted && safeStorage.isEncryptionAvailable())
      apiKey = safeStorage.decryptString(
        Buffer.from(stored.apiKeyEncrypted, "base64"),
      );
    return validateConfig({ ...defaults, ...stored, apiKey });
  } catch {
    return defaults;
  }
}
function save(value: unknown) {
  const config = validateConfig(value),
    { apiKey, ...safeConfig } = config;
  const persisted: Record<string, unknown> = { ...safeConfig };
  if (apiKey) {
    if (!safeStorage.isEncryptionAvailable())
      throw new Error("当前系统无法安全保存 API Key");
    persisted.apiKeyEncrypted = safeStorage
      .encryptString(apiKey)
      .toString("base64");
  }
  fs.writeFileSync(configPath(), JSON.stringify(persisted, null, 2));
  return config;
}
function listUrl(config: ModelConfig) {
  const u = new URL(config.endpoint);
  u.pathname = config.mode === "ollama" ? "/api/tags" : "/v1/models";
  u.search = "";
  u.hash = "";
  return u.toString();
}
async function jsonFetch(url: string, init: RequestInit, timeout: number) {
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), timeout);
  try {
    const r = await fetch(url, { ...init, signal: controller.signal });
    if (!r.ok) throw new Error(`服务返回 HTTP ${r.status}`);
    return await r.json();
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError")
      throw new Error(`连接超时（${Math.round(timeout / 1000)} 秒）`);
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
function validateMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 100)
    throw new Error("会话消息数量无效");
  return value.map((item) => {
    if (
      !item ||
      !["user", "assistant"].includes(item.role) ||
      typeof item.content !== "string" ||
      item.content.length > 50000
    )
      throw new Error("会话消息格式无效");
    return { role: item.role, content: item.content } as ChatMessage;
  });
}
function extractChunk(mode: ModelMode, data: any) {
  return mode === "ollama"
    ? data?.message?.content
    : data?.choices?.[0]?.delta?.content;
}
async function streamChat(
  event: Electron.IpcMainEvent,
  idValue: unknown,
  payload: unknown,
) {
  const id = String(idValue || "");
  if (!/^[a-zA-Z0-9-]{8,80}$/.test(id)) return;
  try {
    if (!payload || typeof payload !== "object")
      throw new Error("模型请求格式无效");
    const request = payload as { config: unknown; messages: unknown },
      config = validateConfig(request.config),
      messages = validateMessages(request.messages);
    if (config.mode === "demo")
      throw new Error("离线演示回答应由应用内置模型生成");
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (config.apiKey) headers.Authorization = `Bearer ${config.apiKey}`;
    const body =
      config.mode === "ollama"
        ? {
            model: config.model,
            messages: [
              { role: "system", content: config.systemPrompt },
              ...messages,
            ],
            stream: config.stream,
            options: {
              temperature: config.temperature,
              num_predict: config.maxTokens,
            },
          }
        : {
            model: config.model,
            messages: [
              { role: "system", content: config.systemPrompt },
              ...messages,
            ],
            stream: config.stream,
            temperature: config.temperature,
            max_tokens: config.maxTokens,
          };
    const controller = new AbortController();
    controllers.set(id, controller);
    const timer = setTimeout(() => controller.abort(), config.timeoutMs);
    let full = "";
    try {
      const response = await fetch(config.endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`模型服务返回 HTTP ${response.status}`);
      if (!config.stream) {
        const data = await response.json();
        full =
          config.mode === "ollama"
            ? String(data?.message?.content || "")
            : String(data?.choices?.[0]?.message?.content || "");
        if (!full) throw new Error("模型服务返回内容格式异常");
        event.sender.send(`model:done:${id}`, full);
        return;
      }
      if (!response.body) throw new Error("模型服务未返回响应流");
      const reader = response.body.getReader(),
        decoder = new TextDecoder();
      let buffer = "";
      const consume = (raw: string) => {
        const line = raw.trim();
        if (!line || line === "data: [DONE]") return;
        try {
          const data = JSON.parse(
              line.startsWith("data:") ? line.slice(5).trim() : line,
            ),
            chunk = extractChunk(config.mode, data);
          if (chunk) {
            full += chunk;
            event.sender.send(`model:chunk:${id}`, chunk);
          }
        } catch {
          /* 分片可能尚未完整，等待后续数据 */
        }
      };
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        lines.forEach(consume);
      }
      if (buffer.trim()) consume(buffer);
      if (!full) throw new Error("模型服务返回内容格式异常");
      event.sender.send(`model:done:${id}`, full);
    } catch (e) {
      const message =
        e instanceof Error && e.name === "AbortError"
          ? "请求已停止或超时"
          : e instanceof Error
            ? e.message
            : "模型请求失败";
      event.sender.send(`model:error:${id}`, message);
    } finally {
      clearTimeout(timer);
      controllers.delete(id);
    }
  } catch (e) {
    event.sender.send(
      `model:error:${id}`,
      e instanceof Error ? e.message : "模型请求失败",
    );
  }
}
function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 680,
    show: false,
    frame: false,
    backgroundColor: "#f4f7fb",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: false,
    },
  });
  Menu.setApplicationMenu(null);
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.loadFile(path.join(__dirname, "../dist/index.html"));
  win.once("ready-to-show", () => {
    win.show();
    win.maximize();
  });
}
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler(
    (_wc, _permission, callback) => callback(false),
  );
  ipcMain.handle("model:get-config", () => load());
  ipcMain.handle("history:get", () => {
    try {
      const value = JSON.parse(fs.readFileSync(historyPath(), "utf8"));
      return Array.isArray(value) ? value.slice(0, 50) : [];
    } catch {
      return [];
    }
  });
  ipcMain.handle("history:save", (_, history: unknown) => {
    if (
      !Array.isArray(history) ||
      history.length > 50 ||
      JSON.stringify(history).length > 5_000_000
    )
      throw new Error("会话历史格式或容量超限");
    fs.writeFileSync(historyPath(), JSON.stringify(history, null, 2));
    const live = getLiveData(),
      answers = history
        .flatMap((x: any) => (Array.isArray(x?.messages) ? x.messages : []))
        .filter((x: any) => x?.role === "assistant").length;
    const today = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][
      new Date().getDay()
    ];
    live.qaCount = answers;
    live.savedHours = Math.round(answers * 0.18 * 10) / 10;
    live.activeEmployees = history.length ? 1 : 0;
    live.dailyTrend = live.dailyTrend.map((x: any) =>
      x.n === today ? { ...x, q: answers, u: history.length ? 1 : 0 } : x,
    );
    live.updatedAt = new Date().toISOString();
    saveLiveData(live);
    return history;
  });
  ipcMain.handle("live-data:get", () => getLiveData());
  ipcMain.handle("live-data:save", (_, data: unknown) => saveLiveData(data));
  ipcMain.handle("model:save-config", (_, value: unknown) => save(value));
  ipcMain.handle("model:test", async (_, value: unknown) => {
    try {
      const config = validateConfig(value);
      if (config.mode === "demo")
        return { ok: true, message: "离线演示模型可用" };
      const data = await jsonFetch(
        listUrl(config),
        {
          headers: config.apiKey
            ? { Authorization: `Bearer ${config.apiKey}` }
            : {},
          cache: "no-store",
        },
        config.timeoutMs,
      );
      const names: string[] =
        config.mode === "ollama"
          ? (data.models || []).map((x: { name: string }) => x.name)
          : (data.data || []).map((x: { id: string }) => x.id);
      return {
        ok: true,
        message: names.includes(config.model)
          ? `连接成功，模型 ${config.model} 可用`
          : `服务连接成功，但未找到 ${config.model}；可用模型：${names.join("、") || "无"}`,
      };
    } catch (e) {
      return {
        ok: false,
        message: e instanceof Error ? e.message : "连接失败",
      };
    }
  });
  ipcMain.handle("model:list", async (_, value: unknown) => {
    const config = validateConfig(value);
    if (config.mode === "demo") return ["RoadMind Demo 1.05"];
    const data = await jsonFetch(
      listUrl(config),
      {
        headers: config.apiKey
          ? { Authorization: `Bearer ${config.apiKey}` }
          : {},
        cache: "no-store",
      },
      config.timeoutMs,
    );
    return config.mode === "ollama"
      ? (data.models || []).map((x: { name: string }) => x.name)
      : (data.data || []).map((x: { id: string }) => x.id);
  });
  ipcMain.on(
    "model:chat-start",
    (event, { id, request }: any) => void streamChat(event, id, request),
  );
  ipcMain.on("model:cancel", (_event, id: unknown) => {
    const key = String(id || "");
    if (key) controllers.get(key)?.abort();
    else controllers.forEach((c) => c.abort());
  });
  ipcMain.on("window:set-zoom", (e, factor: unknown) => {
    const n = Number(factor);
    if (Number.isFinite(n)) {
      const w = BrowserWindow.fromWebContents(e.sender);
      w?.webContents.setZoomFactor(Math.min(1.5, Math.max(0.9, n)));
    }
  });
  ipcMain.on("window:action", (e, action: unknown) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    if (action === "min") w?.minimize();
    if (action === "max") w?.isMaximized() ? w.unmaximize() : w?.maximize();
    if (action === "close") w?.close();
  });
  createWindow();
});
app.on("window-all-closed", () => app.quit());
