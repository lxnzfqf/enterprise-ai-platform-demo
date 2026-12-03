import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as I from "lucide-react";
import { tourPlans, useBusiness, useTour } from "./v103";

type Feedback = {
  id: string;
  skill: string;
  question: string;
  answer: string;
  rating: "up" | "down";
  reason: string;
  createdAt: string;
  status: "已采纳" | "待分析" | "已闭环";
};
const seededFeedback: Feedback[] = [
  {
    id: "fb-1",
    skill: "汽车测试知识助手",
    question: "AEB 雨夜行人场景怎么测试？",
    answer: "建议从目标物反射率、照度、降雨量和横穿速度建立场景矩阵。",
    rating: "up",
    reason: "回答准确",
    createdAt: "2026-07-30T09:20:00",
    status: "已采纳",
  },
  {
    id: "fb-2",
    skill: "人力资源 Skill",
    question: "导师激励如何申报？",
    answer: "每季度由部门统一汇总导师激励申请。",
    rating: "down",
    reason: "引用版本过期",
    createdAt: "2026-07-30T14:35:00",
    status: "待分析",
  },
  {
    id: "fb-3",
    skill: "企业 AI 助手",
    question: "总结道路测试安全规范",
    answer: "道路测试前应完成车辆、人员、环境和软件版本检查。",
    rating: "up",
    reason: "来源清晰",
    createdAt: "2026-07-31T08:10:00",
    status: "已采纳",
  },
  {
    id: "fb-4",
    skill: "新员工培训助手",
    question: "第一周需要完成什么？",
    answer: "建议完成制度、安全与传感器基础课程。",
    rating: "down",
    reason: "内容不够完整",
    createdAt: "2026-07-31T10:05:00",
    status: "已闭环",
  },
];
const FeedbackContext = createContext({
  items: seededFeedback,
  submit: (_: Omit<Feedback, "id" | "createdAt" | "status">) => {},
  close: (_: string) => {},
});
export const useQualityFeedback = () => useContext(FeedbackContext);

export function FeedbackProvider({
  children,
  demo = localStorage.getItem("roadmind-demo-mode") !== "false",
}: {
  children: any;
  demo?: boolean;
}) {
  const [actualItems, setActualItems] = useState<Feedback[]>(() => {
      try {
        return JSON.parse(
          localStorage.getItem("roadmind-answer-feedback-v105") || "[]",
        );
      } catch {
        return [];
      }
    }),
    items = demo ? [...actualItems, ...seededFeedback] : actualItems;
  const persist = (next: Feedback[]) => {
    setActualItems(next);
    localStorage.setItem("roadmind-answer-feedback-v105", JSON.stringify(next));
  };
  const submit = (item: Omit<Feedback, "id" | "createdAt" | "status">) =>
    persist([
      {
        ...item,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        status: item.rating === "up" ? "已采纳" : "待分析",
      },
      ...actualItems,
    ]);
  const close = (id: string) =>
    persist(
      actualItems.map((x) => (x.id === id ? { ...x, status: "已闭环" } : x)),
    );
  return (
    <FeedbackContext.Provider value={{ items, submit, close }}>
      {children}
    </FeedbackContext.Provider>
  );
}

export function AnswerFeedback({
  skill,
  question,
  answer,
}: {
  skill: string;
  question: string;
  answer: string;
}) {
  const { submit } = useQualityFeedback(),
    [rating, setRating] = useState<"up" | "down" | null>(null),
    [open, setOpen] = useState(false);
  const related = question.includes("AEB")
    ? ["AEB 测试通过标准是什么？", "如何设置雨夜场景安全门禁？"]
    : question.includes("转正") || question.includes("年假")
      ? ["转正需要准备哪些材料？", "相关制度的最新版本是什么？"]
      : ["展开说明关键步骤", "列出相关企业文档"];
  const positive = () => {
    if (rating) return;
    setRating("up");
    submit({ skill, question, answer, rating: "up", reason: "回答有帮助" });
  };
  const negative = (reason: string) => {
    if (rating) return;
    setRating("down");
    setOpen(false);
    submit({ skill, question, answer, rating: "down", reason });
  };
  return (
    <>
      <div className="answerfeedback">
        <span>这个回答有帮助吗？</span>
        <button className={rating === "up" ? "picked" : ""} onClick={positive}>
          <I.ThumbsUp /> 有帮助
        </button>
        <button
          className={rating === "down" ? "picked down" : ""}
          onClick={() => setOpen(!open)}
        >
          <I.ThumbsDown /> 需改进
        </button>
        {rating && (
          <em>
            <I.Check /> 已记录
          </em>
        )}
        {open && !rating && (
          <div className="feedbackreasons">
            <b>请选择主要原因</b>
            {["内容不够完整", "回答不准确", "引用版本过期", "没有解决问题"].map(
              (x) => (
                <button onClick={() => negative(x)} key={x}>
                  {x}
                </button>
              ),
            )}
          </div>
        )}
      </div>
      <div className="relatedquestions">
        <b>
          <I.GitBranch /> 相关问题
        </b>
        {related.map((x) => (
          <button
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent("roadmind-related-question", { detail: x }),
              )
            }
            key={x}
          >
            {x}
            <I.ArrowUpRight />
          </button>
        ))}
      </div>
    </>
  );
}

