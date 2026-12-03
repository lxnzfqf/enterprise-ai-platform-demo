import { contextBridge, ipcRenderer } from "electron";

const activeChatIds = new Set<string>();
contextBridge.exposeInMainWorld("roadmind", {
  getConfig: () => ipcRenderer.invoke("model:get-config"),
  getHistory: () => ipcRenderer.invoke("history:get"),
  saveHistory: (history: unknown) =>
    ipcRenderer.invoke("history:save", history),
  getLiveData: () => ipcRenderer.invoke("live-data:get"),
  saveLiveData: (data: unknown) => ipcRenderer.invoke("live-data:save", data),
  saveConfig: (config: unknown) =>
    ipcRenderer.invoke("model:save-config", config),
  testConnection: (config: unknown) => ipcRenderer.invoke("model:test", config),
  listModels: (config: unknown) => ipcRenderer.invoke("model:list", config),
  chatStream: (request: unknown, onChunk: (chunk: string) => void) =>
    new Promise<string>((resolve, reject) => {
      const id = crypto.randomUUID();
      activeChatIds.add(id);
      const chunkChannel = `model:chunk:${id}`,
        doneChannel = `model:done:${id}`,
        errorChannel = `model:error:${id}`;
      const cleanup = () => {
        activeChatIds.delete(id);
        ipcRenderer.removeAllListeners(chunkChannel);
        ipcRenderer.removeAllListeners(doneChannel);
        ipcRenderer.removeAllListeners(errorChannel);
      };
      ipcRenderer.on(chunkChannel, (_, chunk: string) => {
        if (typeof chunk === "string") onChunk(chunk);
      });
      ipcRenderer.once(doneChannel, (_, full: string) => {
        cleanup();
        resolve(full);
      });
      ipcRenderer.once(errorChannel, (_, message: string) => {
        cleanup();
        reject(new Error(message));
      });
      ipcRenderer.send("model:chat-start", { id, request });
    }),
  cancel: () => {
    activeChatIds.forEach((id) => ipcRenderer.send("model:cancel", id));
  },
  setZoomFactor: (factor: number) =>
    ipcRenderer.send("window:set-zoom", factor),
  windowAction: (action: "min" | "max" | "close") =>
    ipcRenderer.send("window:action", action),
});
