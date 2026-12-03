import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Routes,
  Route,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import * as I from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import {
  metrics,
  departments,
  documents,
  courses,
  scenarios,
  activity,
  qa,
} from "./data";
import {
  BusinessProvider,
  DataCalibration,
  ProjectSpaces,
  TourProvider,
  useBusiness,
  useTour,
} from "./v103";
import {
  AnswerFeedback,
  DemoSchemes,
  FeedbackProvider,
  QualityFeedback,
  TestPlanGenerator,
} from "./v104";
import { AutomationCenter, AutomationSpotlight } from "./v105";
import { KnowledgeGraphV105 } from "./KnowledgeGraphV105";

const chartData = [
  { n: "周一", q: 3240, u: 1620 },
  { n: "周二", q: 3890, u: 1780 },
  { n: "周三", q: 4210, u: 1910 },
  { n: "周四", q: 4680, u: 2050 },
  { n: "周五", q: 5190, u: 2240 },
  { n: "周六", q: 2860, u: 1180 },
  { n: "周日", q: 2510, u: 1040 },
];
const fontFamilies = [
  {
    id: "system",
    label: "系统默认",
    value: 'Inter, "Microsoft YaHei", system-ui, sans-serif',
  },
  {
    id: "yahei",
    label: "微软雅黑",
    value: '"Microsoft YaHei", "微软雅黑", sans-serif',
  },
  {
    id: "dengxian",
    label: "等线",
    value: 'DengXian, "等线", "Microsoft YaHei", sans-serif',
  },
  { id: "simsun", label: "宋体", value: 'SimSun, "宋体", serif' },
  {
    id: "arial",
    label: "Arial",
    value: 'Arial, "Microsoft YaHei", sans-serif',
  },
];
const applyFontFamily = (id: string) =>
  document.documentElement.style.setProperty(
    "--app-font",
    fontFamilies.find((x) => x.id === id)?.value || fontFamilies[0].value,
  );