const schemeMeta = [
  {
    id: "leadership",
    icon: I.Briefcase,
    title: "领导汇报",
    duration: "约 4 分钟",
    audience: "公司领导 / 管理层",
    desc: "从经营价值出发，串联项目知识、AI 问答、文档处理、培训与数据价值。",
    color: "#176fe5",
  },
  {
    id: "technical",
    icon: I.Cpu,
    title: "技术评审",
    duration: "约 4 分钟",
    audience: "技术负责人 / 测试专家",
    desc: "围绕项目资产、知识图谱、测试问答和规范解析展示技术能力。",
    color: "#6754d8",
  },
  {
    id: "onboarding",
    icon: I.GraduationCap,
    title: "新人培训",
    duration: "约 3 分钟",
    audience: "人力资源 / 新员工",
    desc: "体验新人助手、岗位课程与成长进度，展示培训闭环。",
    color: "#0b9f82",
  },
  {
    id: "governance",
    icon: I.ShieldCheck,
    title: "知识治理",
    duration: "约 4 分钟",
    audience: "知识管理员 / 质量部门",
    desc: "从知识检索、关系图谱、回答反馈进入治理任务闭环。",
    color: "#e48220",
  },
] as const;

export function DemoSchemes() {
  const { start } = useTour(),
    [selected, setSelected] = useState<keyof typeof tourPlans>("leadership");
  const active = schemeMeta.find((x) => x.id === selected)!;
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>多套演示方案</h1>
          <p>
            针对不同汇报对象预置讲解路线、重点能力和建议时长，一键进入演示。
          </p>
        </div>
        <button className="btn" onClick={() => start(selected)}>
          <I.Play /> 开始当前方案
        </button>
      </div>
      <div className="schemelayout">
        <div className="schemecards">
          {schemeMeta.map((x) => (
            <button
              className={selected === x.id ? "active" : ""}
              onClick={() => setSelected(x.id)}
              key={x.id}
              style={{ "--scheme-color": x.color } as any}
            >
              <i>
                <x.icon />
              </i>
              <span>
                <b>{x.title}</b>
                <small>{x.audience}</small>
              </span>
              <em>{x.duration}</em>
              <p>{x.desc}</p>
            </button>
          ))}
        </div>
        <div className="card schemedetail">
          <div
            className="schemetitle"
            style={{
              background: `linear-gradient(130deg,#071d45,${active.color})`,
            }}
          >
            <active.icon />
            <div>
              <small>当前方案</small>
              <h2>{active.title}</h2>
              <p>
                {active.audience} · {active.duration}
              </p>
            </div>
          </div>
          <div className="schemesteps">
            {tourPlans[selected].steps.map((step, i) => (
              <div key={step.path}>
                <i>{String(i + 1).padStart(2, "0")}</i>
                <span>
                  <b>{step.title.replace(/^\\d+ · /, "")}</b>
                  <small>{step.desc}</small>
                </span>
                <em>{step.tip.replace("建议讲解 ", "")}</em>
              </div>
            ))}
          </div>
          <button className="btn schemestart" onClick={() => start(selected)}>
            <I.Presentation /> 从第一步开始演示
          </button>
        </div>
      </div>
    </>
  );
}

