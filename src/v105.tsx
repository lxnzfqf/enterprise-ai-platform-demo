import { useEffect, useMemo, useRef, useState } from "react";
import * as I from "lucide-react";

type AutomationTask = {
  id: string;
  name: string;
  desc: string;
  trigger: string;
  owner: string;
  enabled: boolean;
  runs: number;
  successRate: number;
  lastRun: string;
  steps: string[];
  tone: string;
};
type RunLog = {
  id: string;
  task: string;
  time: string;
  status: "成功" | "执行中" | "已停止";
  detail: string;
};

const demoTasks: AutomationTask[] = [
  {
    id: "AUTO-KNOWLEDGE",
    name: "道路测试规范智能更新",
    desc: "检测受控文档新版本，自动解析差异、更新知识图谱并通知受影响岗位。",
    trigger: "知识库出现新版本",
    owner: "质量与安全部",
    enabled: true,
    runs: 286,
    successRate: 99.3,
    lastRun: "今天 09:42",
    steps: [
      "发现 V4.2 新版本",
      "解析 18 项条款变化",
      "更新 36 个图谱关系",
      "通知 684 名测试人员",
    ],
    tone: "#1677ff",
  },
  {
    id: "AUTO-TRAINING",
    name: "岗位培训缺口自动跟进",
    desc: "根据岗位授权和课程进度识别培训缺口，生成学习计划与到期提醒。",
    trigger: "每日 08:30",
    owner: "人力资源部",
    enabled: true,
    runs: 128,
    successRate: 98.6,
    lastRun: "今天 08:30",
    steps: [
      "扫描 3,000 人岗位档案",
      "识别 76 项能力缺口",
      "生成个性化学习路径",
      "发送 42 条到期提醒",
    ],
    tone: "#7656e8",
  },
  {
    id: "AUTO-QUALITY",
    name: "AI 回答质量自动抽检",
    desc: "抽样高频和低置信回答，校验引用有效性并创建知识治理任务。",
    trigger: "每 500 次问答",
    owner: "知识运营组",
    enabled: true,
    runs: 94,
    successRate: 97.9,
    lastRun: "昨天 18:00",
    steps: [
      "抽样 120 条回答",
      "核验 238 条引用来源",
      "定位 3 个知识盲区",
      "创建治理任务并分派",
    ],
    tone: "#0cae92",
  },
  {
    id: "AUTO-DEFECT",
    name: "高严重度缺陷知识沉淀",
    desc: "S0/S1 缺陷闭环后自动提炼根因、验证方法和复用经验，关联项目空间。",
    trigger: "高严重度缺陷关闭",
    owner: "项目管理部",
    enabled: true,
    runs: 57,
    successRate: 100,
    lastRun: "昨天 16:18",
    steps: [
      "读取缺陷闭环材料",
      "提炼根因与修复策略",
      "关联 12 条测试用例",
      "沉淀项目复盘卡片",
    ],
    tone: "#e9822f",
  },
];
const seedLogs: RunLog[] = [
  {
    id: "L1",
    task: "道路测试规范智能更新",
    time: "09:42:16",
    status: "成功",
    detail: "耗时 12.8 秒 · 更新 36 个知识关系",
  },
  {
    id: "L2",
    task: "岗位培训缺口自动跟进",
    time: "08:30:21",
    status: "成功",
    detail: "耗时 18.4 秒 · 触达 42 名员工",
  },
  {
    id: "L3",
    task: "AI 回答质量自动抽检",
    time: "昨天 18:00",
    status: "成功",
    detail: "耗时 9.7 秒 · 创建 3 项治理任务",
  },
];

const readLocal = () => {
  try {
    return JSON.parse(
      localStorage.getItem("roadmind-automations-local-v105") || "[]",
    ) as AutomationTask[];
  } catch {
    return [];
  }
};

export function AutomationSpotlight({ open }: { open: () => void }) {
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setPulse((x) => (x + 1) % 4), 1500);
    return () => clearInterval(timer);
  }, []);
  const nodes = [
    ["感知文档", I.ScanSearch],
    ["AI 解析", I.BrainCircuit],
    ["知识图谱", I.Network],
    ["员工触达", I.Send],
  ] as const;
  return (
    <section className="automation-spotlight">
      <div className="autospot-copy">
        <span>
          <I.Zap /> AI AUTOMATION
        </span>
        <h3>企业知识正在主动流动</h3>
        <p>规范更新、培训跟进、质量抽检与缺陷复盘由智能体持续编排。</p>
        <button onClick={open}>
          进入自动化中心 <I.ArrowRight />
        </button>
      </div>
      <div className="autospot-flow">
        {nodes.map(([label, Icon], i) => (
          <div className={pulse === i ? "active" : ""} key={label}>
            <i>
              <Icon />
            </i>
            <b>{label}</b>
            {i < nodes.length - 1 && (
              <em>
                <small />
              </em>
            )}
          </div>
        ))}
      </div>
      <div className="autospot-kpi">
        <b>565</b>
        <span>本月自动执行</span>
        <strong>99.1%</strong>
        <span>任务成功率</span>
      </div>
    </section>
  );
}