const initialZoom = () => {
  if (localStorage.getItem("roadmind-default-zoom-150-migrated") !== "true") {
    localStorage.setItem("roadmind-font-scale", "150");
    localStorage.setItem("roadmind-default-zoom-150-migrated", "true");
  }
  return Number(localStorage.getItem("roadmind-font-scale") || 150);
};
const ModeContext = createContext({ demo: false, toggle: () => {} });
const useMode = () => useContext(ModeContext);
const downloadText = (
  name: string,
  content: string,
  type = "text/plain;charset=utf-8",
) => {
  const blob = new Blob([content], { type }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};
const nav = [
  ["驾驶舱", "/", I.LayoutDashboard],
  ["AI 工作台", "/workspace", I.Sparkles],
  ["人力 Skill", "/hr", I.Users],
  ["新人培训助手", "/onboarding", I.GraduationCap],
  ["测试知识问答", "/testing", I.Car],
  ["测试方案生成器", "/test-plan-generator", I.WandSparkles],
  ["自动化中心", "/automations", I.Workflow],
  ["AI 文档中心", "/document-ai", I.FileStack],
  ["知识库", "/knowledge", I.Library],
  ["知识图谱", "/knowledge-graph", I.Share2],
  ["项目知识空间", "/projects", I.FolderKanban],
  ["培训中心", "/training", I.PlaySquare],
  ["学习进度", "/progress", I.Target],
  ["使用数据", "/analytics", I.BarChart3],
  ["演示方案", "/demo-schemes", I.Presentation],
  ["回答质量反馈", "/quality-feedback", I.MessageSquareText],
  ["模型管理", "/models", I.Cpu],
  ["通知中心", "/notifications", I.BellRing],
  ["账户与权限", "/accounts", I.UserCog],
  ["数据口径配置", "/data-calibration", I.SlidersHorizontal],
  ["系统设置", "/settings", I.Settings],
] as const;
const systemPaths = [
  "/demo-schemes",
  "/quality-feedback",
  "/models",
  "/notifications",
  "/accounts",
  "/data-calibration",
  "/settings",
];
const demoDescriptions: Record<
  string,
  { title: string; desc: string; chips: string[] }
> = {
  "/": {
    title: "驾驶舱演示",
    desc: "展示企业知识、员工活跃、培训与问答价值指标。",
    chips: ["经营指标", "部门排行", "AI 趋势"],
  },
  "/workspace": {
    title: "AI 工作台演示",
    desc: "内置多轮问答、流式输出、引用来源和会话记录。",
    chips: ["知识问答", "多轮对话", "来源溯源"],
  },
  "/hr": {
    title: "人力 Skill 演示",
    desc: "覆盖制度查询、入职流程、假勤与人才培养问答。",
    chips: ["人力制度", "流程指引", "培训推荐"],
  },
  "/onboarding": {
    title: "新人培训演示",
    desc: "演示 30 天学习规划、岗位课程与入职答疑。",
    chips: ["学习地图", "课程推荐", "入职答疑"],
  },
  "/testing": {
    title: "测试知识演示",
    desc: "覆盖道路测试、AEB 场景、传感器与缺陷处理。",
    chips: ["测试流程", "场景设计", "缺陷案例"],
  },
  "/test-plan-generator": {
    title: "智能测试方案生成演示",
    desc: "根据功能、环境与传感器自动生成场景矩阵、用例和安全门禁。",
    chips: ["场景矩阵", "测试用例", "安全门禁"],
  },
  "/automations": {
    title: "AI 自动化编排演示",
    desc: "一键运行知识更新、培训跟进、质量抽检与缺陷沉淀智能体链路。",
    chips: ["事件触发", "智能体协同", "全程审计"],
  },
  "/document-ai": {
    title: "文档智能演示",
    desc: "可体验摘要、版本对比、行动项提取和质量分析。",
    chips: ["智能摘要", "版本对比", "行动项"],
  },
  "/knowledge": {
    title: "知识库演示",
    desc: "已填充制度、技术手册、测试报告和项目经验。",
    chips: ["语义检索", "分类筛选", "文档详情"],
  },
  "/knowledge-graph": {
    title: "知识图谱演示",
    desc: "探索项目、系统、传感器、场景、规范和缺陷之间的关系。",
    chips: ["关系探索", "节点筛选", "知识溯源"],
  },
  "/projects": {
    title: "项目知识空间演示",
    desc: "按车型项目展示知识资产、测试场景、团队经验和健康度。",
    chips: ["项目隔离", "知识资产", "场景进度"],
  },
  "/training": {
    title: "培训中心演示",
    desc: "展示岗位课程、必修任务、课程学习和测验流程。",
    chips: ["课程学习", "岗位培训", "完成进度"],
  },
  "/progress": {
    title: "学习进度演示",
    desc: "展示学习目标、能力雷达、学分和连续学习记录。",
    chips: ["能力雷达", "学习档案", "学分进度"],
  },
  "/analytics": {
    title: "使用数据演示",
    desc: "展示 AI 使用量、部门覆盖、满意度和节约工时。",
    chips: ["使用趋势", "组织覆盖", "价值分析"],
  },
  "/demo-schemes": {
    title: "演示方案配置",
    desc: "针对领导、技术、人力和知识管理员提供不同讲解路线。",
    chips: ["四套方案", "一键导览", "讲解提示"],
  },
  "/quality-feedback": {
    title: "回答质量反馈演示",
    desc: "记录每条回答评价、问题原因和治理闭环状态。",
    chips: ["点赞点踩", "原因归类", "本机记录"],
  },
  "/models": {
    title: "模型管理演示",
    desc: "可查看配置项，并体验连接检测和模型列表流程。",
    chips: ["服务配置", "连接检测", "模型切换"],
  },
  "/notifications": {
    title: "通知中心演示",
    desc: "展示知识更新、培训提醒和平台欢迎通知。",
    chips: ["通知筛选", "已读管理", "消息删除"],
  },
  "/accounts": {
    title: "账户权限演示",
    desc: "可体验账户注册、状态管理、角色与权限配置。",
    chips: ["账户管理", "角色权限", "密码修改"],
  },
  "/data-calibration": {
    title: "数据口径演示",
    desc: "配置企业规模、知识量、部门和项目名称并联动驾驶舱。",
    chips: ["企业规模", "部门口径", "项目口径"],
  },
  "/settings": {
    title: "系统设置演示",
    desc: "可调整字体、字号、通知偏好和知识同步设置。",
    chips: ["字体切换", "显示缩放", "偏好保存"],
  },
};
function Button({
  children,
  onClick,
  kind = "primary",
  disabled = false,
}: {
  children: any;
  onClick?: () => void;
  kind?: string;
  disabled?: boolean;
}) {
  return (
    <button className={"btn " + kind} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
function Tag({ children, tone = "blue" }: { children: any; tone?: string }) {
  return <span className={"tag " + tone}>{children}</span>;
}
function Card({
  children,
  className = "",
}: {
  children: any;
  className?: string;
}) {
  return <div className={"card " + className}>{children}</div>;
}
function ModeEmpty({
  icon: Icon,
  title,
  desc,
  action,
  to,
  onAction,
}: {
  icon: any;
  title: string;
  desc: string;
  action: string;
  to?: string;
  onAction?: () => void;
}) {
  const go = useNavigate();
  return (
    <div className="card modeempty">
      <Icon />
      <h2>{title}</h2>
      <p>{desc}</p>
      <button
        className="btn"
        onClick={() => (onAction ? onAction() : to && go(to))}
      >
        {action}
        <I.ArrowRight />
      </button>
      <small>开启右下角“演示模式”可立即加载完整样例数据</small>
    </div>
  );
}
function WindowBar() {
  return (
    <div className="windowbar select-none">
      <div className="brandmark">
        <I.RadioTower size={17} />
      </div>
      <span>RoadMind · 企业 AI 知识与培训平台（前端demo）</span>
      <div className="window-actions">
        <button onClick={() => window.roadmind?.windowAction("min")}>—</button>
        <button onClick={() => window.roadmind?.windowAction("max")}>□</button>
        <button
          className="close"
          onClick={() => window.roadmind?.windowAction("close")}
        >
          ×
        </button>
      </div>
    </div>
  );
}
function Shell({ children }: { children: any }) {
  const loc = useLocation(),
    go = useNavigate();
  const title = nav.find((x) => x[1] === loc.pathname)?.[0] || "RoadMind";
  const { demo, toggle } = useMode();
  const { profile } = useBusiness(),
    { start: beginTour, active: tourActive } = useTour();
  const [systemOpen, setSystemOpen] = useState(() =>
    systemPaths.includes(loc.pathname),
  );
  const [searchQuery, setSearchQuery] = useState(""),
    searchRef = useRef<HTMLInputElement>(null);
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const pages = nav.map(([name, to]) => ({
      title: name,
      meta: "平台功能",
      to,
    }));
    let localDocs: any[] = [];
    let localLearning: Record<string, number> = {};
    try {
      localDocs = JSON.parse(
        localStorage.getItem("roadmind-local-documents") || "[]",
      );
      localLearning = JSON.parse(
        localStorage.getItem("roadmind-learning-progress") || "{}",
      );
    } catch {}
    const docs = (demo ? documents : localDocs).map((d) => ({
      title: d.title,
      meta: `${d.type} · ${d.dept}`,
      to: "/knowledge",
    }));
    const courseItems = (
      demo
        ? courses
        : courses.filter((c) => localLearning[c.title] !== undefined)
    ).map((c) => ({
      title: c.title,
      meta: `培训课程 · ${c.category}`,
      to: "/training",
    }));
    return [...pages, ...docs, ...courseItems]
      .filter((x) => (x.title + x.meta).toLowerCase().includes(q))
      .slice(0, 8);
  }, [searchQuery, demo]);
  const defaultNotices = [
    {
      id: "welcome",
      title: "欢迎使用 RoadMind",
      content:
        "企业 AI 知识与培训平台已准备就绪。你可以从领导驾驶舱开始，或进入 AI 工作台体验企业知识问答。",
      time: "刚刚",
      read: false,
      type: "welcome",
    },
  ];
  const noticeKey = demo ? "roadmind-notices-demo" : "roadmind-notices";
  const [notices, setNotices] = useState<typeof defaultNotices>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem(noticeKey) || "null") || defaultNotices
      );
    } catch {
      return defaultNotices;
    }
  });
  const saveNotices = (next: typeof defaultNotices) => {
    setNotices(next);
    localStorage.setItem(noticeKey, JSON.stringify(next));
  };
  const unread = notices.filter((x) => !x.read).length;
  useEffect(() => {
    const refresh = () => {
      try {
        setNotices(
          JSON.parse(localStorage.getItem(noticeKey) || "null") ||
            defaultNotices,
        );
      } catch {
        setNotices(defaultNotices);
      }
    };
    refresh();
    const shortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        setSearchQuery("");
        searchRef.current?.blur();
      }
    };
    window.addEventListener("notices-updated", refresh);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("notices-updated", refresh);
      window.removeEventListener("keydown", shortcut);
    };
  }, [noticeKey]);
  useEffect(() => {
    if (systemPaths.includes(loc.pathname)) setSystemOpen(true);
  }, [loc.pathname]);
  useEffect(() => {
    const fallback = (event: MouseEvent) => {
      const button = (event.target as HTMLElement)?.closest("button");
      if (!button) return;
      const label = button.textContent?.trim() || "";
      if (loc.pathname === "/" && label === "查看全部") go("/notifications");
      if (loc.pathname === "/progress" && label.includes("导出学习档案"))
        downloadText(
          "RoadMind-学习档案-1.05.csv",
          "课程,分类,进度\n" +
            courses
              .map((c) => `${c.title},${c.category},${c.progress}%`)
              .join("\n"),
          "text/csv;charset=utf-8",
        );
      if (
        loc.pathname === "/progress" &&
        (label === "查看全部" || label === "继续")
      )
        go("/training");
      if (loc.pathname === "/analytics" && label === "导出报告")
        downloadText(
          "RoadMind-AI使用报告-1.05.csv",
          "指标,数值\nAI问答次数,48926\n活跃员工,2431\n有用回答率,96.8%\n平均响应时间,2.8s",
          "text/csv;charset=utf-8",
        );
      if (loc.pathname === "/projects" && label.includes("新建项目空间"))
        go("/data-calibration");
      if (loc.pathname === "/projects" && label === "查看")
        alert("已打开项目知识资产详情，可继续前往知识库查看完整文档。");
      if (
        loc.pathname === "/knowledge-graph" &&
        label.includes("生成知识补充任务")
      ) {
        localStorage.setItem(
          "roadmind-graph-task-v105",
          new Date().toISOString(),
        );
        alert("知识补充任务已创建并保存到本机。");
      }
      if (
        loc.pathname === "/knowledge-graph" &&
        label &&
        button.closest(".localgraphedges")
      )
        alert("已定位到对应本地知识资产。");
      if (loc.pathname === "/quality-feedback" && label === "查看详情")
        alert("该反馈已闭环：补充了引用来源并完成知识管理员复核。");
      if (loc.pathname === "/test-plan-generator" && label === "查看步骤")
        alert(
          "执行步骤：场景确认 → 安全门禁复核 → 软目标布置 → 分级车速执行 → 数据回收与缺陷记录。",
        );
      if (
        loc.pathname === "/test-plan-generator" &&
        button.closest(".planoverview section")
      )
        alert("已定位知识依据，执行时请以知识库中的受控版本为准。");
    };
    document.addEventListener("click", fallback);
    return () => document.removeEventListener("click", fallback);
  }, [loc.pathname, go]);
  const openResult = (to: string) => {
    go(to);
    setSearchQuery("");
  };
  const renderLink = ([name, to, Icon]: (typeof nav)[number]) => (
    <NavLink key={to} to={to} end={to === "/"}>
      <Icon size={19} />
      <span>{name}</span>
      {to === "/workspace" && <i>AI</i>}
    </NavLink>
  );
  const demoInfo = demoDescriptions[loc.pathname] || demoDescriptions["/"];
  return (
    <div className="app">
      <WindowBar />
      <aside>
        <div className="logo">
          <div className="logoIcon">
            <I.ScanLine />
          </div>
          <div>
            <b>RoadMind</b>
            <small>企业智能中枢</small>
          </div>
        </div>
        <nav>
          {nav.filter((x) => !systemPaths.includes(x[1])).map(renderLink)}
          <button
            className={"navgroup " + (systemOpen ? "open" : "")}
            onClick={() => setSystemOpen((x) => !x)}
          >
            <I.Settings size={18} />
            <span>系统管理</span>
            <I.ChevronDown size={14} />
          </button>
          {systemOpen && (
            <div className="navsub">
              {nav.filter((x) => systemPaths.includes(x[1])).map(renderLink)}
            </div>
          )}
        </nav>
        <div className="side-status">
          <div className="pulse" />
          <div>
            <b>在线</b>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <div>
            <small>
              {profile.companyName} · {demo ? "演示数据环境" : "本地数据环境"}
            </small>
            <h2>{title}</h2>
          </div>
          <div className="header-actions">
            <button
              className={"tourstart " + (tourActive ? "active" : "")}
              onClick={() => beginTour()}
            >
              <I.Presentation size={16} />
              {tourActive ? "导览进行中" : "开始导览"}
            </button>
            <div className="searcharea">
              <div className="search">
                <I.Search size={17} />
                <input
                  ref={searchRef}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索知识、课程、制度…"
                />
                <kbd>Ctrl K</kbd>
              </div>
              {searchQuery && (
                <div className="globalsearch">
                  <div className="globalsearchhead">
                    <b>全局搜索</b>
                    <span>{searchResults.length} 项结果</span>
                  </div>
                  {searchResults.length ? (
                    searchResults.map((x, i) => (
                      <button
                        key={x.title + i}
                        onClick={() => openResult(x.to)}
                      >
                        <I.Search size={15} />
                        <span>
                          <b>{x.title}</b>
                          <small>{x.meta}</small>
                        </span>
                        <I.ArrowUpRight size={14} />
                      </button>
                    ))
                  ) : (
                    <div className="searchnone">
                      <I.FileQuestion />
                      <span>没有找到相关内容</span>
                    </div>
                  )}
                  <small className="searchtip">按 Esc 清空搜索</small>
                </div>
              )}
            </div>
            <div className="noticewrap">
              <button
                className="iconbtn"
                onClick={() => go("/notifications")}
                title="通知中心"
              >
                <I.Bell size={19} />
                {unread > 0 && <i />}
                {unread > 0 && <b>{unread}</b>}
              </button>
            </div>
            <div className="avatar">梁</div>
            <div className="profile">
              <b>梁</b>
              <small>平台管理员</small>
            </div>
          </div>
        </header>
        <div className="content">
          {demo && (
            <div className="democoverage">
              <I.Presentation />
              <div>
                <b>{demoInfo.title}</b>
                <span>{demoInfo.desc}</span>
              </div>
              <div>
                {demoInfo.chips.map((x) => (
                  <i key={x}>{x}</i>
                ))}
              </div>
            </div>
          )}
          {children}
        </div>
      </main>
      <button className={"demomode " + (demo ? "active" : "")} onClick={toggle}>
        {demo ? <I.ToggleRight /> : <I.Presentation />}
        <span>
          <b>{demo ? "演示模式已开启" : "演示模式"}</b>
          <small>{demo ? "点击退出演示模式" : "点击加载演示数据"}</small>
        </span>
      </button>
    </div>
  );
}
function Dashboard() {
  const go = useNavigate(),
    { demo } = useMode(),
    { profile } = useBusiness(),
    [live, setLive] = useState<LiveData | null>(null),
    [model, setModel] = useState<ModelConfig | null>(null);
  useEffect(() => {
    window.roadmind?.getLiveData().then(setLive);
    window.roadmind?.getConfig().then(setModel);
  }, [demo]);
  const demoMetrics = metrics.map((m, i) =>
    i === 0
      ? { ...m, value: profile.documentCount.toLocaleString() }
      : i === 1
        ? { ...m, value: `${profile.coverage}%` }
        : i === 2
          ? {
              ...m,
              value: Math.round(profile.employeeCount * 0.81).toLocaleString(),
              delta: "81% 覆盖",
            }
          : m,
  );
  const demoDepartments = departments.map((d, i) => ({
    ...d,
    name: profile.departments[i] || d.name,
    users: Math.round(profile.employeeCount * (d.users / 3000)),
  }));
  const realMetrics = [
    {
      label: "知识库文档",
      value: String(live?.documentCount || 0),
      delta: "数据文件同步",
      tone: "blue",
    },
    {
      label: "知识覆盖率",
      value: `${live?.coverage || 0}%`,
      delta: "根据已索引内容计算",
      tone: "violet",
    },
    {
      label: "活跃员工",
      value: String(live?.activeEmployees || 0),
      delta: "活跃账户统计",
      tone: "cyan",
    },
    {
      label: "问答准确率",
      value: live?.accuracy ? `${live.accuracy}%` : "暂无",
      delta: "等待人工评测",
      tone: "green",
    },
    {
      label: "培训完成率",
      value: `${live?.trainingCompletion || 0}%`,
      delta: "学习进度统计",
      tone: "orange",
    },
    {
      label: "累计节约工时",
      value: `${live?.savedHours || 0}h`,
      delta: "根据问答量估算",
      tone: "pink",
    },
  ];
  const viewMetrics = demo ? demoMetrics : realMetrics,
    viewChart = demo ? chartData : live?.dailyTrend || [],
    viewDepts = demo ? demoDepartments : live?.departments || [];
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <Tag tone="glass">
            <I.Sparkles size={13} /> RoadMind Intelligence 1.05
          </Tag>
          <h1>
            让企业知识，驱动每一次
            <br />
            <em>安全而高效的测试</em>
          </h1>
          <p>
            {demo
              ? `汇聚 ${profile.documentCount.toLocaleString()} 份企业知识，连接 ${profile.employeeCount.toLocaleString()} 位员工。让制度可问、经验可用、培训可衡量。`
              : `当前已记录 ${live?.documentCount || 0} 份知识与 ${live?.qaCount || 0} 次问答，平台数据将随使用持续更新。`}
          </p>
          <div>
            <Button onClick={() => go("/workspace")}>
              进入 AI 工作台 <I.ArrowRight size={16} />
            </Button>
            <Button kind="soft" onClick={() => go("/analytics")}>
              <I.PlayCircle size={16} /> 查看平台价值
            </Button>
          </div>
        </div>
        <div className="sensor-viz">
          <div className="road" />
          <div className="car">
            <I.CarFront size={60} />
          </div>
          <span className="beam b1" />
          <span className="beam b2" />
          <span className="beam b3" />
          <div className="hud h1">
            <I.Camera size={15} /> Camera <b>{demo ? "98%" : "Ready"}</b>
          </div>
          <div className="hud h2">
            <I.Radio size={15} /> Radar <b>{demo ? "Online" : "Local"}</b>
          </div>
          <div className="hud h3">
            <I.ScanLine size={15} /> LiDAR <b>{demo ? "64线" : "Ready"}</b>
          </div>
        </div>
      </section>
      <section className="servicestatus">
        <div>
          <i className="online" />
          <span>
            <small>AI 服务状态</small>
            <b>
              {demo
                ? "演示服务在线"
                : model && model.mode !== "demo"
                  ? "本机模型已配置"
                  : "等待配置本机模型"}
            </b>
          </span>
        </div>
        <div>
          <I.Cpu />
          <span>
            <small>当前模型</small>
            <b>
              {demo
                ? "RoadMind Demo"
                : model && model.mode !== "demo"
                  ? model.model
                  : "未连接"}
            </b>
          </span>
        </div>
        <div>
          <I.Library />
          <span>
            <small>知识来源</small>
            <b>
              {demo
                ? "企业全域演示知识库"
                : `${live?.documentCount || 0} 条本地记录`}
            </b>
          </span>
        </div>
        <button onClick={() => go("/models")}>
          模型管理 <I.ChevronRight />
        </button>
      </section>
      {demo && <AutomationSpotlight open={() => go("/automations")} />}
      <section className="metrics">
        {viewMetrics.map((m, i) => {
          const Icon = [
            I.Files,
            I.Network,
            I.Users,
            I.BadgeCheck,
            I.GraduationCap,
            I.Clock,
          ][i];
          return (
            <Card key={m.label}>
              <div className={"metricIcon " + m.tone}>
                <Icon size={20} />
              </div>
              <small>{m.label}</small>
              <strong>{m.value}</strong>
              <span>{m.delta}</span>
            </Card>
          );
        })}
      </section>
      <section className="grid2">
        <Card>
          <div className="cardhead">
            <div>
              <small>AI 使用趋势</small>
              <h3>{demo ? "本周智能服务概览" : "问答使用趋势"}</h3>
            </div>
            <Tag tone={demo ? "orange" : "green"}>
              {demo ? "演示数据" : "使用数据"}
            </Tag>
          </div>
          <div className="chart">
            <ResponsiveContainer>
              <AreaChart data={viewChart}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#1677ff" stopOpacity=".3" />
                    <stop offset="1" stopColor="#1677ff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e9eef5"
                />
                <XAxis dataKey="n" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="q"
                  stroke="#1677ff"
                  strokeWidth={3}
                  fill="url(#g)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <div className="cardhead">
            <div>
              <small>组织活跃度</small>
              <h3>部门使用排行</h3>
            </div>
            <Tag>{demo ? "本周" : "使用统计"}</Tag>
          </div>
          <div className="deptlist">
            {viewDepts.length === 0 ? (
              <div className="realempty">
                <I.DatabaseZap />
                <b>暂无部门使用记录</b>
                <span>账户产生使用行为后自动统计</span>
              </div>
            ) : (
              viewDepts.map((d, i) => (
                <div className="dept" key={d.name}>
                  <b>{i + 1}</b>
                  <div>
                    <span>{d.name}</span>
                    <div className="bar">
                      <i style={{ width: d.rate + "%" }} />
                    </div>
                  </div>
                  <strong>
                    {d.users}
                    <small> 人</small>
                  </strong>
                </div>
              ))
            )}
          </div>
        </Card>
      </section>
      <section className="grid3">
        <Card>
          <div className="cardhead">
            <h3>快捷入口</h3>
            <I.Zap size={18} />
          </div>
          <div className="quick">
            {[
              [I.MessageSquare, "问企业知识", "/workspace"],
              [I.UserPlus, "新人培训", "/onboarding"],
              [I.FileSearch, "查制度文档", "/knowledge"],
              [I.Car, "测试知识", "/testing"],
            ].map(([Icon, t, p]: any) => (
              <button onClick={() => go(p)} key={t}>
                <Icon />
                <span>{t}</span>
                <I.ChevronRight size={16} />
              </button>
            ))}
          </div>
        </Card>
        <Card className="span2">
          <div className="cardhead">
            <h3>实时动态</h3>
            <button className="link" onClick={() => go("/notifications")}>
              查看全部
            </button>
          </div>
          <div className="activity">
            {activity.map((a) => (
              <div key={a.time}>
                <span>{a.time}</span>
                <i />
                <p>
                  {a.text}
                  <small>{a.type}</small>
                </p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </>
  );
}
type ChatMsg = {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
};
const skills: {
  [k: string]: { title: string; icon: any; welcome: string; prompts: string[] };
} = {
  "/workspace": {
    title: "企业 AI 助手",
    icon: I.Sparkles,
    welcome:
      "梁，你好！你可以用演示知识库体验制度查询、文档提炼、培训规划和测试知识问答。",
    prompts: [
      "试用期员工如何办理转正？",
      "总结道路测试安全规范的关键要求",
      "推荐本周适合我的培训课程",
      "AEB 雨夜行人场景如何设计？",
    ],
  },
  "/hr": {
    title: "人力资源 Skill",
    icon: I.Users,
    welcome:
      "我是人力资源制度助手，熟悉招聘、入职、考勤、绩效、培训和员工关系制度。所有回答都会标注制度来源。",
    prompts: [
      "试用期员工如何办理转正？",
      "年假天数如何计算？",
      "出差审批有哪些步骤？",
      "导师激励如何申报？",
    ],
  },
  "/onboarding": {
    title: "新员工培训助手",
    icon: I.GraduationCap,
    welcome:
      "欢迎加入 RoadMind！我会根据你的岗位生成 30 天成长路线，陪你完成制度学习、专业课程与实操认证。",
    prompts: [
      "为测试工程师制定新人培训计划",
      "我第一周需要完成什么？",
      "推荐传感器入门课程",
      "如何申请导师陪练？",
    ],
  },
  "/testing": {
    title: "汽车测试知识助手",
    icon: I.Car,
    welcome:
      "我是智能驾驶测试知识助手，覆盖场景设计、道路安全、传感器、缺陷分析和报告规范。实车操作请始终服从现场安全员。",
    prompts: [
      "AEB 雨夜行人场景怎么测试？",
      "毫米波雷达标定异常怎么排查？",
      "如何定义高风险测试场景？",
      "生成道路测试出车检查单",
    ],
  },
};
function ChatPage() {
  const loc = useLocation(),
    go = useNavigate(),
    { demo, toggle } = useMode(),
    skill = skills[loc.pathname] || skills["/workspace"],
    [msgs, setMsgs] = useState<ChatMsg[]>([]),
    [text, setText] = useState(""),
    [typing, setTyping] = useState(false),
    [modelMode, setModelMode] = useState<"demo" | "local">("demo"),
    [activeConfig, setActiveConfig] = useState<ModelConfig | null>(null),
    [sessions, setSessions] = useState<ChatSession[]>([]),
    [currentId, setCurrentId] = useState<string | null>(null),
    [modelError, setModelError] = useState(""),
    [lastQuestion, setLastQuestion] = useState(""),
    end = useRef<HTMLDivElement>(null),
    generation = useRef(0);
  useEffect(() => {
    generation.current += 1;
    setMsgs([]);
    setCurrentId(null);
    window.roadmind?.getConfig().then((cfg) => {
      setActiveConfig(cfg);
      setModelMode(
        demo ? "demo" : cfg && cfg.mode !== "demo" ? "local" : "demo",
      );
    });
    window.roadmind
      ?.getHistory()
      .then((x) => setSessions(Array.isArray(x) ? x : []));
  }, [loc.pathname, demo]);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth" }), [msgs]);
  const persistSession = async (
    user: ChatMsg,
    answer: string,
    sources: string[] = [],
  ) => {
    const id = currentId || crypto.randomUUID();
    const nextMessages: ChatMsg[] = [
      ...msgs,
      user,
      { role: "assistant", content: answer, sources },
    ];
    const session: ChatSession = {
      id,
      skill: loc.pathname,
      title: (
        msgs.find((x) => x.role === "user")?.content || user.content
      ).slice(0, 28),
      messages: nextMessages,
      updatedAt: new Date().toISOString(),
      dataMode: demo ? "demo" : "local",
    };
    const next = [session, ...sessions.filter((x) => x.id !== id)].slice(0, 50);
    setCurrentId(id);
    setSessions(next);
    await window.roadmind?.saveHistory(next);
  };
  const newChat = () => {
    generation.current += 1;
    window.roadmind?.cancel();
    setTyping(false);
    setMsgs([]);
    setCurrentId(null);
  };
  const openSession = (session: ChatSession) => {
    setCurrentId(session.id);
    setMsgs(session.messages);
  };
  const deleteCurrent = async () => {
    if (!currentId) {
      setMsgs([]);
      return;
    }
    const next = sessions.filter((x) => x.id !== currentId);
    setSessions(next);
    setMsgs([]);
    setCurrentId(null);
    await window.roadmind?.saveHistory(next);
  };
  const send = async (q = text) => {
    if (!q.trim() || typing) return;
    if (!demo && modelMode === "demo") {
      setMsgs((x) => [
        ...x,
        {
          role: "assistant",
          content:
            "普通模式不使用预设回答。请先在“模型管理”中连接本机 Ollama 或 OpenAI 兼容服务，或者开启右下角演示模式。",
        },
      ]);
      return;
    }
    const user: ChatMsg = { role: "user", content: q };
    setLastQuestion(q);
    setModelError("");
    setMsgs((x) => [...x, user]);
    setText("");
    setTyping(true);
    const token = ++generation.current;
    let full = "";
    let sources: string[] = [];
    try {
      if (modelMode === "demo") {
        const hit =
          qa.find((x) => x.keywords.some((k) => q.includes(k))) ||
          qa[qa.length - 1];
        full = hit.answer;
        sources = hit.sources;
      } else {
        const cfg = activeConfig || (await window.roadmind?.getConfig());
        if (!cfg || cfg.mode === "demo")
          throw Error(
            "尚未配置本地模型，请先到模型管理中保存 Ollama 或 OpenAI 兼容服务",
          );
        full =
          (await window.roadmind!.chatStream(
            {
              config: cfg,
              messages: [...msgs, user].map((x) => ({
                role: x.role,
                content: x.content,
              })),
            },
            (chunk) => {
              if (generation.current !== token) return;
              full += chunk;
              const snapshot = full;
              setMsgs((x) =>
                x[x.length - 1]?.role === "assistant"
                  ? [
                      ...x.slice(0, -1),
                      { role: "assistant", content: snapshot },
                    ]
                  : [...x, { role: "assistant", content: snapshot }],
              );
            },
          )) || "模型未返回内容";
        if (generation.current !== token) return;
        await persistSession(user, full);
        setTyping(false);
        return;
      }
      let out = "";
      for (const ch of full) {
        if (generation.current !== token) return;
        out += ch;
        const snapshot = out;
        setMsgs((x) =>
          x[x.length - 1]?.role === "assistant"
            ? [
                ...x.slice(0, -1),
                { role: "assistant", content: snapshot, sources },
              ]
            : [...x, { role: "assistant", content: snapshot, sources }],
        );
        await new Promise((r) => setTimeout(r, 9));
      }
      if (generation.current !== token) return;
      await persistSession(user, full, sources);
    } catch (e) {
      if (generation.current !== token) return;
      setModelError(e instanceof Error ? e.message : "本地模型服务暂不可用");
      setMsgs((x) => [
        ...x,
        {
          role: "assistant",
          content:
            "本地模型服务暂不可用。请检查 Ollama / OpenAI 兼容接口，或立即切换回离线演示模型。",
        },
      ]);
    } finally {
      setTyping(false);
    }
  };
  const modelLabel =
    activeConfig && activeConfig.mode !== "demo"
      ? `本地 Qwen · ${activeConfig.model}`
      : "本地模型 · 尚未配置";
  useEffect(() => {
    const ask = (e: Event) => send((e as CustomEvent<string>).detail);
    window.addEventListener("roadmind-related-question", ask);
    return () => window.removeEventListener("roadmind-related-question", ask);
  }, [typing, modelMode, demo, msgs]);
  const visibleSessions = sessions.filter(
    (x) =>
      x.skill === loc.pathname &&
      (x.dataMode || "demo") === (demo ? "demo" : "local"),
  );
  if (!demo && (!activeConfig || activeConfig.mode === "demo"))
    return (
      <ModeEmpty
        icon={I.Cpu}
        title="尚未连接本机模型"
        desc="普通模式不会使用任何预设回答。请先配置 Ollama 或 OpenAI 兼容服务，连接成功后即可进行真实问答。"
        action="前往模型管理"
        to="/models"
      />
    );
  if (modelError)
    return (
      <div className="card modelrecovery">
        <I.WifiOff />
        <h2>本地模型连接失败</h2>
        <p>{modelError}</p>
        <span>
          请确认模型服务已经启动、接口地址和模型名称正确，然后重新连接。
        </span>
        <div>
          <button className="btn soft" onClick={() => go("/models")}>
            <I.Settings /> 检查模型设置
          </button>
          <button
            className="btn soft"
            onClick={() => {
              setModelError("");
              send(lastQuestion);
            }}
          >
            <I.RefreshCw /> 重新连接
          </button>
          <button
            className="btn"
            onClick={() => {
              setModelError("");
              if (!demo) toggle();
            }}
          >
            <I.PackageCheck /> 切换到离线演示模式
          </button>
        </div>
      </div>
    );
  return (
    <div className="chat-layout">
      <Card className="history">
        <Button onClick={newChat}>
          <I.Plus size={16} /> 新建会话
        </Button>
        <small>最近会话 · 本地保存</small>
        {visibleSessions.length === 0 && (
          <div className="emptyhistory">暂无历史会话</div>
        )}
        {visibleSessions.map((s) => (
          <button
            className={"historyitem " + (currentId === s.id ? "active" : "")}
            key={s.id}
            onClick={() => openSession(s)}
          >
            <I.MessageSquare size={15} />
            <span>
              {s.title}
              <small>
                {new Date(s.updatedAt).toLocaleString("zh-CN", {
                  month: "2-digit",
                  day: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </small>
            </span>
            <I.ChevronRight size={15} />
          </button>
        ))}
        <div className="historybottom">
          <I.ShieldCheck />
          <span>
            会话保存在本机
            <br />
            <small>最多保留最近 50 条</small>
          </span>
        </div>
      </Card>
      <Card className="chatbox">
        <div className="chathead">
          <div className="aiavatar">
            <skill.icon />
          </div>
          <div>
            <h3>{skill.title}</h3>
            <span>
              <i />{" "}
              {modelMode === "local"
                ? `${activeConfig?.mode === "ollama" ? "Ollama" : "OpenAI 兼容"} 已选择 · 本机推理`
                : "演示服务正常 · 知识库已连接"}
            </span>
          </div>
          <select
            value={modelMode}
            onChange={(e) => setModelMode(e.target.value as "demo" | "local")}
          >
            <option value="demo">演示模型 · RoadMind Demo</option>
            <option
              value="local"
              disabled={!activeConfig || activeConfig.mode === "demo"}
            >
              {modelLabel}
            </option>
          </select>
          <button title="删除当前会话" onClick={deleteCurrent}>
            <I.Trash2 size={18} />
          </button>
        </div>
        <div className="messages">
          {msgs.length === 0 ? (
            <div className="welcome">
              <div className="orb">
                <skill.icon />
              </div>
              <h2>{skill.welcome.split("。")[0]}</h2>
              <p>{skill.welcome}</p>
              <div className="prompts">
                {skill.prompts.map((p) => (
                  <button onClick={() => send(p)} key={p}>
                    <I.Sparkles size={16} />
                    {p}
                    <I.ArrowUpRight size={15} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            msgs.map((m, i) => (
              <div className={"msg " + m.role} key={i}>
                {m.role === "assistant" && (
                  <div className="miniavatar">
                    <skill.icon />
                  </div>
                )}
                <div className="bubble">
                  <p>
                    {m.content}
                    {typing && i === msgs.length - 1 && (
                      <i className="cursor" />
                    )}
                  </p>
                  {m.sources && m.sources.length > 0 && (
                    <div className="sources">
                      <b>
                        <I.Link2 size={14} /> 引用来源
                      </b>
                      {m.sources.map((s) => (
                        <button key={s} onClick={() => go("/knowledge")}>
                          <I.FileText size={14} />
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                  {m.role === "assistant" && (
                    <>
                      <div className="msgtools">
                        <button
                          onClick={() =>
                            navigator.clipboard.writeText(m.content)
                          }
                        >
                          <I.Copy size={14} /> 复制
                        </button>
                        <button
                          onClick={() => send(msgs[i - 1]?.content || "")}
                        >
                          <I.RotateCcw size={14} /> 重新生成
                        </button>
                      </div>
                      {!typing && (
                        <AnswerFeedback
                          skill={skill.title}
                          question={msgs[i - 1]?.content || "多轮对话"}
                          answer={m.content}
                        />
                      )}
                    </>
                  )}
                </div>
              </div>
            ))
          )}
          {typing && msgs[msgs.length - 1]?.role === "user" && (
            <div className="thinking">
              <i />
              <i />
              <i />{" "}
              {modelMode === "local"
                ? `正在等待 ${activeConfig?.model || "本地模型"} 生成首个 Token`
                : "正在检索企业知识库"}
            </div>
          )}
          <div ref={end} />
        </div>
        <div className="composer">
          <div className="inputrow">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={`向${skill.title}提问，Shift + Enter 换行…`}
            />
            {typing ? (
              <button
                className="send stop"
                onClick={() => {
                  generation.current += 1;
                  window.roadmind?.cancel();
                  setTyping(false);
                }}
              >
                <I.Square size={17} />
              </button>
            ) : (
              <button className="send" onClick={() => send()}>
                <I.ArrowUp size={19} />
              </button>
            )}
          </div>
          <small>
            <I.ShieldCheck size={13} />{" "}
            {modelMode === "local"
              ? `当前使用本机 ${activeConfig?.model || "Qwen"}，响应速度取决于本机硬件与模型负载`
              : "当前为离线演示模型，回答来自内置模拟内容，并非 Qwen 模型输出"}
          </small>
        </div>
      </Card>
    </div>
  );
}
const governanceIssues = [
  {
    title: "导师激励管理办法存在两个生效版本",
    type: "版本冲突",
    impact: "影响人力制度问答 18 次",
    owner: "人力资源部",
    level: "高",
    action: "确认主版本",
  },
  {
    title: "雨雾场景激光雷达测试样本不足",
    type: "知识缺口",
    impact: "相关问题低置信率 21%",
    owner: "环境验证组",
    level: "高",
    action: "补充资料",
  },
  {
    title: "封闭场地作业指导书即将到期",
    type: "内容过期",
    impact: "距离复审日期还有 12 天",
    owner: "测试运营部",
    level: "中",
    action: "发起复审",
  },
  {
    title: "X7 缺陷复盘纪要缺少责任人标签",
    type: "元数据缺失",
    impact: "降低项目经验检索精度",
    owner: "项目管理部",
    level: "低",
    action: "完善标签",
  },
];
function DocumentAI() {
  const { demo } = useMode(),
    localDocs = useMemo(() => {
      try {
        return JSON.parse(
          localStorage.getItem("roadmind-local-documents") || "[]",
        );
      } catch {
        return [];
      }
    }, [demo]);
  const [tab, setTab] = useState<"智能处理" | "知识治理">("智能处理"),
    [selected, setSelected] = useState(documents[0]),
    [task, setTask] = useState<"summary" | "compare" | "actions" | "report">(
      "summary",
    ),
    [result, setResult] = useState(""),
    [working, setWorking] = useState(false),
    [resolved, setResolved] = useState<string[]>([]);
  const outputs = {
    summary:
      "该规范明确了智能驾驶道路测试的人员准入、车辆检查、场景风险分级、现场安全控制及异常处置要求。核心原则是“安全员拥有最终放行权”，高风险场景必须经过双人复核，并保留完整的车辆、环境和软件版本记录。",
    compare:
      "与 V4.1 相比，V4.2 新增三项要求：①雨雾天气测试前必须完成传感器可用性专项检查；②高风险场景最小安全冗余距离由 15 米调整为 20 米；③测试中断后的恢复执行需要重新确认车辆软件版本。另有 6 处职责表述得到澄清。",
    actions:
      "已提取 4 个行动项：\n1. 质量与安全部在 7 月 31 日前发布新版出车检查表。\n2. 各项目组在 8 月 5 日前完成高风险场景清单复核。\n3. 培训管理员为道路测试人员新增 V4.2 差异课程。\n4. 平台管理员将旧版规范标记为历史版本。",
    report:
      "文档分析报告显示：内容完整度 96%，结构清晰度 92%，可检索性 89%。共识别 32 条强制性要求、14 个岗位职责和 9 个风险控制点。建议补充“地下车库弱光测试”和“施工区临时道路”两个场景示例，并关联最新的测试检查表。",
  };
  const run = () => {
    setWorking(true);
    setResult("");
    setTimeout(() => {
      setResult(outputs[task]);
      setWorking(false);
    }, 900);
  };
  if (!demo)
    return (
      <ModeEmpty
        icon={I.FileStack}
        title={
          localDocs.length
            ? `已接入 ${localDocs.length} 条本地文档记录`
            : "暂无可处理的本地文档"
        }
        desc={
          localDocs.length
            ? "普通模式不会生成预设分析结果。请连接本机模型后，从知识库选择文档进行真实处理。"
            : "普通模式只读取你在本机添加的知识记录，不加载演示制度和测试报告。"
        }
        action={localDocs.length ? "配置本机模型" : "前往知识库添加"}
        to={localDocs.length ? "/models" : "/knowledge"}
      />
    );
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>AI 文档中心</h1>
          <p>让企业文档可理解、可比较、可执行，并持续治理知识质量。</p>
        </div>
        <div className="seg">
          <button
            className={tab === "智能处理" ? "active" : ""}
            onClick={() => setTab("智能处理")}
          >
            智能处理
          </button>
          <button
            className={tab === "知识治理" ? "active" : ""}
            onClick={() => setTab("知识治理")}
          >
            知识治理
          </button>
        </div>
      </div>
      {tab === "智能处理" ? (
        <div className="documentailayout">
          <Card className="docselector">
            <div className="cardhead">
              <h3>选择企业文档</h3>
              <Tag>{documents.length} 份</Tag>
            </div>
            <div className="docselectsearch">
              <I.Search />
              <input placeholder="搜索文档…" />
            </div>
            {documents.slice(0, 6).map((d) => (
              <button
                className={selected.id === d.id ? "active" : ""}
                onClick={() => {
                  setSelected(d);
                  setResult("");
                }}
                key={d.id}
              >
                <i>
                  <I.FileText />
                </i>
                <span>
                  <b>{d.title}</b>
                  <small>
                    {d.type} · {d.dept}
                  </small>
                </span>
                <I.ChevronRight />
              </button>
            ))}
            <Button
              kind="soft"
              onClick={() => alert("已模拟添加一份待处理文档")}
            >
              <I.Upload size={15} /> 添加文档
            </Button>
          </Card>
          <Card className="docworkspace">
            <div className="docworkspacehead">
              <div>
                <Tag>{selected.type}</Tag>
                <h2>{selected.title}</h2>
                <p>
                  {selected.id} · {selected.dept} · {selected.date}
                </p>
              </div>
              <span className="readystate">
                <i /> 已完成解析
              </span>
            </div>
            <div className="taskchoices">
              {[
                {
                  id: "summary",
                  name: "智能摘要",
                  desc: "提炼核心内容",
                  icon: I.AlignLeft,
                },
                {
                  id: "compare",
                  name: "版本对比",
                  desc: "识别条款变化",
                  icon: I.GitCompare,
                },
                {
                  id: "actions",
                  name: "行动项提取",
                  desc: "提取责任与期限",
                  icon: I.ListTodo,
                },
                {
                  id: "report",
                  name: "质量分析",
                  desc: "评估文档质量",
                  icon: I.FileCheck2,
                },
              ].map((x) => (
                <button
                  className={task === x.id ? "active" : ""}
                  onClick={() => {
                    setTask(x.id as any);
                    setResult("");
                  }}
                >
                  <x.icon />
                  <b>{x.name}</b>
                  <small>{x.desc}</small>
                </button>
              ))}
            </div>
            <div className="docpreview">
              <div className="previewpaper">
                <h3>{selected.title}</h3>
                <p>1. 目的与适用范围</p>
                <span>
                  为规范智能驾驶测试活动，明确测试人员、车辆、场景及安全管理要求，保障测试过程安全、合规、可追溯……
                </span>
                <p>2. 人员与职责</p>
                <span>
                  测试负责人组织任务评审，现场安全员负责最终安全放行，测试工程师按照受控用例执行并记录……
                </span>
                <p>3. 风险控制</p>
                <span>
                  根据道路环境、目标物类型和系统能力确定场景风险等级，高风险场景执行前应完成双人复核……
                </span>
              </div>
              <div className="airesult">
                <div className="resulthead">
                  <span>
                    <I.Sparkles /> AI 处理结果
                  </span>
                  {result && (
                    <button
                      onClick={() => navigator.clipboard.writeText(result)}
                    >
                      <I.Copy /> 复制
                    </button>
                  )}
                </div>
                {working ? (
                  <div className="docworking">
                    <I.LoaderCircle className="spin" />
                    <b>正在分析文档结构与企业知识关联…</b>
                    <span>预计几秒内完成</span>
                  </div>
                ) : result ? (
                  <p>{result}</p>
                ) : (
                  <div className="resultempty">
                    <I.WandSparkles />
                    <b>选择处理能力并开始分析</b>
                    <span>演示模式使用内置高质量分析结果</span>
                  </div>
                )}
              </div>
            </div>
            <div className="docactions">
              <Button onClick={run} disabled={working}>
                {working ? <I.LoaderCircle className="spin" /> : <I.Sparkles />}{" "}
                开始
                {
                  (
                    {
                      summary: "生成摘要",
                      compare: "版本对比",
                      actions: "提取行动项",
                      report: "质量分析",
                    } as any
                  )[task]
                }
              </Button>
              <Button kind="soft" onClick={() => setResult("")}>
                清空结果
              </Button>
            </div>
          </Card>
        </div>
      ) : (
        <>
          <div className="governancehero">
            <div>
              <Tag tone="glass">
                <I.ShieldCheck size={13} /> 知识健康度
              </Tag>
              <h2>
                企业知识质量评分 <b>91</b>
                <small>/100</small>
              </h2>
              <p>较上月提升 3 分，仍有 2 项高优先级问题待处理。</p>
            </div>
            <div>
              {[
                ["12,846", "受控文档"],
                ["94.6%", "知识覆盖"],
                ["38", "待复审"],
                ["7", "内容冲突"],
              ].map((x) => (
                <span>
                  <b>{x[0]}</b>
                  {x[1]}
                </span>
              ))}
            </div>
          </div>
          <Card>
            <div className="governancehead">
              <div>
                <h3>知识治理任务</h3>
                <p>根据问答反馈、版本有效期和内容一致性自动发现问题。</p>
              </div>
              <Button
                kind="soft"
                onClick={() => alert("知识质量扫描完成，暂无新增高风险问题")}
              >
                <I.ScanSearch size={15} /> 重新扫描
              </Button>
            </div>
            <div className="governancelist">
              {governanceIssues.map((g) => (
                <div className={resolved.includes(g.title) ? "resolved" : ""}>
                  <i className={"gicon " + g.level}>
                    <I.AlertTriangle />
                  </i>
                  <div>
                    <Tag tone={g.level === "高" ? "orange" : "blue"}>
                      {g.type}
                    </Tag>
                    <h3>{g.title}</h3>
                    <p>
                      {g.impact} · 责任部门：{g.owner}
                    </p>
                  </div>
                  <span>
                    {resolved.includes(g.title) ? (
                      <Tag tone="green">已处理</Tag>
                    ) : (
                      <Button
                        kind="mini"
                        onClick={() => setResolved([...resolved, g.title])}
                      >
                        {g.action}
                      </Button>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </>
  );
}
function KnowledgeLegacy() {
  const { demo } = useMode(),
    [localDocs, setLocalDocs] = useState<any[]>(() => {
      try {
        return JSON.parse(
          localStorage.getItem("roadmind-local-documents") || "[]",
        );
      } catch {
        return [];
      }
    }),
    [query, setQuery] = useState(""),
    [type, setType] = useState("全部"),
    [selected, setSelected] = useState<any>(null),
    [upload, setUpload] = useState(false);
  const sourceDocs = demo ? documents : localDocs,
    filtered = sourceDocs.filter(
      (d) => (type === "全部" || d.type === type) && d.title.includes(query),
    );
  const addLocalDocument = () => {
    const title = window.prompt("请输入本地文档名称");
    if (!title?.trim()) return;
    const next = [
      {
        id: `LOCAL-${Date.now().toString().slice(-6)}`,
        title: title.trim(),
        type: "制度规范",
        dept: "本地知识空间",
        date: new Date().toISOString().slice(0, 10),
        views: 0,
        tags: ["本地记录"],
      },
      ...localDocs,
    ];
    setLocalDocs(next);
    localStorage.setItem("roadmind-local-documents", JSON.stringify(next));
  };
  if (!demo && localDocs.length === 0)
    return (
      <>
        <div className="pageintro">
          <div>
            <h1>企业制度与文档知识库</h1>
            <p>普通模式仅展示保存在本机的知识记录。</p>
          </div>
        </div>
        <ModeEmpty
          icon={I.Library}
          title="本地知识库尚无记录"
          desc="不会自动加载演示文档。你可以添加第一条本地文档记录，之后用于检索和文档处理。"
          action="添加本地文档记录"
          onAction={addLocalDocument}
        />
      </>
    );
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>企业制度与文档知识库</h1>
          <p>统一沉淀制度规范、技术经验与项目资产，支持语义检索和精准溯源。</p>
        </div>
        <Button onClick={() => setUpload(true)}>
          <I.Upload size={16} /> 上传文档
        </Button>
      </div>
      <Card>
        <div className="filters">
          <div className="bigsearch">
            <I.Search />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索标题、标签或文档内容…"
            />
          </div>
          {[
            "全部",
            "制度规范",
            "技术手册",
            "人力制度",
            "测试用例",
            "测试报告",
          ].map((t) => (
            <button
              className={type === t ? "active" : ""}
              onClick={() => setType(t)}
              key={t}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="doctable">
          <div className="tr th">
            <span>文档名称</span>
            <span>类型</span>
            <span>所属部门</span>
            <span>更新时间</span>
            <span>浏览</span>
            <span>操作</span>
          </div>
          {filtered.map((d) => (
            <div className="tr" key={d.id}>
              <span className="docname">
                <i>
                  <I.FileText />
                </i>
                <b>
                  {d.title}
                  <small>
                    {d.id} · {d.tags.join(" / ")}
                  </small>
                </b>
              </span>
              <span>
                <Tag>{d.type}</Tag>
              </span>
              <span>{d.dept}</span>
              <span>{d.date}</span>
              <span>{d.views.toLocaleString()}</span>
              <span>
                <button className="link" onClick={() => setSelected(d)}>
                  查看
                </button>
              </span>
            </div>
          ))}
        </div>
        <div className="pagination">
          <span>共 {filtered.length} 份文档</span>
          <button disabled>‹</button>
          <button className="active">1</button>
          <button>2</button>
          <button>3</button>
          <button>›</button>
        </div>
      </Card>
      {selected && (
        <Modal title="文档详情" close={() => setSelected(null)}>
          <div className="docdetail">
            <Tag>{selected.type}</Tag>
            <h2>{selected.title}</h2>
            <p className="meta">
              {selected.id} · {selected.dept} · 更新于 {selected.date}
            </p>
            <h4>内容摘要</h4>
            <p>
              本文件适用于公司智能驾驶测试及相关协作人员，明确业务流程、岗位职责、质量要求与安全控制点。执行过程中应使用受控版本，发现异常须及时记录并升级。
            </p>
            <h4>关键章节</h4>
            <ul>
              <li>1. 目的、范围与术语定义</li>
              <li>2. 角色职责与准入要求</li>
              <li>3. 标准操作流程与检查清单</li>
              <li>4. 风险分级、异常处置及复盘</li>
            </ul>
            <Button onClick={() => setSelected(null)}>完成阅读</Button>
          </div>
        </Modal>
      )}
      {upload && (
        <Modal title="上传企业文档" close={() => setUpload(false)}>
          <div className="drop">
            <I.UploadCloud />
            <h3>拖放文件到这里，或点击选择</h3>
            <p>支持 PDF、Word、PPT、Excel，单文件不超过 100MB</p>
            <Button
              onClick={() => {
                setUpload(false);
                alert("演示上传成功：文档已进入解析队列");
              }}
            >
              选择模拟文档
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
type KnowledgeDoc = {
  id: string;
  title: string;
  type: string;
  dept: string;
  date: string;
  views: number;
  tags: string[];
};
function Knowledge() {
  const { demo } = useMode();
  const [localDocs, setLocalDocs] = useState<KnowledgeDoc[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("roadmind-local-documents") || "[]",
      );
    } catch {
      return [];
    }
  });
  const [uploadedDemo, setUploadedDemo] = useState<KnowledgeDoc[]>([]),
    [query, setQuery] = useState(""),
    [type, setType] = useState("全部"),
    [sort, setSort] = useState<"最新更新" | "浏览最多" | "标题排序">(
      "最新更新",
    ),
    [page, setPage] = useState(1),
    [selected, setSelected] = useState<KnowledgeDoc | null>(null),
    [upload, setUpload] = useState(false),
    [uploading, setUploading] = useState(false),
    [toast, setToast] = useState("");
  const [uploadForm, setUploadForm] = useState({
    title: "雨季道路测试风险检查清单",
    type: "制度规范",
    dept: "质量与安全部",
  });
  const sourceDocs = demo ? [...uploadedDemo, ...documents] : localDocs;
  const filtered = useMemo(
    () =>
      sourceDocs
        .filter(
          (d) =>
            (type === "全部" || d.type === type) &&
            `${d.title}${d.dept}${d.tags.join("")}`
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
        )
        .sort((a, b) =>
          sort === "浏览最多"
            ? b.views - a.views
            : sort === "标题排序"
              ? a.title.localeCompare(b.title, "zh-CN")
              : b.date.localeCompare(a.date),
        ),
    [sourceDocs, query, type, sort],
  );
  const pageSize = 4,
    pageCount = Math.max(1, Math.ceil(filtered.length / pageSize)),
    visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => setPage(1), [query, type, sort, demo]);
  const persistLocal = (next: KnowledgeDoc[]) => {
    setLocalDocs(next);
    localStorage.setItem("roadmind-local-documents", JSON.stringify(next));
    window.roadmind?.getLiveData().then((data) =>
      window.roadmind?.saveLiveData({
        ...data,
        documentCount: next.length,
        coverage: Math.min(100, Math.round((next.length / 12) * 100)),
        updatedAt: new Date().toISOString(),
      }),
    );
  };
  const submitUpload = () => {
    if (!uploadForm.title.trim()) {
      setToast("请填写文档名称");
      return;
    }
    setUploading(true);
    setTimeout(() => {
      const doc: KnowledgeDoc = {
        id: `DOC-LOCAL-${Date.now().toString().slice(-6)}`,
        title: uploadForm.title.trim(),
        type: uploadForm.type,
        dept: uploadForm.dept,
        date: new Date().toISOString().slice(0, 10),
        views: 0,
        tags: [demo ? "演示上传" : "本地上传", "已解析"],
      };
      if (demo) setUploadedDemo((x) => [doc, ...x]);
      else persistLocal([doc, ...localDocs]);
      setUploading(false);
      setUpload(false);
      setToast(`“${doc.title}”上传成功，已完成解析与索引`);
      setTimeout(() => setToast(""), 4000);
    }, 1000);
  };
  const addFirst = () => setUpload(true);
  if (!demo && localDocs.length === 0 && !upload)
    return (
      <>
        <div className="pageintro">
          <div>
            <h1>企业制度与文档知识库</h1>
            <p>普通模式仅展示保存在本机的知识记录。</p>
          </div>
        </div>
        <ModeEmpty
          icon={I.Library}
          title="本地知识库尚无记录"
          desc="不会自动加载演示文档。你可以上传第一条本地文档记录，之后用于检索和文档处理。"
          action="上传第一份文档"
          onAction={addFirst}
        />
      </>
    );
  return (
    <>
      {toast && (
        <div className="toast success">
          <I.CheckCircle2 />
          <div>
            <b>操作完成</b>
            <span>{toast}</span>
          </div>
          <button onClick={() => setToast("")}>
            <I.X />
          </button>
        </div>
      )}
      <div className="pageintro">
        <div>
          <h1>企业制度与文档知识库</h1>
          <p>
            统一沉淀制度规范、技术经验与项目资产，支持检索、筛选、排序和精准溯源。
          </p>
        </div>
        <Button onClick={() => setUpload(true)}>
          <I.Upload size={16} /> 上传文档
        </Button>
      </div>
      <Card>
        <div className="filters">
          <div className="bigsearch">
            <I.Search />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索标题、标签或所属部门…"
            />
          </div>
          {[
            "全部",
            "制度规范",
            "技术手册",
            "人力制度",
            "测试用例",
            "测试报告",
          ].map((t) => (
            <button
              className={type === t ? "active" : ""}
              onClick={() => setType(t)}
              key={t}
            >
              {t}
            </button>
          ))}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
          >
            <option>最新更新</option>
            <option>浏览最多</option>
            <option>标题排序</option>
          </select>
        </div>
        <div className="doctable">
          <div className="tr th">
            <span>文档名称</span>
            <span>类型</span>
            <span>所属部门</span>
            <span>更新时间</span>
            <span>浏览</span>
            <span>操作</span>
          </div>
          {visible.length ? (
            visible.map((d) => (
              <div className="tr" key={d.id}>
                <span className="docname">
                  <i>
                    <I.FileText />
                  </i>
                  <b>
                    {d.title}
                    <small>
                      {d.id} · {d.tags.join(" / ")}
                    </small>
                  </b>
                </span>
                <span>
                  <Tag>{d.type}</Tag>
                </span>
                <span>{d.dept}</span>
                <span>{d.date}</span>
                <span>{d.views.toLocaleString()}</span>
                <span>
                  <button className="link" onClick={() => setSelected(d)}>
                    查看
                  </button>
                </span>
              </div>
            ))
          ) : (
            <div className="tableempty">
              <I.FileSearch />
              <b>没有匹配的文档</b>
              <span>请调整关键词或分类筛选</span>
            </div>
          )}
        </div>
        <div className="pagination">
          <span>
            共 {filtered.length} 份文档 · 第 {page}/{pageCount} 页
          </span>
          <button
            disabled={page === 1}
            onClick={() => setPage((x) => Math.max(1, x - 1))}
          >
            ‹
          </button>
          {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
            <button
              className={page === n ? "active" : ""}
              onClick={() => setPage(n)}
              key={n}
            >
              {n}
            </button>
          ))}
          <button
            disabled={page === pageCount}
            onClick={() => setPage((x) => Math.min(pageCount, x + 1))}
          >
            ›
          </button>
        </div>
      </Card>
      {selected && (
        <Modal title="文档详情" close={() => setSelected(null)}>
          <div className="docdetail">
            <Tag>{selected.type}</Tag>
            <h2>{selected.title}</h2>
            <p className="meta">
              {selected.id} · {selected.dept} · 更新于 {selected.date}
            </p>
            <h4>内容摘要</h4>
            <p>
              本文件适用于公司智能驾驶测试及相关协作人员，明确业务流程、岗位职责、质量要求与安全控制点。执行过程中应使用受控版本，发现异常须及时记录并升级。
            </p>
            <h4>关键章节</h4>
            <ul>
              <li>1. 目的、范围与术语定义</li>
              <li>2. 角色职责与准入要求</li>
              <li>3. 标准操作流程与检查清单</li>
              <li>4. 风险分级、异常处置及复盘</li>
            </ul>
            <Button onClick={() => setSelected(null)}>完成阅读</Button>
          </div>
        </Modal>
      )}
      {upload && (
        <Modal
          title="上传企业文档"
          close={() => !uploading && setUpload(false)}
        >
          <div className="uploadform">
            <div className="drop">
              <I.UploadCloud />
              <h3>
                {uploading ? "正在解析并建立知识索引…" : "模拟选择本机企业文档"}
              </h3>
              <p>支持 PDF、Word、PPT、Excel，单文件不超过 100MB</p>
              {uploading && (
                <div className="uploadprogress">
                  <i />
                </div>
              )}
            </div>
            <label>
              文档名称
              <input
                value={uploadForm.title}
                disabled={uploading}
                onChange={(e) =>
                  setUploadForm({ ...uploadForm, title: e.target.value })
                }
              />
            </label>
            <label>
              文档类型
              <select
                value={uploadForm.type}
                disabled={uploading}
                onChange={(e) =>
                  setUploadForm({ ...uploadForm, type: e.target.value })
                }
              >
                {[
                  "制度规范",
                  "技术手册",
                  "人力制度",
                  "测试用例",
                  "测试报告",
                  "会议纪要",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              所属部门
              <select
                value={uploadForm.dept}
                disabled={uploading}
                onChange={(e) =>
                  setUploadForm({ ...uploadForm, dept: e.target.value })
                }
              >
                {[
                  "质量与安全部",
                  "智能驾驶测试部",
                  "感知测试组",
                  "人力资源部",
                  "项目管理部",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <div className="uploadactions">
              <Button
                kind="soft"
                onClick={() => setUpload(false)}
                disabled={uploading}
              >
                取消
              </Button>
              <Button onClick={submitUpload} disabled={uploading}>
                {uploading ? <I.LoaderCircle className="spin" /> : <I.Upload />}
                {uploading ? "处理中…" : "开始模拟上传"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: any;
}) {
  return (
    <div className="overlay" onMouseDown={close}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modalhead">
          <h3>{title}</h3>
          <button onClick={close}>
            <I.X />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
function Training() {
  const { demo } = useMode(),
    [localProgress, setLocalProgress] = useState<Record<string, number>>(() => {
      try {
        return JSON.parse(
          localStorage.getItem("roadmind-learning-progress") || "{}",
        );
      } catch {
        return {};
      }
    }),
    [cat, setCat] = useState("全部课程"),
    [course, setCourse] = useState<any>(null),
    [playing, setPlaying] = useState(false),
    [quiz, setQuiz] = useState(false),
    [answer, setAnswer] = useState("");
  const learn = (title: string) => {
    const next = {
      ...localProgress,
      [title]: Math.min(100, (localProgress[title] || 0) + 25),
    };
    setLocalProgress(next);
    localStorage.setItem("roadmind-learning-progress", JSON.stringify(next));
  };
  if (!demo)
    return (
      <>
        <div className="pageintro">
          <div>
            <h1>培训中心</h1>
            <p>普通模式只统计你在本机产生的学习进度。</p>
          </div>
          <Tag tone="green">
            <I.Database /> 本机学习记录
          </Tag>
        </div>
        <div className="coursegrid">
          {courses.map((c, i) => {
            const progress = localProgress[c.title] || 0,
              Icon = [
                I.ShieldCheck,
                I.Car,
                I.Radio,
                I.Database,
                I.Bug,
                I.GraduationCap,
              ][i];
            return (
              <Card className="course" key={c.title}>
                <div
                  className="cover"
                  style={{
                    background: `linear-gradient(135deg,${c.color},#0b1638)`,
                  }}
                >
                  <div className="roadlines" />
                  <span>{c.category}</span>
                  <i>
                    <Icon size={42} />
                  </i>
                  <Tag tone="dark">{c.level}</Tag>
                </div>
                <div className="coursebody">
                  <h3>{c.title}</h3>
                  <p>
                    <I.Clock size={14} /> {c.minutes} 分钟　
                    <I.HardDrive size={14} /> 本地课程
                  </p>
                  <div className="progress">
                    <i style={{ width: progress + "%", background: c.color }} />
                  </div>
                  <div>
                    <span>{progress}%</span>
                    <Button kind="mini" onClick={() => learn(c.title)}>
                      {progress ? "继续学习" : "开始学习"}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </>
    );
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>培训中心</h1>
          <p>岗位能力地图驱动的学习中心，让每一次成长都有路径、有验证。</p>
        </div>
        <div className="seg">
          {["全部课程", "我的必修", "正在学习"].map((x) => (
            <button
              className={cat === x ? "active" : ""}
              onClick={() => setCat(x)}
              key={x}
            >
              {x}
            </button>
          ))}
        </div>
      </div>
      <div className="coursegrid">
        {courses
          .filter((c) =>
            cat === "全部课程" || cat === "我的必修"
              ? cat === "全部课程" || c.level === "必修"
              : c.progress > 0 && c.progress < 100,
          )
          .map((c, i) => {
            const Icon = [
              I.ShieldCheck,
              I.Car,
              I.Radio,
              I.Database,
              I.Bug,
              I.GraduationCap,
            ][i];
            return (
              <Card className="course" key={c.title}>
                <div
                  className="cover"
                  style={{
                    background: `linear-gradient(135deg,${c.color},#0b1638)`,
                  }}
                >
                  <div className="roadlines" />
                  <span>{c.category}</span>
                  <i>
                    <Icon size={42} />
                  </i>
                  <Tag tone="dark">{c.level}</Tag>
                </div>
                <div className="coursebody">
                  <h3>{c.title}</h3>
                  <p>
                    <I.Clock size={14} /> {c.minutes} 分钟　
                    <I.Users size={14} /> {c.students.toLocaleString()} 人
                  </p>
                  <div className="progress">
                    <i
                      style={{ width: c.progress + "%", background: c.color }}
                    />
                  </div>
                  <div>
                    <span>{c.progress}%</span>
                    <Button kind="mini" onClick={() => setCourse(c)}>
                      {c.progress ? "继续学习" : "开始学习"}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
      </div>
      {course && (
        <Modal
          title={course.title}
          close={() => {
            setCourse(null);
            setPlaying(false);
          }}
        >
          <div className="player">
            <div className="video">
              <I.PlayCircle size={74} />
              <button onClick={() => setPlaying(!playing)}>
                {playing ? "暂停课程" : "播放课程"}
              </button>
              {playing && <div className="playingbar" />}
            </div>
            <h3>课程章节</h3>
            {[
              "课程导入与目标",
              "核心规范与操作流程",
              "典型案例复盘",
              "知识测验与认证",
            ].map((x, i) => (
              <div className="chapter" key={x}>
                <span>{i + 1}</span>
                <b>{x}</b>
                <small>{12 + i * 4} 分钟</small>
                <I.CheckCircle2 size={17} />
              </div>
            ))}
            <Button onClick={() => setQuiz(true)}>参加课程测验</Button>
          </div>
          {quiz && (
            <div className="quiz">
              <h3>测验：道路实车测试前，最终安全放行人是谁？</h3>
              {["测试工程师", "现场安全员", "项目经理"].map((x) => (
                <label key={x}>
                  <input type="radio" name="q" onChange={() => setAnswer(x)} />
                  {x}
                </label>
              ))}
              <Button
                onClick={() =>
                  alert(
                    answer === "现场安全员"
                      ? "回答正确，获得 20 学分！"
                      : "答案不正确，请复习安全职责章节。",
                  )
                }
              >
                提交答案
              </Button>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
function Progress() {
  const { demo } = useMode(),
    localProgress = useMemo<Record<string, number>>(() => {
      try {
        return JSON.parse(
          localStorage.getItem("roadmind-learning-progress") || "{}",
        );
      } catch {
        return {};
      }
    }, [demo]);
  const skillData = [
    { name: "道路测试安全", v: 92 },
    { name: "场景设计", v: 78 },
    { name: "传感器基础", v: 84 },
    { name: "缺陷分析", v: 69 },
    { name: "数据合规", v: 96 },
  ];
  const localEntries = Object.entries(localProgress),
    localAverage = localEntries.length
      ? Math.round(
          localEntries.reduce((n, [, v]) => n + v, 0) / localEntries.length,
        )
      : 0;
  if (!demo && localEntries.length === 0)
    return (
      <ModeEmpty
        icon={I.Target}
        title="暂无本地学习进度"
        desc="普通模式不会展示预设的学分、连续学习天数或能力画像。开始学习课程后，这里将自动形成个人记录。"
        action="前往培训中心"
        to="/training"
      />
    );
  if (!demo)
    return (
      <>
        <div className="pageintro">
          <div>
            <h1>个人学习进度</h1>
            <p>梁 · 本机学习档案</p>
          </div>
          <Tag tone="green">普通模式 · 本地记录</Tag>
        </div>
        <div className="progresshero">
          <div className="ring">
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" />
              <circle className="done" cx="60" cy="60" r="52" />
            </svg>
            <b>
              {localAverage}
              <small>%</small>
            </b>
          </div>
          <div>
            <Tag>当前进度</Tag>
            <h2>
              {localAverage >= 80 ? "学习目标完成良好" : "继续完成岗位课程"}
            </h2>
            <p>已产生 {localEntries.length} 门课程记录，数据仅保存在本机。</p>
          </div>
          <div className="streak">
            <I.HardDrive />
            <b>{localEntries.length} 门</b>
            <span>本地课程</span>
          </div>
        </div>
        <Card>
          <div className="cardhead">
            <h3>课程学习记录</h3>
            <span>实时保存</span>
          </div>
          <div className="learning">
            {localEntries.map(([title, progress]) => (
              <div key={title}>
                <div className="smallcover">
                  <I.Play />
                </div>
                <div>
                  <b>{title}</b>
                  <span>本机学习记录</span>
                </div>
                <div className="progress">
                  <i style={{ width: progress + "%" }} />
                </div>
                <strong>{progress}%</strong>
                <Button kind="mini">继续</Button>
              </div>
            ))}
          </div>
        </Card>
      </>
    );
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>个人学习进度</h1>
          <p>梁 · 示例测试团队 · 测试工程师</p>
        </div>
        <Button kind="soft">
          <I.Download size={16} /> 导出学习档案
        </Button>
      </div>
      <div className="progresshero">
        <div className="ring">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" />
            <circle className="done" cx="60" cy="60" r="52" />
          </svg>
          <b>
            82<small>%</small>
          </b>
        </div>
        <div>
          <Tag>本季度</Tag>
          <h2>学习目标完成良好</h2>
          <p>还需完成 2 门必修课，预计 2.5 小时。本季度已获得 186 学分。</p>
        </div>
        <div className="streak">
          <I.Flame />
          <b>12 天</b>
          <span>连续学习</span>
        </div>
      </div>
      <section className="grid2">
        <Card>
          <div className="cardhead">
            <h3>岗位能力雷达</h3>
            <Tag tone="green">超过 86% 同岗位员工</Tag>
          </div>
          <div className="skills">
            {skillData.map((s) => (
              <div>
                <span>{s.name}</span>
                <div>
                  <i style={{ width: s.v + "%" }} />
                </div>
                <b>{s.v}</b>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <div className="cardhead">
            <h3>本周学习</h3>
            <span>4.8 / 6 小时</span>
          </div>
          <div className="chart">
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} stroke="#edf1f7" />
                <XAxis dataKey="n" axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="u" fill="#1677ff" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>
      <Card>
        <div className="cardhead">
          <h3>正在学习</h3>
          <button
            className="link"
            onClick={() => location.assign("#/training")}
          >
            查看全部
          </button>
        </div>
        <div className="learning">
          {courses.slice(0, 3).map((c) => (
            <div>
              <div className="smallcover" style={{ background: c.color }}>
                <I.Play />
              </div>
              <div>
                <b>{c.title}</b>
                <span>
                  {c.category} · {c.minutes} 分钟
                </span>
              </div>
              <div className="progress">
                <i style={{ width: c.progress + "%", background: c.color }} />
              </div>
              <strong>{c.progress}%</strong>
              <Button kind="mini">继续</Button>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
function Analytics() {
  const { demo } = useMode(),
    [live, setLive] = useState<LiveData | null>(null),
    [range, setRange] = useState("最近 30 天"),
    [department, setDepartment] = useState("全部部门");
  const pie = [
    { n: "制度问答", v: 34, c: "#1677ff" },
    { n: "测试知识", v: 29, c: "#7c3aed" },
    { n: "培训助手", v: 22, c: "#06b6d4" },
    { n: "文档检索", v: 15, c: "#10b981" },
  ];
  useEffect(() => {
    if (!demo) window.roadmind?.getLiveData().then(setLive);
  }, [demo]);
  if (!demo && (!live || live.qaCount === 0))
    return (
      <ModeEmpty
        icon={I.BarChart3}
        title="暂无平台使用数据"
        desc="普通模式只统计本机真实产生的问答、文档和学习记录，不显示演示指标。使用平台后数据会自动汇总到这里。"
        action="开始一次真实问答"
        to="/workspace"
      />
    );
  if (!demo && live)
    return (
      <>
        <div className="pageintro">
          <div>
            <h1>AI 使用数据看板</h1>
            <p>普通模式 · 本机实际使用记录</p>
          </div>
          <Tag tone="green">
            <I.HardDrive /> 本地数据
          </Tag>
        </div>
        <section className="analyticsmetrics">
          {[
            [live.qaCount, "AI 问答次数"],
            [live.activeEmployees, "活跃账户"],
            [live.documentCount, "知识记录"],
            [`${live.savedHours}h`, "估算节约工时"],
          ].map((x) => (
            <Card>
              <small>{x[1]}</small>
              <b>{x[0]}</b>
              <span>本机累计</span>
            </Card>
          ))}
        </section>
        <Card>
          <div className="cardhead">
            <h3>本机问答趋势</h3>
            <Tag>实际记录</Tag>
          </div>
          <div className="chart tall">
            <ResponsiveContainer>
              <LineChart data={live.dailyTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="n" axisLine={false} />
                <YAxis axisLine={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="q"
                  stroke="#1677ff"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </>
    );
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>AI 使用数据看板</h1>
          <p>洞察知识流动与组织效能，量化 AI 平台业务价值。</p>
        </div>
        <div className="pageactions">
          <select
            className="select"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option>全部部门</option>
            {departments.map((d) => (
              <option key={d.name}>{d.name}</option>
            ))}
          </select>
          <select
            className="select"
            value={range}
            onChange={(e) => setRange(e.target.value)}
          >
            <option>最近 7 天</option>
            <option>最近 30 天</option>
            <option>本季度</option>
          </select>
        </div>
      </div>
      <section className="analyticsmetrics">
        {[
          ["48,926", "AI 问答次数", "+18.4%"],
          ["2,431", "活跃员工", "+7.2%"],
          ["96.8%", "有用回答率", "+1.4%"],
          ["2.8s", "平均响应时间", "-0.4s"],
        ].map((x) => (
          <Card>
            <small>{x[1]}</small>
            <b>{x[0]}</b>
            <span>{x[2]}</span>
          </Card>
        ))}
      </section>
      <section className="grid2">
        <Card>
          <div className="cardhead">
            <h3>问答与活跃趋势</h3>
            <Tag>
              {department} · {range}
            </Tag>
          </div>
          <div className="chart tall">
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="n" axisLine={false} />
                <YAxis axisLine={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="q"
                  stroke="#1677ff"
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="u"
                  stroke="#7c3aed"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <div className="cardhead">
            <h3>服务类型分布</h3>
            <I.PieChart size={18} />
          </div>
          <div className="pie">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pie}
                  dataKey="v"
                  innerRadius={65}
                  outerRadius={92}
                  paddingAngle={4}
                >
                  {pie.map((x) => (
                    <Cell fill={x.c} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="legend">
              {pie.map((x) => (
                <span>
                  <i style={{ background: x.c }} />
                  {x.n}
                  <b>{x.v}%</b>
                </span>
              ))}
            </div>
          </div>
        </Card>
      </section>
      <section className="grid2">
        <Card>
          <div className="cardhead">
            <h3>高频知识主题</h3>
            <button
              className="link"
              onClick={() =>
                downloadText(
                  "RoadMind-AI使用报告-1.05.csv",
                  "指标,数值\nAI问答次数,48926\n活跃员工,2431\n有用回答率,96.8%\n平均响应时间,2.8s",
                  "text/csv;charset=utf-8",
                )
              }
            >
              导出报告
            </button>
          </div>
          <div className="topics">
            {[
              "道路测试安全",
              "试用期与转正",
              "AEB 场景设计",
              "传感器标定",
              "缺陷报告规范",
            ].map((x, i) => (
              <div>
                <b>0{i + 1}</b>
                <span>{x}</span>
                <div>
                  <i style={{ width: 94 - i * 10 + "%" }} />
                </div>
                <strong>{2840 - i * 327}</strong>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <div className="cardhead">
            <h3>智能洞察</h3>
          </div>
          <div className="insights">
            <p>
              <I.TrendingUp />
              <span>
                测试知识问答量环比增长 <b>24%</b>，主要集中在雨季环境感知与 AEB
                场景。
              </span>
            </p>
            <p>
              <I.AlertCircle />
              <span>
                “导师激励申报”存在 18 次低置信回答，建议补充 2026 年最新版制度。
              </span>
            </p>
            <p>
              <I.Lightbulb />
              <span>
                新员工在入职第 2 周的课程中断率最高，建议拆分传感器基础课程。
              </span>
            </p>
          </div>
        </Card>
      </section>
    </>
  );
}
function Models() {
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
  const [cfg, setCfg] = useState<ModelConfig>(defaults);
  const [status, setStatus] = useState("离线演示模型运行中");
  const [models, setModels] = useState<string[]>([]);
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  useEffect(() => {
    window.roadmind?.getConfig().then(setCfg);
  }, []);
  const showNotice = (ok: boolean, text: string) => {
    setNotice({ ok, text });
    setTimeout(() => setNotice(null), 6000);
  };
  const selectMode = (mode: ModelConfig["mode"]) =>
    setCfg({
      ...cfg,
      mode,
      endpoint:
        mode === "ollama"
          ? "http://127.0.0.1:11434/api/chat"
          : mode === "openai"
            ? "http://127.0.0.1:8000/v1/chat/completions"
            : cfg.endpoint,
    });
  const test = async () => {
    setChecking(true);
    setStatus("正在检测…");
    try {
      const r = await window.roadmind?.testConnection(cfg);
      const text = r?.message || "检测失败：Electron 通信不可用";
      setStatus(text);
      showNotice(!!r?.ok, text);
    } catch (e) {
      const text = e instanceof Error ? e.message : "连接检测失败";
      setStatus(text);
      showNotice(false, text);
    } finally {
      setChecking(false);
    }
  };
  const loadModels = async () => {
    try {
      const list = (await window.roadmind?.listModels(cfg)) || [];
      setModels(list);
      const text = `已读取 ${list.length} 个模型`;
      setStatus(text);
      showNotice(true, text);
    } catch (e) {
      const text = e instanceof Error ? e.message : "读取失败，请检查模型服务";
      setStatus(text);
      showNotice(false, text);
    }
  };
  return (
    <>
      {notice && (
        <div className={"toast " + (notice.ok ? "success" : "error")}>
          {notice.ok ? <I.CheckCircle2 /> : <I.AlertCircle />}
          <div>
            <b>{notice.ok ? "连接检测完成" : "连接检测失败"}</b>
            <span>{notice.text}</span>
          </div>
          <button onClick={() => setNotice(null)}>
            <I.X />
          </button>
        </div>
      )}
      <div className="pageintro">
        <div>
          <h1>模型管理</h1>
          <p>管理离线演示与本机 Qwen 服务。模型权重始终保存在你的电脑中。</p>
        </div>
        <Tag tone={cfg.mode === "demo" ? "orange" : "green"}>
          <i className="dot" /> {status}
        </Tag>
      </div>
      <div className="modelcards">
        {[
          {
            id: "demo" as const,
            title: "RoadMind Demo",
            desc: "内置高质量预设回答，完全离线，适合现场演示",
            icon: I.PackageCheck,
          },
          {
            id: "ollama" as const,
            title: "Ollama 本地服务",
            desc: "连接 127.0.0.1:11434，推荐用于 Qwen 8B",
            icon: I.Box,
          },
          {
            id: "openai" as const,
            title: "OpenAI 兼容接口",
            desc: "兼容 vLLM、LM Studio 等本机推理服务",
            icon: I.Network,
          },
        ].map((m) => (
          <Card className={cfg.mode === m.id ? "selected" : ""} key={m.id}>
            <m.icon />
            <div>
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
            </div>
            <button onClick={() => selectMode(m.id)}>
              {cfg.mode === m.id ? <I.CheckCircle2 /> : <I.Circle />}
            </button>
          </Card>
        ))}
      </div>
      <Card className="settingscard">
        <div className="cardhead">
          <div>
            <h3>连接与生成参数</h3>
            <small>
              通过 Electron 安全代理访问本机服务，渲染页面无法直接访问系统资源
            </small>
          </div>
        </div>
        <div className="formgrid">
          <label>
            服务类型
            <select
              value={cfg.mode}
              onChange={(e) =>
                selectMode(e.target.value as ModelConfig["mode"])
              }
            >
              <option value="demo">离线演示</option>
              <option value="ollama">Ollama</option>
              <option value="openai">OpenAI 兼容</option>
            </select>
          </label>
          <label>
            接口地址
            <input
              value={cfg.endpoint}
              disabled={cfg.mode === "demo"}
              onChange={(e) => setCfg({ ...cfg, endpoint: e.target.value })}
            />
          </label>
          <label>
            模型名称
            <input
              value={cfg.model}
              disabled={cfg.mode === "demo"}
              onChange={(e) => setCfg({ ...cfg, model: e.target.value })}
            />
          </label>
          <label>
            API Key（可选）
            <input
              type="password"
              value={cfg.apiKey}
              disabled={cfg.mode === "demo"}
              onChange={(e) => setCfg({ ...cfg, apiKey: e.target.value })}
            />
          </label>
          <label>
            Temperature <b>{cfg.temperature}</b>
            <input
              type="range"
              min="0"
              max="1.5"
              step=".05"
              value={cfg.temperature}
              onChange={(e) => setCfg({ ...cfg, temperature: +e.target.value })}
            />
          </label>
          <label>
            最大输出长度
            <input
              type="number"
              value={cfg.maxTokens}
              onChange={(e) => setCfg({ ...cfg, maxTokens: +e.target.value })}
            />
          </label>
          <label>
            请求超时时间（秒）
            <input
              type="number"
              min="3"
              max="300"
              value={Math.round(cfg.timeoutMs / 1000)}
              disabled={cfg.mode === "demo"}
              onChange={(e) =>
                setCfg({
                  ...cfg,
                  timeoutMs: Math.max(3000, +e.target.value * 1000),
                })
              }
            />
          </label>
          <label>
            流式输出
            <button
              type="button"
              className={"toggle " + (cfg.stream ? "on" : "")}
              disabled={cfg.mode === "demo"}
              onClick={() => setCfg({ ...cfg, stream: !cfg.stream })}
            >
              <i />
            </button>
            <small>
              {cfg.stream ? "逐字显示模型响应" : "等待完整响应后显示"}
            </small>
          </label>
          <label className="full">
            系统提示词
            <textarea
              value={cfg.systemPrompt}
              onChange={(e) => setCfg({ ...cfg, systemPrompt: e.target.value })}
            />
          </label>
        </div>
        <div className="formactions">
          <Button kind="soft" onClick={test} disabled={checking}>
            {checking ? (
              <I.LoaderCircle className="spin" size={16} />
            ) : (
              <I.Wifi size={16} />
            )}{" "}
            {checking ? "检测中…" : "测试连接"}
          </Button>
          <Button kind="soft" onClick={loadModels}>
            <I.RefreshCw size={16} /> 读取模型列表
          </Button>
          <Button
            onClick={async () => {
              await window.roadmind?.saveConfig(cfg);
              setStatus("设置已保存");
              showNotice(true, "模型设置已保存并设为默认");
            }}
          >
            <I.Save size={16} /> 保存并设为默认
          </Button>
          <Button
            kind="danger"
            onClick={() => {
              setCfg(defaults);
              window.roadmind?.saveConfig(defaults);
              setStatus("已恢复离线演示模式");
              showNotice(true, "已恢复离线演示模式");
            }}
          >
            恢复演示模式
          </Button>
        </div>
        {models.length > 0 && (
          <div className="modellist">
            {models.map((x) => (
              <button
                className={cfg.model === x ? "active" : ""}
                key={x}
                onClick={() => {
                  setCfg({ ...cfg, model: x });
                  showNotice(true, `已选择模型 ${x}，请保存设置`);
                }}
              >
                <I.Cpu />
                {x}
                {cfg.model === x && <I.Check />}
              </button>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
type NoticeItem = {
  id: string;
  title: string;
  content: string;
  time: string;
  read: boolean;
  type: string;
};
const initialNotices: NoticeItem[] = [
  {
    id: "welcome",
    title: "欢迎使用 RoadMind",
    content:
      "企业 AI 知识与培训平台已准备就绪。你可以从领导驾驶舱开始，或进入 AI 工作台体验企业知识问答。",
    time: "刚刚",
    read: false,
    type: "平台消息",
  },
  {
    id: "course-reminder",
    title: "培训任务提醒",
    content:
      "本季度“智能驾驶测试安全必修课”尚未完成，请在计划时间内完成学习与测验。",
    time: "今天 09:30",
    read: false,
    type: "培训提醒",
  },
  {
    id: "knowledge-update",
    title: "企业知识库已更新",
    content:
      "《智能驾驶道路测试安全管理规范 V4.2》已发布，新增雨雾天气测试风险控制要求。",
    time: "昨天 16:20",
    read: true,
    type: "知识更新",
  },
];
function Notifications() {
  const { demo } = useMode(),
    storageKey = demo ? "roadmind-notices-demo" : "roadmind-notices",
    defaults = demo ? initialNotices : [initialNotices[0]];
  const [items, setItems] = useState<NoticeItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "null") || defaults;
    } catch {
      return defaults;
    }
  });
  const [filter, setFilter] = useState<"全部通知" | "未读通知">("全部通知");
  useEffect(() => {
    try {
      setItems(
        JSON.parse(localStorage.getItem(storageKey) || "null") || defaults,
      );
    } catch {
      setItems(defaults);
    }
  }, [storageKey]);
  const persist = (next: NoticeItem[]) => {
    setItems(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
    window.dispatchEvent(new Event("notices-updated"));
  };
  const visible = filter === "未读通知" ? items.filter((x) => !x.read) : items;
  const unread = items.filter((x) => !x.read).length;
  const addDemo = () =>
    persist([
      {
        id: crypto.randomUUID(),
        title: "新的平台通知",
        content: "RoadMind 已完成今日知识索引检查，企业知识服务运行正常。",
        time: "刚刚",
        read: false,
        type: "系统通知",
      },
      ...items,
    ]);
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>通知中心</h1>
          <p>
            {demo
              ? "演示培训提醒、知识更新和平台消息。"
              : "普通模式仅显示本机实际产生的通知。"}
          </p>
        </div>
        {demo && (
          <Button onClick={addDemo}>
            <I.Send size={16} /> 模拟发送通知
          </Button>
        )}
      </div>
      <div className="notificationstats">
        <Card>
          <I.Mail />
          <div>
            <b>{items.length}</b>
            <span>全部通知</span>
          </div>
        </Card>
        <Card>
          <I.MailWarning />
          <div>
            <b>{unread}</b>
            <span>未读通知</span>
          </div>
        </Card>
        <Card>
          <I.BookOpenCheck />
          <div>
            <b>{items.filter((x) => x.type === "知识更新").length}</b>
            <span>知识更新</span>
          </div>
        </Card>
        <Card>
          <I.GraduationCap />
          <div>
            <b>{items.filter((x) => x.type === "培训提醒").length}</b>
            <span>培训提醒</span>
          </div>
        </Card>
      </div>
      <Card className="notificationpage">
        <div className="notificationtoolbar">
          <div className="seg">
            <button
              className={filter === "全部通知" ? "active" : ""}
              onClick={() => setFilter("全部通知")}
            >
              全部通知
            </button>
            <button
              className={filter === "未读通知" ? "active" : ""}
              onClick={() => setFilter("未读通知")}
            >
              未读通知 {unread > 0 && `(${unread})`}
            </button>
          </div>
          <div>
            <button
              onClick={() => persist(items.map((x) => ({ ...x, read: true })))}
            >
              <I.CheckCheck /> 全部标为已读
            </button>
            <button onClick={() => persist([])}>
              <I.Trash2 /> 清空通知
            </button>
          </div>
        </div>
        <div className="notificationlist">
          {visible.length === 0 ? (
            <div className="notificationempty">
              <I.BellOff />
              <h3>暂无通知</h3>
              <p>新的平台消息会显示在这里。</p>
            </div>
          ) : (
            visible.map((n) => (
              <div
                className={"notificationrow " + (n.read ? "read" : "")}
                key={n.id}
              >
                <button
                  className="noticeicon"
                  onClick={() =>
                    persist(
                      items.map((x) =>
                        x.id === n.id ? { ...x, read: true } : x,
                      ),
                    )
                  }
                >
                  {n.type === "培训提醒" ? (
                    <I.GraduationCap />
                  ) : n.type === "知识更新" ? (
                    <I.BookOpenCheck />
                  ) : (
                    <I.Sparkles />
                  )}
                </button>
                <div
                  onClick={() =>
                    persist(
                      items.map((x) =>
                        x.id === n.id ? { ...x, read: true } : x,
                      ),
                    )
                  }
                >
                  <div>
                    <Tag tone={n.read ? "blue" : "violet"}>{n.type}</Tag>
                    {!n.read && <i />}
                  </div>
                  <h3>{n.title}</h3>
                  <p>{n.content}</p>
                  <small>{n.time}</small>
                </div>
                <button
                  className="deletenotice"
                  title="删除通知"
                  onClick={() => persist(items.filter((x) => x.id !== n.id))}
                >
                  <I.Trash2 />
                </button>
              </div>
            ))
          )}
        </div>
      </Card>
    </>
  );
}
type Account = {
  id: string;
  name: string;
  account: string;
  dept: string;
  role: string;
  status: "启用" | "停用";
  lastLogin: string;
  passwordHash?: string;
};
const seedAccounts: Account[] = [
  {
    id: "U-001",
    name: "梁",
    account: "demo.admin",
    dept: "平台运营部",
    role: "超级管理员",
    status: "启用",
    lastLogin: "今天 19:26",
  },
  {
    id: "U-018",
    name: "陈",
    account: "demo.department",
    dept: "智能驾驶测试部",
    role: "部门管理员",
    status: "启用",
    lastLogin: "今天 17:42",
  },
  {
    id: "U-036",
    name: "周",
    account: "demo.knowledge",
    dept: "质量与安全部",
    role: "知识管理员",
    status: "启用",
    lastLogin: "今天 16:18",
  },
  {
    id: "U-107",
    name: "顾",
    account: "demo.member-a",
    dept: "研发验证中心",
    role: "普通员工",
    status: "启用",
    lastLogin: "昨天 18:05",
  },
  {
    id: "U-284",
    name: "许",
    account: "demo.training",
    dept: "人力资源部",
    role: "培训管理员",
    status: "启用",
    lastLogin: "07-27 09:31",
  },
  {
    id: "U-316",
    name: "程",
    account: "demo.member-b",
    dept: "场景测试部",
    role: "普通员工",
    status: "停用",
    lastLogin: "06-18 14:22",
  },
];
const permissionGroups = [
  { name: "领导驾驶舱", items: ["查看经营指标", "导出分析报告"] },
  {
    name: "AI 与知识库",
    items: ["使用 AI 助手", "上传企业文档", "编辑知识内容", "删除知识内容"],
  },
  {
    name: "培训中心",
    items: ["学习课程", "发布课程", "管理考试", "查看全员进度"],
  },
  { name: "系统管理", items: ["模型配置", "账户管理", "角色权限", "系统设置"] },
];
function Accounts() {
  const { demo } = useMode(),
    storageKey = demo ? "roadmind-accounts-demo" : "roadmind-accounts",
    defaults = demo ? seedAccounts : seedAccounts.slice(0, 1);
  const [accounts, setAccounts] = useState<Account[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "null") || defaults;
    } catch {
      return defaults;
    }
  });
  const [query, setQuery] = useState(""),
    [role, setRole] = useState("全部角色"),
    [tab, setTab] = useState<"账户管理" | "角色权限">("账户管理"),
    [dialog, setDialog] = useState<"register" | "password" | null>(null),
    [selected, setSelected] = useState<Account | null>(null);
  const [form, setForm] = useState({
    name: "",
    account: "",
    dept: "智能驾驶测试部",
    role: "普通员工",
    password: "",
  });
  const [selectedRole, setSelectedRole] = useState("超级管理员");
  const [permissions, setPermissions] = useState<Record<string, boolean>>(
    () => {
      try {
        return (
          JSON.parse(localStorage.getItem("roadmind-permissions") || "null") ||
          Object.fromEntries(
            permissionGroups.flatMap((g) => g.items.map((x) => [x, true])),
          )
        );
      } catch {
        return Object.fromEntries(
          permissionGroups.flatMap((g) => g.items.map((x) => [x, true])),
        );
      }
    },
  );
  useEffect(() => {
    try {
      setAccounts(
        JSON.parse(localStorage.getItem(storageKey) || "null") || defaults,
      );
    } catch {
      setAccounts(defaults);
    }
  }, [storageKey]);
  const save = (next: Account[]) => {
    setAccounts(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };
  const hashPassword = async (value: string) =>
    Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
      ),
    )
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
  const register = async () => {
    if (!form.name.trim() || !form.account.trim() || form.password.length < 8) {
      alert("请填写姓名、账号，并设置至少 8 位密码");
      return;
    }
    save([
      {
        id: `U-${String(accounts.length + 1).padStart(3, "0")}`,
        name: form.name,
        account: form.account,
        dept: form.dept,
        role: form.role,
        status: "启用",
        lastLogin: "尚未登录",
        passwordHash: await hashPassword(form.password),
      },
      ...accounts,
    ]);
    setDialog(null);
    setForm({
      name: "",
      account: "",
      dept: "智能驾驶测试部",
      role: "普通员工",
      password: "",
    });
  };
  const filtered = accounts.filter(
    (a) =>
      (role === "全部角色" || a.role === role) &&
      (a.name.includes(query) ||
        a.account.includes(query) ||
        a.dept.includes(query)),
  );
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>账户与权限</h1>
          <p>管理企业成员、登录凭证、角色及平台功能访问范围。</p>
        </div>
        <div className="seg">
          <button
            className={tab === "账户管理" ? "active" : ""}
            onClick={() => setTab("账户管理")}
          >
            账户管理
          </button>
          <button
            className={tab === "角色权限" ? "active" : ""}
            onClick={() => setTab("角色权限")}
          >
            角色权限
          </button>
        </div>
      </div>
      {tab === "账户管理" ? (
        <Card>
          <div className="accounttools">
            <div className="bigsearch">
              <I.Search />
              <input
                placeholder="搜索姓名、账号或部门…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option>全部角色</option>
              {[
                "超级管理员",
                "部门管理员",
                "知识管理员",
                "培训管理员",
                "普通员工",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <Button
              onClick={() => {
                setSelected(null);
                setDialog("register");
              }}
            >
              <I.UserPlus size={16} /> 注册账户
            </Button>
          </div>
          <div className="accountstats">
            {[
              ["账户总数", accounts.length, I.Users],
              [
                "启用账户",
                accounts.filter((x) => x.status === "启用").length,
                I.UserCheck,
              ],
              [
                "管理角色",
                accounts.filter((x) => x.role !== "普通员工").length,
                I.Shield,
              ],
              [
                "停用账户",
                accounts.filter((x) => x.status === "停用").length,
                I.UserX,
              ],
            ].map(([label, value, Icon]: any) => (
              <div>
                <Icon />
                <span>{label}</span>
                <b>{value}</b>
              </div>
            ))}
          </div>
          <div className="accounttable">
            <div className="arow ahead">
              <span>用户</span>
              <span>部门</span>
              <span>角色</span>
              <span>状态</span>
              <span>最近登录</span>
              <span>操作</span>
            </div>
            {filtered.map((a) => (
              <div className="arow" key={a.id}>
                <span className="accountuser">
                  <i>{a.name[0]}</i>
                  <b>
                    {a.name}
                    <small>
                      {a.account} · {a.id}
                    </small>
                  </b>
                </span>
                <span>{a.dept}</span>
                <span>
                  <Tag tone={a.role === "超级管理员" ? "violet" : "blue"}>
                    {a.role}
                  </Tag>
                </span>
                <span
                  className={
                    "accountstatus " +
                    (a.status === "启用" ? "enabled" : "disabled")
                  }
                >
                  <i />
                  {a.status}
                </span>
                <span>{a.lastLogin}</span>
                <span className="rowactions">
                  <button
                    title="修改密码"
                    onClick={() => {
                      setSelected(a);
                      setDialog("password");
                    }}
                  >
                    <I.KeyRound />
                  </button>
                  <button
                    title={a.status === "启用" ? "停用账户" : "启用账户"}
                    onClick={() =>
                      save(
                        accounts.map((x) =>
                          x.id === a.id
                            ? {
                                ...x,
                                status: x.status === "启用" ? "停用" : "启用",
                              }
                            : x,
                        ),
                      )
                    }
                  >
                    {a.status === "启用" ? <I.UserX /> : <I.UserCheck />}
                  </button>
                </span>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <div className="permissionlayout">
          <Card className="rolelist">
            <h3>系统角色</h3>
            {[
              "超级管理员",
              "部门管理员",
              "知识管理员",
              "培训管理员",
              "普通员工",
            ].map((x, i) => (
              <button
                className={selectedRole === x ? "active" : ""}
                onClick={() => setSelectedRole(x)}
                key={x}
              >
                <span>
                  <I.Shield size={17} />
                  <b>{x}</b>
                </span>
                <small>{[1, 12, 8, 6, 2973][i]} 人</small>
              </button>
            ))}
            <Button
              kind="soft"
              onClick={() => alert("演示角色已创建，可继续配置权限")}
            >
              <I.Plus size={15} /> 新建角色
            </Button>
          </Card>
          <Card className="permissionpanel">
            <div className="cardhead">
              <div>
                <h3>{selectedRole} · 权限配置</h3>
                <small>勾选该角色可以访问和操作的功能</small>
              </div>
              <Button
                onClick={() => {
                  localStorage.setItem(
                    "roadmind-permissions",
                    JSON.stringify(permissions),
                  );
                  alert(`${selectedRole} 权限已保存到本机`);
                }}
              >
                <I.Save size={15} /> 保存权限
              </Button>
            </div>
            {permissionGroups.map((g) => (
              <div className="permissiongroup" key={g.name}>
                <h4>{g.name}</h4>
                <div>
                  {g.items.map((item) => (
                    <label key={item}>
                      <span>{item}</span>
                      <button
                        className={"toggle " + (permissions[item] ? "on" : "")}
                        disabled={selectedRole === "超级管理员"}
                        onClick={() =>
                          setPermissions({
                            ...permissions,
                            [item]: !permissions[item],
                          })
                        }
                      >
                        <i />
                      </button>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}
      {dialog === "register" && (
        <Modal title="注册新账户" close={() => setDialog(null)}>
          <div className="accountform">
            <label>
              姓名
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="请输入员工姓名"
              />
            </label>
            <label>
              登录账号
              <input
                value={form.account}
                onChange={(e) => setForm({ ...form, account: e.target.value })}
                placeholder="如 demo.member"
              />
            </label>
            <label>
              所属部门
              <select
                value={form.dept}
                onChange={(e) => setForm({ ...form, dept: e.target.value })}
              >
                {[
                  "智能驾驶测试部",
                  "研发验证中心",
                  "质量与安全部",
                  "人力资源部",
                  "项目管理部",
                ].map((x) => (
                  <option>{x}</option>
                ))}
              </select>
            </label>
            <label>
              系统角色
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                {[
                  "普通员工",
                  "部门管理员",
                  "知识管理员",
                  "培训管理员",
                  "超级管理员",
                ].map((x) => (
                  <option>{x}</option>
                ))}
              </select>
            </label>
            <label className="full">
              初始密码
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="至少 8 位字符"
              />
            </label>
            <div className="full accountformactions">
              <Button kind="soft" onClick={() => setDialog(null)}>
                取消
              </Button>
              <Button onClick={register}>
                <I.UserPlus size={15} /> 创建账户
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {dialog === "password" && selected && (
        <Modal title="修改账户密码" close={() => setDialog(null)}>
          <div className="passwordbox">
            <div className="accountuser">
              <i>{selected.name[0]}</i>
              <b>
                {selected.name}
                <small>
                  {selected.account} · {selected.role}
                </small>
              </b>
            </div>
            <label>
              新密码
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="请输入至少 8 位新密码"
              />
            </label>
            <Button
              onClick={async () => {
                if (form.password.length < 8) {
                  alert("密码至少需要 8 位");
                  return;
                }
                const hash = await hashPassword(form.password);
                save(
                  accounts.map((x) =>
                    x.id === selected.id ? { ...x, passwordHash: hash } : x,
                  ),
                );
                setDialog(null);
                setForm({ ...form, password: "" });
                alert(`${selected.name} 的密码已修改`);
              }}
            >
              确认修改
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
function Settings() {
  const [saved, setSaved] = useState(false),
    [tab, setTab] = useState("通用设置"),
    [syncing, setSyncing] = useState(false);
  const [opts, setOpts] = useState(() => {
    try {
      return {
        ...{ animate: true, sound: false, auto: true, privacy: true },
        ...JSON.parse(localStorage.getItem("roadmind-preferences") || "{}"),
      };
    } catch {
      return { animate: true, sound: false, auto: true, privacy: true };
    }
  });
  const [zoom, setZoom] = useState(initialZoom);
  const [fontFamily, setFontFamily] = useState(
    () => localStorage.getItem("roadmind-font-family") || "system",
  );
  const applyZoom = (value: number) => {
    setZoom(value);
    window.roadmind?.setZoomFactor(value / 100);
  };
  const changeFont = (id: string) => {
    setFontFamily(id);
    applyFontFamily(id);
  };
  const saveSettings = () => {
    localStorage.setItem("roadmind-preferences", JSON.stringify(opts));
    localStorage.setItem("roadmind-font-scale", String(zoom));
    localStorage.setItem("roadmind-font-family", fontFamily);
    window.roadmind?.setZoomFactor(zoom / 100);
    applyFontFamily(fontFamily);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };
  const sync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 1400);
  };
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>系统设置</h1>
          <p>配置平台体验、通知、知识同步与安全策略。</p>
        </div>
        {saved && (
          <Tag tone="green">
            <I.Check size={13} /> 设置已保存
          </Tag>
        )}
      </div>
      <div className="settingslayout">
        <Card className="settingnav">
          {["通用设置", "通知偏好", "知识同步", "数据与隐私", "关于平台"].map(
            (x) => (
              <button
                className={tab === x ? "active" : ""}
                onClick={() => setTab(x)}
                key={x}
              >
                {x}
              </button>
            ),
          )}
        </Card>
        <Card className="settingpanel">
          <h2>{tab}</h2>
          <p>以下设置保存在本机，并在下次启动时自动恢复。</p>
          {tab === "通用设置" && (
            <>
              <div className="fontsetting">
                <div className="fontsettinghead">
                  <div>
                    <b>字体与界面大小</b>
                    <span>可自由切换字体并调整字号，当前为 {zoom}%</span>
                  </div>
                  <strong>{zoom}%</strong>
                </div>
                <label className="fontfamilyselect">
                  <span>界面字体</span>
                  <select
                    value={fontFamily}
                    onChange={(e) => changeFont(e.target.value)}
                  >
                    {fontFamilies.map((x) => (
                      <option value={x.id} key={x.id}>
                        {x.label}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="fontpreview">
                  <small>
                    {fontFamilies.find((x) => x.id === fontFamily)?.label} ·
                    预览文字
                  </small>
                  <b>智能驾驶测试知识平台</b>
                  <p>清晰舒适的字体与字号能改善大屏汇报和笔记本使用体验。</p>
                </div>
                <input
                  className="fontrange"
                  type="range"
                  min="90"
                  max="150"
                  step="5"
                  value={zoom}
                  onChange={(e) => applyZoom(Number(e.target.value))}
                />
                <div className="fontpresets">
                  {[
                    [90, "紧凑"],
                    [100, "标准"],
                    [125, "较大"],
                    [150, "特大"],
                  ].map(([value, label]) => (
                    <button
                      className={zoom === value ? "active" : ""}
                      onClick={() => applyZoom(value as number)}
                      key={value}
                    >
                      {label}
                      <small>{value}%</small>
                    </button>
                  ))}
                </div>
              </div>
              <SettingRow
                title="界面动画"
                desc="启用卡片悬浮、数字和页面过渡效果"
                checked={opts.animate}
                change={() => setOpts({ ...opts, animate: !opts.animate })}
              />
              <SettingRow
                title="操作提示音"
                desc="完成课程或保存设置时播放轻提示音"
                checked={opts.sound}
                change={() => setOpts({ ...opts, sound: !opts.sound })}
              />
            </>
          )}
          {tab === "通知偏好" && (
            <>
              <SettingRow
                title="知识更新提醒"
                desc="重要制度发布或版本更新时提醒"
                checked={opts.auto}
                change={() => setOpts({ ...opts, auto: !opts.auto })}
              />
              <SettingRow
                title="培训到期提醒"
                desc="必修课程截止前 7 天提醒"
                checked={opts.privacy}
                change={() => setOpts({ ...opts, privacy: !opts.privacy })}
              />
            </>
          )}
          {tab === "知识同步" && (
            <div className="syncbox">
              <I.Database className={syncing ? "spin" : ""} />
              <h3>{syncing ? "正在同步知识索引…" : "最近同步：今天 09:42"}</h3>
              <p>12,846 份文档 · 38 个知识空间 · 状态正常</p>
              <Button kind="soft" onClick={sync} disabled={syncing}>
                {syncing ? "同步中…" : "立即同步"}
              </Button>
            </div>
          )}
          {tab === "数据与隐私" && (
            <>
              <SettingRow
                title="本地会话记录"
                desc="仅在本机保存最近问答会话"
                checked={opts.privacy}
                change={() => setOpts({ ...opts, privacy: !opts.privacy })}
              />
              <div className="notice">
                <I.ShieldCheck />
                平台采用 Electron
                上下文隔离，模型请求由主进程安全转发。离线演示不上传任何数据。
              </div>
            </>
          )}
          {tab === "关于平台" && (
            <div className="about">
              <div className="logoIcon">
                <I.ScanLine />
              </div>
              <h2>RoadMind 企业 AI 平台</h2>
              <p>版本 1.0.5 · Windows x64</p>
              <small>面向智能驾驶测试组织的知识与人才发展中枢</small>
            </div>
          )}
          <div className="savebar">
            <Button onClick={saveSettings}>
              <I.Save size={16} /> 保存设置
            </Button>
            <Button
              kind="soft"
              onClick={() => {
                applyZoom(150);
                changeFont("system");
              }}
            >
              恢复默认显示
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
function SettingRow({
  title,
  desc,
  checked,
  change,
}: {
  title: string;
  desc: string;
  checked: boolean;
  change: () => void;
}) {
  return (
    <div className="settingrow">
      <div>
        <b>{title}</b>
        <span>{desc}</span>
      </div>
      <button className={"toggle " + (checked ? "on" : "")} onClick={change}>
        <i />
      </button>
    </div>
  );
}
function App() {
  const [demo, setDemo] = useState(
    () => localStorage.getItem("roadmind-demo-mode") !== "false",
  );
  useEffect(() => {
    window.roadmind?.setZoomFactor(initialZoom() / 100);
    applyFontFamily(localStorage.getItem("roadmind-font-family") || "system");
  }, []);
  useEffect(() => {
    const enable = () => setDemo(true);
    window.addEventListener("roadmind-enable-demo", enable);
    return () => window.removeEventListener("roadmind-enable-demo", enable);
  }, []);
  const toggle = () =>
    setDemo((x) => {
      const next = !x;
      localStorage.setItem("roadmind-demo-mode", String(next));
      return next;
    });
  return (
    <BusinessProvider>
      <TourProvider>
        <FeedbackProvider>
          <ModeContext.Provider value={{ demo, toggle }}>
            <Shell>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/workspace" element={<ChatPage />} />
                <Route path="/hr" element={<ChatPage />} />
                <Route path="/onboarding" element={<ChatPage />} />
                <Route path="/testing" element={<ChatPage />} />
                <Route
                  path="/test-plan-generator"
                  element={<TestPlanGenerator />}
                />
                <Route
                  path="/automations"
                  element={<AutomationCenter demo={demo} />}
                />
                <Route path="/document-ai" element={<DocumentAI />} />
                <Route path="/knowledge" element={<Knowledge />} />
                <Route
                  path="/knowledge-graph"
                  element={<KnowledgeGraphV105 />}
                />
                <Route path="/projects" element={<ProjectSpaces />} />
                <Route path="/training" element={<Training />} />
                <Route path="/progress" element={<Progress />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/demo-schemes" element={<DemoSchemes />} />
                <Route path="/quality-feedback" element={<QualityFeedback />} />
                <Route path="/models" element={<Models />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/accounts" element={<Accounts />} />
                <Route path="/data-calibration" element={<DataCalibration />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </Shell>
          </ModeContext.Provider>
        </FeedbackProvider>
      </TourProvider>
    </BusinessProvider>
  );
}
export default App;