export function QualityFeedback() {
  const { items, close } = useQualityFeedback(),
    [filter, setFilter] = useState<"全部" | "好评" | "待改进">("全部");
  const visible = items.filter(
    (x) =>
      filter === "全部" ||
      (filter === "好评" ? x.rating === "up" : x.rating === "down"),
  );
  const positive = items.filter((x) => x.rating === "up").length,
    rate = Math.round((positive / Math.max(items.length, 1)) * 100);
  if (items.length === 0)
    return (
      <>
        <div className="pageintro">
          <div>
            <h1>AI 回答质量反馈</h1>
            <p>普通模式只记录用户对本机真实回答提交的评价。</p>
          </div>
        </div>
        <div className="card modeempty">
          <I.MessageSquareText />
          <h2>暂无真实回答反馈</h2>
          <p>
            连接本机模型并在 AI
            工作台提交“有帮助”或“需改进”后，记录会出现在这里。
          </p>
          <small>开启演示模式可查看完整的反馈治理样例</small>
        </div>
      </>
    );
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>AI 回答质量反馈</h1>
          <p>
            汇总每条回答的用户评价、问题原因和治理状态，形成可追踪的改进闭环。
          </p>
        </div>
        <span className="tag green">
          <I.Database /> 本机记录
        </span>
      </div>
      <div className="qualitystats">
        {[
          [`${rate}%`, "回答满意率", I.ThumbsUp],
          [String(items.length), "累计反馈", I.MessageSquareText],
          [
            String(items.filter((x) => x.status === "待分析").length),
            "待分析",
            I.SearchCheck,
          ],
          [
            String(items.filter((x) => x.status === "已闭环").length),
            "已闭环",
            I.CircleCheckBig,
          ],
        ].map(([v, l, Icon]: any) => (
          <div className="card">
            <Icon />
            <span>
              <b>{v}</b>
              <small>{l}</small>
            </span>
          </div>
        ))}
      </div>
      <div className="card qualitypanel">
        <div className="qualitytoolbar">
          <div>
            {(["全部", "好评", "待改进"] as const).map((x) => (
              <button
                className={filter === x ? "active" : ""}
                onClick={() => setFilter(x)}
                key={x}
              >
                {x}
              </button>
            ))}
          </div>
          <span>共 {visible.length} 条记录</span>
        </div>
        <div className="qualitylist">
          {visible.map((x) => (
            <div key={x.id}>
              <i className={x.rating}>
                {x.rating === "up" ? <I.ThumbsUp /> : <I.ThumbsDown />}
              </i>
              <div>
                <h3>{x.question}</h3>
                <p>{x.answer}</p>
                <small>
                  {x.skill} · {x.reason} ·{" "}
                  {new Date(x.createdAt).toLocaleString("zh-CN")}
                </small>
              </div>
              <span className={"qualitystatus " + x.status}>{x.status}</span>
              {x.status === "待分析" ? (
                <button onClick={() => close(x.id)}>标记闭环</button>
              ) : (
                <button
                  onClick={() => alert("该反馈已完成知识管理员复核并闭环。")}
                >
                  查看详情
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

type GraphNode = {
  id: string;
  label: string;
  type: "项目" | "系统" | "传感器" | "场景" | "规范" | "案例";
  x: number;
  y: number;
  detail: string;
  links: string[];
};
const graphNodes: GraphNode[] = [
  {
    id: "x9",
    label: "X9 高阶智驾",
    type: "项目",
    x: 500,
    y: 285,
    detail: "城市领航与高速领航联合验证项目",
    links: ["adas", "lidar", "aeb", "road", "case1"],
  },
  {
    id: "adas",
    label: "智能驾驶系统",
    type: "系统",
    x: 500,
    y: 105,
    detail: "感知、决策、规划与控制能力集合",
    links: ["camera", "radar", "lidar"],
  },
  {
    id: "camera",
    label: "前视摄像头",
    type: "传感器",
    x: 260,
    y: 120,
    detail: "目标识别、车道线与交通标志感知",
    links: ["rain"],
  },
  {
    id: "radar",
    label: "毫米波雷达",
    type: "传感器",
    x: 745,
    y: 125,
    detail: "目标距离、速度和方位测量",
    links: ["aeb"],
  },
  {
    id: "lidar",
    label: "激光雷达",
    type: "传感器",
    x: 805,
    y: 330,
    detail: "三维点云与障碍物轮廓感知",
    links: ["case1"],
  },
  {
    id: "aeb",
    label: "AEB 紧急制动",
    type: "场景",
    x: 690,
    y: 495,
    detail: "车辆、行人及两轮车自动紧急制动验证",
    links: ["rain", "road"],
  },
  {
    id: "rain",
    label: "雨夜行人横穿",
    type: "场景",
    x: 310,
    y: 500,
    detail: "低照度降雨环境中的横穿行人高风险场景",
    links: ["case1"],
  },
  {
    id: "road",
    label: "道路测试规范 V4.2",
    type: "规范",
    x: 115,
    y: 320,
    detail: "人员、车辆、环境、场景与应急处置要求",
    links: ["case1"],
  },
  {
    id: "case1",
    label: "制动延迟缺陷 #A-217",
    type: "案例",
    x: 470,
    y: 470,
    detail: "雨夜场景下融合置信度波动导致制动延迟",
    links: [],
  },
];
const graphColors: Record<string, string> = {
  项目: "#176fe5",
  系统: "#6556d9",
  传感器: "#08a2b6",
  场景: "#e58320",
  规范: "#16a06c",
  案例: "#e34763",
};
export function KnowledgeGraph({
  demo = localStorage.getItem("roadmind-demo-mode") !== "false",
}: {
  demo?: boolean;
}) {
  const localAssets = useMemo(() => {
    try {
      return [
        ...JSON.parse(localStorage.getItem("roadmind-local-documents") || "[]"),
        ...JSON.parse(localStorage.getItem("roadmind-test-plans-v105") || "[]"),
      ];
    } catch {
      return [];
    }
  }, [demo]);
  const [selected, setSelected] = useState(graphNodes[0]),
    [type, setType] = useState("全部"),
    [query, setQuery] = useState("");
  const visible = useMemo(
    () =>
      graphNodes.filter(
        (n) =>
          (type === "全部" || n.type === type) &&
          (!query || n.label.includes(query) || n.detail.includes(query)),
      ),
    [type, query],
  );
  const visibleIds = new Set(visible.map((x) => x.id));
  const edges = graphNodes
    .flatMap((a) => a.links.map((b) => ({ a: a.id, b })))
    .filter((e) => visibleIds.has(e.a) && visibleIds.has(e.b));
  const node = (id: string) => graphNodes.find((x) => x.id === id)!;
  if (!demo && localAssets.length === 0)
    return (
      <>
        <div className="pageintro">
          <div>
            <h1>企业知识图谱</h1>
            <p>普通模式根据本地知识和测试方案动态构建关系。</p>
          </div>
        </div>
        <div className="card modeempty">
          <I.Share2 />
          <h2>暂无可构图的本地知识</h2>
          <p>添加本地文档记录或保存测试方案后，系统才会生成真实关系节点。</p>
          <small>开启演示模式可查看完整的汽车测试知识关系样例</small>
        </div>
      </>
    );
  if (!demo)
    return (
      <>
        <div className="pageintro">
          <div>
            <h1>企业知识图谱</h1>
            <p>普通模式 · 根据本机保存的 {localAssets.length} 项资产实时构建</p>
          </div>
          <span className="tag green">
            <I.HardDrive /> 本地关系
          </span>
        </div>
        <div className="card localgraph">
          <div className="localgraphroot">
            <I.Network />
            <b>企业AI知识与培训平台</b>
            <span>{localAssets.length} 项本地资产</span>
          </div>
          <div className="localgraphedges">
            {localAssets.map((x: any, i) => (
              <button
                key={x.id || i}
                onClick={() =>
                  alert(
                    `已定位本地资产：${x.title || x.name || "本地知识记录"}`,
                  )
                }
              >
                <i style={{ background: i % 2 ? "#6754d8" : "#1677ff" }}>
                  {x.title ? <I.FileText /> : <I.Route />}
                </i>
                <span>
                  <b>{x.title || x.name || "本地知识记录"}</b>
                  <small>
                    {x.title ? "本地文档" : "测试方案"} · 已建立本机关联
                  </small>
                </span>
                <I.ChevronRight />
              </button>
            ))}
          </div>
        </div>
      </>
    );
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>企业知识图谱</h1>
          <p>
            连接项目、系统、传感器、测试场景、制度规范与缺陷案例，支持关系探索和知识溯源。
          </p>
        </div>
        <button
          className="btn soft"
          onClick={() => {
            setType("全部");
            setQuery("");
            setSelected(graphNodes[0]);
          }}
        >
          <I.RotateCcw /> 重置视图
        </button>
      </div>
      <div className="graphlayout">
        <div className="card graphmain">
          <div className="graphtoolbar">
            <div className="graphsearch">
              <I.Search />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索节点或知识…"
              />
            </div>
            <div>
              {["全部", "项目", "系统", "传感器", "场景", "规范", "案例"].map(
                (x) => (
                  <button
                    className={type === x ? "active" : ""}
                    onClick={() => setType(x)}
                    key={x}
                  >
                    {x}
                  </button>
                ),
              )}
            </div>
          </div>
          <svg className="graphcanvas" viewBox="0 0 920 590">
            {edges.map((e, i) => {
              const a = node(e.a),
                b = node(e.b);
              return (
                <g key={i}>
                  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
                  <circle className="flowdot" r="3">
                    <animateMotion
                      dur={`${3 + i * 0.25}s`}
                      repeatCount="indefinite"
                      path={`M${a.x},${a.y} L${b.x},${b.y}`}
                    />
                  </circle>
                </g>
              );
            })}
            {visible.map((n) => (
              <g
                className={
                  "graphnode " + (selected.id === n.id ? "selected" : "")
                }
                transform={`translate(${n.x},${n.y})`}
                onClick={() => setSelected(n)}
                key={n.id}
              >
                <circle
                  r={selected.id === n.id ? 38 : 32}
                  fill={graphColors[n.type]}
                />
                <circle
                  className="nodehalo"
                  r={selected.id === n.id ? 47 : 39}
                />
                <text y="4">
                  {n.type === "项目"
                    ? "P"
                    : n.type === "系统"
                      ? "AI"
                      : n.type === "传感器"
                        ? "S"
                        : n.type === "场景"
                          ? "T"
                          : n.type === "规范"
                            ? "D"
                            : "!"}
                </text>
                <text className="nodelabel" y="58">
                  {n.label}
                </text>
              </g>
            ))}
          </svg>
          <div className="graphlegend">
            {Object.entries(graphColors).map(([k, v]) => (
              <span key={k}>
                <i style={{ background: v }} />
                {k}
              </span>
            ))}
          </div>
        </div>
        <div className="graphside">
          <div className="card graphdetail">
            <span style={{ color: graphColors[selected.type] }}>
              {selected.type}节点
            </span>
            <h2>{selected.label}</h2>
            <p>{selected.detail}</p>
            <div>
              <b>关联节点</b>
              {graphNodes
                .filter(
                  (x) =>
                    selected.links.includes(x.id) ||
                    x.links.includes(selected.id),
                )
                .map((x) => (
                  <button onClick={() => setSelected(x)} key={x.id}>
                    <i style={{ background: graphColors[x.type] }} />
                    {x.label}
                    <I.ChevronRight />
                  </button>
                ))}
            </div>
          </div>
          <div className="card graphinsight">
            <h3>
              <I.Sparkles /> 图谱洞察
            </h3>
            <p>
              “雨夜行人横穿”同时关联摄像头、AEB、道路测试规范和缺陷案例，是当前知识密度最高的高风险场景。
            </p>
            <span>
              <I.AlertTriangle /> 发现 1 项待补充关系
            </span>
            <button
              onClick={() => {
                localStorage.setItem(
                  "roadmind-graph-task-v105",
                  new Date().toISOString(),
                );
                alert("知识补充任务已创建并保存到本机。");
              }}
            >
              生成知识补充任务
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

type GeneratedPlan = {
  id: string;
  name: string;
  project: string;
  feature: string;
  environment: string[];
  sensors: string[];
  risk: string;
  createdAt: string;
};
const testCases = [
  {
    id: "TC-AEB-001",
    scene: "目标车辆静止",
    speed: "30 / 40 / 50 km/h",
    target: "车辆软目标",
    expect: "碰撞前完成制动，TTC 告警符合标定值",
  },
  {
    id: "TC-AEB-002",
    scene: "行人横穿",
    speed: "20 / 30 / 40 km/h",
    target: "成人与儿童假人",
    expect: "FCW 正常触发，制动减速度满足需求",
  },
  {
    id: "TC-AEB-003",
    scene: "遮挡后突然出现",
    speed: "30 km/h",
    target: "行人软目标",
    expect: "感知建立后系统在安全窗口内响应",
  },
  {
    id: "TC-AEB-004",
    scene: "弯道目标侵入",
    speed: "40 km/h",
    target: "两轮车目标",
    expect: "无误制动，风险成立后正确触发 AEB",
  },
];
export function TestPlanGenerator({
  demo = localStorage.getItem("roadmind-demo-mode") !== "false",
}: {
  demo?: boolean;
}) {
  const { profile } = useBusiness();
  const [form, setForm] = useState({
    project: profile.projects[0] || "X9 高阶智驾平台",
    feature: "AEB 自动紧急制动",
    goal: demo
      ? "验证雨夜行人横穿场景下的识别稳定性、预警时机和制动安全性"
      : "",
    risk: "高",
    environment: demo ? ["雨夜", "低照度"] : ([] as string[]),
    sensors: demo ? ["前视摄像头", "毫米波雷达", "激光雷达"] : ([] as string[]),
  });
  const [working, setWorking] = useState(false),
    [plan, setPlan] = useState<GeneratedPlan | null>(null),
    [tab, setTab] = useState<"方案概览" | "场景矩阵" | "测试用例" | "安全门禁">(
      "方案概览",
    );
  const [saved, setSaved] = useState<GeneratedPlan[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("roadmind-test-plans-v105") || "[]",
      );
    } catch {
      return [];
    }
  });
  useEffect(() => {
    setForm((x) => ({
      ...x,
      goal: demo
        ? "验证雨夜行人横穿场景下的识别稳定性、预警时机和制动安全性"
        : "",
      environment: demo ? ["雨夜", "低照度"] : [],
      sensors: demo ? ["前视摄像头", "毫米波雷达", "激光雷达"] : [],
    }));
    setPlan(null);
  }, [demo]);
  const toggle = (key: "environment" | "sensors", value: string) =>
    setForm({
      ...form,
      [key]: form[key].includes(value)
        ? form[key].filter((x) => x !== value)
        : [...form[key], value],
    });
  const generate = () => {
    setWorking(true);
    setPlan(null);
    setTimeout(() => {
      setPlan({
        id: `PLAN-${Date.now().toString().slice(-6)}`,
        name: `${form.feature} · ${form.environment.join(" / ")}测试方案`,
        project: form.project,
        feature: form.feature,
        environment: form.environment,
        sensors: form.sensors,
        risk: form.risk,
        createdAt: new Date().toISOString(),
      });
      setWorking(false);
    }, 1300);
  };
  const save = () => {
    if (!plan) return;
    const next = [plan, ...saved.filter((x) => x.id !== plan.id)].slice(0, 10);
    setSaved(next);
    localStorage.setItem("roadmind-test-plans-v105", JSON.stringify(next));
  };
  const exportPlan = () => {
    if (!plan) return;
    const content = `# ${plan.name}\n\n项目：${plan.project}\n目标：${form.goal}\n风险等级：${plan.risk}\n环境：${plan.environment.join("、")}\n传感器：${plan.sensors.join("、")}\n\n## 测试用例\n${testCases.map((x) => `- ${x.id} ${x.scene}：${x.expect}`).join("\n")}\n\n## 安全门禁\n- 测试人员授权有效，安全员拥有最终放行权\n- 软目标、测试车辆及远程急停检查通过\n- 降雨、照度、路面附着系数满足场景定义\n- 摄像头、雷达、激光雷达和记录设备状态正常\n`;
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" }),
      a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${plan.name}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const matrix = form.environment.flatMap((env, ei) =>
    ["20 km/h", "30 km/h", "40 km/h"].map((speed, si) => ({
      env,
      speed,
      target: ["成人横穿", "儿童横穿", "遮挡横穿"][(ei + si) % 3],
      distance: [25, 32, 40][si],
      priority: ei === 0 && si > 0 ? "P0" : "P1",
    })),
  );
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>智能测试方案生成器</h1>
          <p>
            输入功能、环境和传感器条件，生成场景矩阵、测试用例、安全门禁与知识依据。
          </p>
        </div>
        {plan && (
          <div className="pageactions">
            <button className="btn soft" onClick={save}>
              <I.Save /> 保存方案
            </button>
            <button className="btn" onClick={exportPlan}>
              <I.Download /> 导出 Markdown
            </button>
          </div>
        )}
      </div>
      <div className="plangenerator">
        <div className="card planform">
          <div className="planformtitle">
            <i>
              <I.WandSparkles />
            </i>
            <div>
              <h3>测试需求输入</h3>
              <p>系统将结合企业规范与缺陷经验生成方案</p>
            </div>
          </div>
          <label>
            所属项目
            <select
              value={form.project}
              onChange={(e) => setForm({ ...form, project: e.target.value })}
            >
              {profile.projects.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            被测功能
            <select
              value={form.feature}
              onChange={(e) => setForm({ ...form, feature: e.target.value })}
            >
              {[
                "AEB 自动紧急制动",
                "ACC 自适应巡航",
                "LKA 车道保持",
                "NOA 城市领航",
                "APA 自动泊车",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            测试目标
            <textarea
              value={form.goal}
              onChange={(e) => setForm({ ...form, goal: e.target.value })}
            />
          </label>
          <label>
            环境条件
            <div className="planoptions">
              {[
                "雨夜",
                "低照度",
                "浓雾",
                "湿滑路面",
                "城市道路",
                "封闭场地",
              ].map((x) => (
                <button
                  className={form.environment.includes(x) ? "active" : ""}
                  onClick={() => toggle("environment", x)}
                  key={x}
                >
                  {form.environment.includes(x) && <I.Check />}
                  {x}
                </button>
              ))}
            </div>
          </label>
          <label>
            传感器配置
            <div className="planoptions">
              {[
                "前视摄像头",
                "毫米波雷达",
                "激光雷达",
                "环视摄像头",
                "超声波雷达",
              ].map((x) => (
                <button
                  className={form.sensors.includes(x) ? "active" : ""}
                  onClick={() => toggle("sensors", x)}
                  key={x}
                >
                  {form.sensors.includes(x) && <I.Check />}
                  {x}
                </button>
              ))}
            </div>
          </label>
          <label>
            方案风险等级
            <div className="riskselect">
              {["低", "中", "高"].map((x) => (
                <button
                  className={form.risk === x ? "active " + x : ""}
                  onClick={() => setForm({ ...form, risk: x })}
                  key={x}
                >
                  {x}风险
                </button>
              ))}
            </div>
          </label>
          <button
            className="generateplan"
            disabled={
              working || !form.environment.length || !form.sensors.length
            }
            onClick={generate}
          >
            {working ? <I.LoaderCircle className="spin" /> : <I.Sparkles />}
            {working ? "正在检索知识并生成方案…" : "生成智能测试方案"}
          </button>
        </div>
        <div className="planresult">
          {!plan && !working ? (
            <div className="card planempty">
              <div>
                <I.Route />
                <i />
                <i />
              </div>
              <h2>准备生成测试方案</h2>
              <p>选择测试条件后，系统将输出一套可执行、可追溯的测试方案。</p>
              <div>
                {[
                  ["场景矩阵", "环境 × 速度 × 目标"],
                  ["安全门禁", "人员 × 车辆 × 场地"],
                  ["知识依据", "规范 × 案例 × 项目"],
                ].map((x) => (
                  <span>
                    <b>{x[0]}</b>
                    <small>{x[1]}</small>
                  </span>
                ))}
              </div>
            </div>
          ) : working ? (
            <div className="card plangenerating">
              <div className="planradar">
                <I.CarFront />
                <i />
                <i />
                <i />
              </div>
              <h2>正在生成测试方案</h2>
              <p>解析测试目标 · 匹配规范条款 · 检索缺陷案例 · 组合场景参数</p>
              <div>
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
          ) : (
            plan && (
              <div className="card planoutput">
                <div className="planheader">
                  <div>
                    <span>
                      {plan.id} · {plan.risk}风险
                    </span>
                    <h2>{plan.name}</h2>
                    <p>
                      {plan.project} · 基于 6 份企业规范与 18 条历史缺陷生成
                    </p>
                  </div>
                  <div className="planscore">
                    <b>92</b>
                    <small>方案完整度</small>
                  </div>
                </div>
                <div className="plantabs">
                  {(
                    ["方案概览", "场景矩阵", "测试用例", "安全门禁"] as const
                  ).map((x) => (
                    <button
                      className={tab === x ? "active" : ""}
                      onClick={() => setTab(x)}
                      key={x}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                {tab === "方案概览" && (
                  <div className="planoverview">
                    <div className="plankpis">
                      {[
                        [matrix.length, "场景组合", I.Grid3X3],
                        [testCases.length, "核心用例", I.ClipboardCheck],
                        [form.sensors.length, "传感器", I.ScanLine],
                        [4, "安全门禁", I.ShieldCheck],
                      ].map(([v, l, Icon]: any) => (
                        <span>
                          <Icon />
                          <b>{v}</b>
                          <small>{l}</small>
                        </span>
                      ))}
                    </div>
                    <section>
                      <h3>测试策略</h3>
                      <p>
                        采用“基础能力验证 → 环境扰动验证 →
                        高风险边界验证”三级策略。重点观察目标检测连续性、融合置信度、FCW
                        触发时机、制动减速度与停车余量，并对误制动进行同步统计。
                      </p>
                    </section>
                    <section>
                      <h3>知识依据</h3>
                      {[
                        "智能驾驶道路测试安全规范 V4.2",
                        "AEB 场景测试作业指导书 V3.1",
                        "雨夜感知性能专项测试报告",
                        "制动延迟缺陷复盘 #A-217",
                      ].map((x) => (
                        <button
                          key={x}
                          onClick={() => alert(`已定位知识依据：${x}`)}
                        >
                          <I.FileText />
                          {x}
                          <I.ExternalLink />
                        </button>
                      ))}
                    </section>
                  </div>
                )}
                {tab === "场景矩阵" && (
                  <div className="plantable">
                    <div>
                      <b>环境</b>
                      <b>速度</b>
                      <b>目标类型</b>
                      <b>初始距离</b>
                      <b>优先级</b>
                    </div>
                    {matrix.map((x, i) => (
                      <div key={i}>
                        <span>{x.env}</span>
                        <span>{x.speed}</span>
                        <span>{x.target}</span>
                        <span>{x.distance} m</span>
                        <em className={x.priority}>{x.priority}</em>
                      </div>
                    ))}
                  </div>
                )}
                {tab === "测试用例" && (
                  <div className="plancases">
                    {testCases.map((x) => (
                      <div key={x.id}>
                        <i>
                          <I.ClipboardCheck />
                        </i>
                        <span>
                          <b>
                            {x.id} · {x.scene}
                          </b>
                          <small>
                            {x.speed} · {x.target}
                          </small>
                          <p>预期：{x.expect}</p>
                        </span>
                        <button
                          onClick={() =>
                            alert(
                              `${x.id} 执行步骤：场景确认 → 安全门禁复核 → 软目标布置 → 分级车速执行 → 数据回收与缺陷记录。`,
                            )
                          }
                        >
                          查看步骤
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {tab === "安全门禁" && (
                  <div className="safetygates">
                    {[
                      [
                        "人员资质",
                        "测试驾驶员、安全员及现场操作员授权均在有效期内",
                      ],
                      [
                        "车辆状态",
                        "制动、转向、轮胎、急停与数据记录设备检查通过",
                      ],
                      [
                        "场地环境",
                        "降雨量、照度、附着系数和安全缓冲区满足定义",
                      ],
                      [
                        "系统状态",
                        `${form.sensors.join("、")}在线，软件与标定版本已锁定`,
                      ],
                    ].map((x, i) => (
                      <div>
                        <i>
                          <I.Check />
                        </i>
                        <span>
                          <b>
                            门禁 {i + 1} · {x[0]}
                          </b>
                          <p>{x[1]}</p>
                        </span>
                        <em>必须通过</em>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>
      {saved.length > 0 && (
        <div className="card recentplans">
          <div className="cardhead">
            <h3>最近保存的测试方案</h3>
            <span>仅保存在本机</span>
          </div>
          {saved.slice(0, 4).map((x) => (
            <button onClick={() => setPlan(x)} key={x.id}>
              <I.FileCheck />
              <span>
                <b>{x.name}</b>
                <small>
                  {x.project} · {new Date(x.createdAt).toLocaleString("zh-CN")}
                </small>
              </span>
              <em>{x.risk}风险</em>
              <I.ChevronRight />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