export function AutomationCenter({ demo }: { demo: boolean }) {
  const localInitial = useMemo(readLocal, [demo]);
  const [tasks, setTasks] = useState<AutomationTask[]>(() =>
    demo ? demoTasks : localInitial,
  );
  const [selectedId, setSelectedId] = useState(() => demoTasks[0].id),
    [filter, setFilter] = useState("全部"),
    [runningId, setRunningId] = useState(""),
    [stage, setStage] = useState(-1),
    [progress, setProgress] = useState(0),
    [logs, setLogs] = useState<RunLog[]>(() => (demo ? seedLogs : [])),
    [modal, setModal] = useState(false),
    [celebrate, setCelebrate] = useState(false),
    [query, setQuery] = useState("");
  const [form, setForm] = useState({
    name: "传感器标定异常自动复盘",
    trigger: "缺陷关闭时",
    owner: "感知测试组",
  });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (timer.current) clearInterval(timer.current);
    const next = demo ? demoTasks : readLocal();
    setTasks(next);
    setSelectedId(next[0]?.id || "");
    setLogs(demo ? seedLogs : []);
    setRunningId("");
    setStage(-1);
    setProgress(0);
  }, [demo]);
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );
  const persist = (next: AutomationTask[]) => {
    setTasks(next);
    if (!demo)
      localStorage.setItem(
        "roadmind-automations-local-v105",
        JSON.stringify(next),
      );
  };
  const selected = tasks.find((x) => x.id === selectedId) || tasks[0];
  const visible = tasks.filter(
    (x) =>
      (filter === "全部" ||
        (filter === "已启用" && x.enabled) ||
        (filter === "需关注" && x.successRate < 99)) &&
      `${x.name}${x.owner}${x.trigger}`.includes(query),
  );
  const run = (task: AutomationTask) => {
    if (runningId) return;
    setSelectedId(task.id);
    setRunningId(task.id);
    setStage(0);
    setProgress(4);
    setCelebrate(false);
    setLogs((x) => [
      {
        id: crypto.randomUUID(),
        task: task.name,
        time: "刚刚",
        status: "执行中",
        detail: "智能体已接收任务，正在建立执行上下文",
      },
      ...x,
    ]);
    let value = 4;
    timer.current = setInterval(() => {
      value = Math.min(100, value + 4 + Math.floor(Math.random() * 7));
      const nextStage = Math.min(
        task.steps.length - 1,
        Math.floor(value / (100 / task.steps.length)),
      );
      setProgress(value);
      setStage(nextStage);
      if (value >= 100) {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        setRunningId("");
        setCelebrate(true);
        setTimeout(() => setCelebrate(false), 2600);
        persist(
          tasks.map((x) =>
            x.id === task.id ? { ...x, runs: x.runs + 1, lastRun: "刚刚" } : x,
          ),
        );
        setLogs((x) =>
          x.map((l, i) =>
            i === 0
              ? {
                  ...l,
                  status: "成功",
                  detail: `耗时 ${(8 + Math.random() * 7).toFixed(1)} 秒 · ${task.steps.at(-1)}`,
                }
              : l,
          ),
        );
      }
    }, 360);
  };
  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setRunningId("");
    setLogs((x) =>
      x.map((l, i) =>
        i === 0 && l.status === "执行中"
          ? { ...l, status: "已停止", detail: `在 ${progress}% 由用户主动停止` }
          : l,
      ),
    );
  };
  const toggle = (id: string) =>
    persist(
      tasks.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)),
    );
  const create = () => {
    if (!form.name.trim()) {
      alert("请填写自动化任务名称");
      return;
    }
    const task: AutomationTask = {
      id: `AUTO-${Date.now().toString().slice(-6)}`,
      name: form.name.trim(),
      desc: "根据配置的业务触发条件，调用企业知识、AI 分析与通知能力完成闭环。",
      trigger: form.trigger,
      owner: form.owner,
      enabled: true,
      runs: 0,
      successRate: 100,
      lastRun: "尚未运行",
      steps: [
        "接收业务触发事件",
        "检索关联企业知识",
        "执行 AI 分析与决策",
        "保存结果并通知责任人",
      ],
      tone: "#1677ff",
    };
    const next = [task, ...tasks];
    persist(next);
    setSelectedId(task.id);
    setModal(false);
    setForm({
      name: "传感器标定异常自动复盘",
      trigger: "缺陷关闭时",
      owner: "感知测试组",
    });
  };
  if (!demo && tasks.length === 0)
    return (
      <>
        <div className="pageintro">
          <div>
            <h1>AI 自动化编排中心</h1>
            <p>普通模式只保存你在本机创建和执行的自动化任务。</p>
          </div>
          <button className="btn" onClick={() => setModal(true)}>
            <I.Plus /> 新建自动化
          </button>
        </div>
        <div className="card automation-empty">
          <I.Workflow />
          <h2>创建第一条业务自动化</h2>
          <p>
            将知识更新、培训提醒、质量抽检或缺陷复盘编排成可重复执行的智能任务。
          </p>
          <button className="btn" onClick={() => setModal(true)}>
            新建自动化规则
          </button>
        </div>
        {modal && (
          <CreateModal
            form={form}
            setForm={setForm}
            close={() => setModal(false)}
            create={create}
          />
        )}
      </>
    );
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>AI 自动化编排中心</h1>
          <p>让知识、培训、质量与项目经验在业务事件发生时自动流动。</p>
        </div>
        <div className="pageactions">
          <span className="automation-live">
            <i /> Automation Engine 在线
          </span>
          <button className="btn soft" onClick={() => setModal(true)}>
            <I.Plus /> 新建规则
          </button>
          <button
            className="btn"
            disabled={!!runningId || !selected}
            onClick={() => selected && run(selected)}
          >
            <I.Play /> 运行当前任务
          </button>
        </div>
      </div>
      <section className="automation-kpis">
        {[
          [
            tasks.reduce((n, x) => n + x.runs, 0),
            "累计自动执行",
            I.Activity,
            "#1677ff",
          ],
          [
            tasks.filter((x) => x.enabled).length,
            "运行中规则",
            I.Workflow,
            "#7656e8",
          ],
          [
            `${tasks.length ? Math.round((tasks.reduce((n, x) => n + x.successRate, 0) / tasks.length) * 10) / 10 : 0}%`,
            "任务成功率",
            I.BadgeCheck,
            "#0cae92",
          ],
          ["312h", "本月节约工时", I.Clock3, "#e9822f"],
        ].map(([value, label, Icon, color]: any) => (
          <div className="card" key={label}>
            <i style={{ background: `${color}18`, color }}>
              <Icon />
            </i>
            <span>
              <b>{value}</b>
              <small>{label}</small>
            </span>
            <em>实时</em>
          </div>
        ))}
      </section>
      <div className="automation-layout">
        <aside className="card automation-list">
          <div className="automation-search">
            <I.Search />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索任务或责任部门…"
            />
          </div>
          <div className="automation-filters">
            {["全部", "已启用", "需关注"].map((x) => (
              <button
                className={filter === x ? "active" : ""}
                onClick={() => setFilter(x)}
                key={x}
              >
                {x}
              </button>
            ))}
          </div>
          {visible.map((task) => (
            <button
              className={
                "automation-item " + (selected?.id === task.id ? "active" : "")
              }
              onClick={() => setSelectedId(task.id)}
              key={task.id}
            >
              <i style={{ background: task.tone }}>
                <I.Bot />
              </i>
              <span>
                <b>{task.name}</b>
                <small>
                  {task.trigger} · {task.lastRun}
                </small>
              </span>
              <em className={task.enabled ? "enabled" : ""}>
                {task.enabled ? "启用" : "停用"}
              </em>
            </button>
          ))}
        </aside>
        {selected && (
          <main className="automation-main">
            <div className="card automation-canvas">
              <div className="automation-canvas-head">
                <div>
                  <span>{selected.id}</span>
                  <h2>{selected.name}</h2>
                  <p>{selected.desc}</p>
                </div>
                <button
                  className={"toggle " + (selected.enabled ? "on" : "")}
                  onClick={() => toggle(selected.id)}
                >
                  <i />
                </button>
              </div>
              <div className="agent-flow">
                {selected.steps.map((step, i) => {
                  const Icon =
                    [I.RadioTower, I.BrainCircuit, I.Network, I.Send][i] ||
                    I.Check;
                  const state =
                    runningId === selected.id
                      ? i < stage
                        ? "done"
                        : i === stage
                          ? "running"
                          : "wait"
                      : progress === 100
                        ? "done"
                        : "wait";
                  return (
                    <div className={state} key={step}>
                      <i>
                        <Icon />
                      </i>
                      <b>Agent {i + 1}</b>
                      <span>{step}</span>
                      {i < selected.steps.length - 1 && (
                        <em>
                          <small />
                        </em>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="automation-progress">
                <div>
                  <span>
                    {runningId
                      ? `正在执行 Agent ${stage + 1}`
                      : progress === 100
                        ? "最近一次执行完成"
                        : "等待业务事件触发"}
                  </span>
                  <b>{progress}%</b>
                </div>
                <div>
                  <i style={{ width: `${progress}%` }} />
                </div>
              </div>
              <div className="automation-actions">
                <button className="btn soft" onClick={() => setProgress(0)}>
                  <I.RotateCcw /> 重置演示
                </button>
                {runningId ? (
                  <button className="btn danger" onClick={stop}>
                    <I.Square /> 停止任务
                  </button>
                ) : (
                  <button
                    className="btn"
                    disabled={!selected.enabled}
                    onClick={() => run(selected)}
                  >
                    <I.Play /> 立即运行全链路
                  </button>
                )}
              </div>
              {celebrate && (
                <div className="automation-success">
                  <div>
                    <I.Check />
                  </div>
                  <h3>自动化闭环完成</h3>
                  <p>{selected.steps.at(-1)}</p>
                  {Array.from({ length: 12 }, (_, i) => (
                    <i style={{ "--i": i } as any} key={i} />
                  ))}
                </div>
              )}
            </div>
            <div className="automation-side">
              <div className="card automation-detail">
                <h3>触发与治理</h3>
                <label>
                  <span>触发条件</span>
                  <b>{selected.trigger}</b>
                </label>
                <label>
                  <span>责任部门</span>
                  <b>{selected.owner}</b>
                </label>
                <label>
                  <span>累计执行</span>
                  <b>{selected.runs} 次</b>
                </label>
                <label>
                  <span>成功率</span>
                  <b>{selected.successRate}%</b>
                </label>
              </div>
              <div className="card automation-telemetry">
                <div>
                  <h3>实时执行脉冲</h3>
                  <span>最近 12 小时</span>
                </div>
                <section>
                  {[38, 62, 47, 80, 55, 92, 68, 76, 44, 88, 64, 96].map(
                    (h, i) => (
                      <i
                        style={{ height: `${h}%` }}
                        className={i === 11 ? "live" : ""}
                        key={i}
                      />
                    ),
                  )}
                </section>
                <small>
                  <i /> 当前引擎负载 36% · 队列正常
                </small>
              </div>
            </div>
          </main>
        )}
      </div>
      <div className="card automation-logs">
        <div className="cardhead">
          <div>
            <h3>实时执行日志</h3>
            <span>所有动作均可追踪、可停止、可审计</span>
          </div>
          <button onClick={() => setLogs([])}>清空当前日志</button>
        </div>
        {logs.length ? (
          logs.slice(0, 6).map((log) => (
            <div key={log.id}>
              <i className={log.status}>
                <I.CheckCircle2 />
              </i>
              <span>
                <b>{log.task}</b>
                <small>{log.detail}</small>
              </span>
              <em className={log.status}>{log.status}</em>
              <time>{log.time}</time>
            </div>
          ))
        ) : (
          <div className="automation-no-log">
            暂无执行日志，运行一条任务后将在这里实时记录。
          </div>
        )}
      </div>
      {modal && (
        <CreateModal
          form={form}
          setForm={setForm}
          close={() => setModal(false)}
          create={create}
        />
      )}
    </>
  );
}

function CreateModal({
  form,
  setForm,
  close,
  create,
}: {
  form: { name: string; trigger: string; owner: string };
  setForm: (x: any) => void;
  close: () => void;
  create: () => void;
}) {
  return (
    <div className="overlay" onMouseDown={close}>
      <div
        className="modal automation-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modalhead">
          <h3>新建 AI 自动化规则</h3>
          <button onClick={close}>
            <I.X />
          </button>
        </div>
        <div>
          <label>
            规则名称
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label>
            触发条件
            <select
              value={form.trigger}
              onChange={(e) => setForm({ ...form, trigger: e.target.value })}
            >
              <option>缺陷关闭时</option>
              <option>知识文档更新时</option>
              <option>每天定时执行</option>
              <option>培训即将到期时</option>
              <option>问答低置信时</option>
            </select>
          </label>
          <label>
            责任部门
            <select
              value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })}
            >
              <option>感知测试组</option>
              <option>质量与安全部</option>
              <option>人力资源部</option>
              <option>项目管理部</option>
              <option>知识运营组</option>
            </select>
          </label>
          <div>
            <button className="btn soft" onClick={close}>
              取消
            </button>
            <button className="btn" onClick={create}>
              <I.Workflow /> 创建并启用
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
