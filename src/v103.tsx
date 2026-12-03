import { createContext, useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as I from "lucide-react";
import { documents, scenarios } from "./data";

export type BusinessProfile = {
  companyName: string;
  employeeCount: number;
  documentCount: number;
  coverage: number;
  departments: string[];
  projects: string[];
};

export const defaultBusinessProfile: BusinessProfile = {
  companyName: "企业AI知识与培训平台",
  employeeCount: 3000,
  documentCount: 12846,
  coverage: 94.6,
  departments: [
    "智能驾驶测试部",
    "研发验证中心",
    "质量与安全部",
    "项目管理部",
    "人力资源部",
  ],
  projects: ["X9 高阶智驾平台", "P7 城市领航项目", "Robotaxi 2.0"],
};

const BusinessContext = createContext({
  profile: defaultBusinessProfile,
  saveProfile: (_: BusinessProfile) => {},
  resetProfile: () => {},
});
export const useBusiness = () => useContext(BusinessContext);

export function BusinessProvider({ children }: { children: any }) {
  const [profile, setProfile] = useState<BusinessProfile>(() => {
    try {
      const saved = JSON.parse(
          localStorage.getItem("roadmind-business-profile-v103") || "{}",
        ),
        next = { ...defaultBusinessProfile, ...saved };
      if (
        !saved.companyName ||
        saved.companyName === "RoadMind 智能驾驶测试公司"
      )
        next.companyName = defaultBusinessProfile.companyName;
      localStorage.setItem(
        "roadmind-business-profile-v103",
        JSON.stringify(next),
      );
      return next;
    } catch {
      return defaultBusinessProfile;
    }
  });
  const saveProfile = (next: BusinessProfile) => {
    setProfile(next);
    localStorage.setItem(
      "roadmind-business-profile-v103",
      JSON.stringify(next),
    );
  };
  const resetProfile = () => saveProfile(defaultBusinessProfile);
  return (
    <BusinessContext.Provider value={{ profile, saveProfile, resetProfile }}>
      {children}
    </BusinessContext.Provider>
  );
}

export const tourPlans = {
  leadership: {
    name: "领导汇报方案",
    steps: [
      {
        path: "/",
        title: "01 · 领导驾驶舱",
        desc: "先介绍平台整体价值，以及知识、人才、问答和培训的核心指标。",
        tip: "建议讲解 40 秒",
      },
      {
        path: "/projects",
        title: "02 · 项目知识空间",
        desc: "展示企业知识如何按车型项目隔离沉淀，并关联场景、文档和项目经验。",
        tip: "建议讲解 45 秒",
      },
      {
        path: "/workspace",
        title: "03 · 企业 AI 工作台",
        desc: "通过推荐问题演示多轮问答、流式输出、引用来源和会话记录。",
        tip: "建议讲解 60 秒",
      },
      {
        path: "/document-ai",
        title: "04 · AI 文档中心",
        desc: "选择道路测试规范，依次演示摘要、版本对比和行动项提取。",
        tip: "建议讲解 50 秒",
      },
      {
        path: "/training",
        title: "05 · 培训中心",
        desc: "展示岗位课程、学习进度、课程播放和知识测验闭环。",
        tip: "建议讲解 40 秒",
      },
      {
        path: "/analytics",
        title: "06 · 平台价值总结",
        desc: "最后用使用趋势、组织覆盖和节约工时总结平台建设价值。",
        tip: "建议讲解 40 秒",
      },
    ],
  },
  technical: {
    name: "技术评审方案",
    steps: [
      {
        path: "/projects",
        title: "01 · 项目资产总览",
        desc: "从车型项目查看文档、测试场景、团队经验与知识健康度。",
        tip: "建议讲解 45 秒",
      },
      {
        path: "/knowledge-graph",
        title: "02 · 知识关系图谱",
        desc: "沿传感器、场景、规范和缺陷节点追踪知识关系。",
        tip: "建议讲解 60 秒",
      },
      {
        path: "/testing",
        title: "03 · 测试知识问答",
        desc: "演示雨夜 AEB、雷达标定和高风险场景问答。",
        tip: "建议讲解 60 秒",
      },
      {
        path: "/test-plan-generator",
        title: "04 · 智能测试方案生成",
        desc: "输入功能、环境和传感器，生成场景矩阵、用例与安全门禁。",
        tip: "建议讲解 70 秒",
      },
      {
        path: "/document-ai",
        title: "05 · 规范智能解析",
        desc: "提取规范摘要、版本差异、行动项及质量建议。",
        tip: "建议讲解 50 秒",
      },
    ],
  },
  onboarding: {
    name: "新人培训方案",
    steps: [
      {
        path: "/onboarding",
        title: "01 · 新人专属助手",
        desc: "生成测试工程师 30 天学习路线并回答入职问题。",
        tip: "建议讲解 60 秒",
      },
      {
        path: "/training",
        title: "02 · 岗位课程学习",
        desc: "选择传感器或道路安全课程，体验课程和测验。",
        tip: "建议讲解 50 秒",
      },
      {
        path: "/progress",
        title: "03 · 成长进度",
        desc: "查看能力雷达、学分、连续学习和课程完成情况。",
        tip: "建议讲解 40 秒",
      },
    ],
  },
  governance: {
    name: "知识治理方案",
    steps: [
      {
        path: "/knowledge",
        title: "01 · 企业知识库",
        desc: "通过分类与关键词定位制度、规范和项目经验。",
        tip: "建议讲解 45 秒",
      },
      {
        path: "/knowledge-graph",
        title: "02 · 知识图谱",
        desc: "发现文档、项目、场景和缺陷之间的关联与缺口。",
        tip: "建议讲解 60 秒",
      },
      {
        path: "/quality-feedback",
        title: "03 · 回答质量反馈",
        desc: "查看点赞、点踩、问题分类和待改进回答。",
        tip: "建议讲解 50 秒",
      },
      {
        path: "/document-ai",
        title: "04 · 文档知识治理",
        desc: "将反馈转化为版本确认、内容补充与文档复审闭环。",
        tip: "建议讲解 50 秒",
      },
    ],
  },
} as const;

type TourPlanId = keyof typeof tourPlans;
const TourContext = createContext({
  active: false,
  index: 0,
  planId: "leadership" as TourPlanId,
  start: (_id?: TourPlanId) => {},
  next: () => {},
  prev: () => {},
  stop: () => {},
});
export const useTour = () => useContext(TourContext);

export function TourProvider({ children }: { children: any }) {
  const navigate = useNavigate(),
    [active, setActive] = useState(false),
    [index, setIndex] = useState(0),
    [planId, setPlanId] = useState<TourPlanId>("leadership");
  const steps = tourPlans[planId].steps;
  const open = (i: number, list = steps) => {
    setIndex(i);
    navigate(list[i].path);
  };
  const start = (id: TourPlanId = "leadership") => {
    localStorage.setItem("roadmind-demo-mode", "true");
    window.dispatchEvent(new Event("roadmind-enable-demo"));
    const list = tourPlans[id].steps;
    setPlanId(id);
    setActive(true);
    open(0, list);
  };
  const stop = () => setActive(false);
  const next = () => {
    if (index >= steps.length - 1) {
      stop();
      return;
    }
    open(index + 1);
  };
  const prev = () => {
    if (index > 0) open(index - 1);
  };
  const step = steps[index] || steps[0];
  return (
    <TourContext.Provider
      value={{ active, index, planId, start, next, prev, stop }}
    >
      {children}
      {active && (
        <div className="tourpanel">
          <div className="tourtop">
            <span>
              <I.Presentation /> {tourPlans[planId].name}
            </span>
            <button onClick={stop}>
              <I.X />
            </button>
          </div>
          <div
            className="tourprogress"
            style={{ gridTemplateColumns: `repeat(${steps.length},1fr)` }}
          >
            {steps.map((_, i) => (
              <i className={i <= index ? "active" : ""} key={i} />
            ))}
          </div>
          <small>
            第 {index + 1} / {steps.length} 步
          </small>
          <h3>{step.title}</h3>
          <p>{step.desc}</p>
          <em>
            <I.Clock3 /> {step.tip}
          </em>
          <div>
            <button disabled={index === 0} onClick={prev}>
              <I.ArrowLeft /> 上一步
            </button>
            <button className="primary" onClick={next}>
              {index === steps.length - 1 ? "结束导览" : "下一步"}{" "}
              <I.ArrowRight />
            </button>
          </div>
        </div>
      )}
    </TourContext.Provider>
  );
}

const projectColors = ["#1677ff", "#7357e8", "#07a6b8", "#ef8a25", "#13a05a"];
export function ProjectSpaces({
  demo = localStorage.getItem("roadmind-demo-mode") !== "false",
}: {
  demo?: boolean;
}) {
  const { profile } = useBusiness(),
    [selected, setSelected] = useState(0),
    [query, setQuery] = useState("");
  const projectData = useMemo(
    () =>
      profile.projects.map((name, i) => ({
        name,
        code: `PRJ-${String(i + 1).padStart(3, "0")}`,
        status: demo ? (i === 2 ? "验证准备" : "测试进行中") : "本地项目",
        health: demo ? 94 - i * 3 : 0,
        docs: demo
          ? Math.max(
              286,
              Math.round(profile.documentCount * (0.24 - i * 0.035)),
            )
          : 0,
        members: demo
          ? Math.max(86, Math.round(profile.employeeCount * (0.16 - i * 0.018)))
          : 0,
        scenes: demo ? 128 - i * 17 : 0,
        questions: demo ? 3680 - i * 490 : 0,
        color: projectColors[i % projectColors.length],
      })),
    [profile, demo],
  );
  const current = projectData[selected] || projectData[0];
  const visibleDocs = (demo ? documents : [])
    .filter(
      (d) =>
        !query ||
        d.title.includes(query) ||
        d.tags.some((t) => t.includes(query)),
    )
    .slice(0, 4);
  if (!demo)
    return (
      <>
        <div className="pageintro">
          <div>
            <h1>项目知识空间</h1>
            <p>普通模式仅展示本机配置和后续产生的项目记录。</p>
          </div>
        </div>
        <div className="localprojects">
          {projectData.map((p) => (
            <div className="card" key={p.code}>
              <i style={{ background: p.color }}>
                <I.FolderKanban />
              </i>
              <div>
                <small>{p.code} · 本地项目</small>
                <h2>{p.name}</h2>
                <p>当前尚未同步项目文档、成员、场景或问答记录。</p>
              </div>
              <span>
                <b>0</b> 知识资产
              </span>
            </div>
          ))}
        </div>
        <div className="card localhint">
          <I.DatabaseZap />
          <div>
            <b>当前显示本机项目口径</b>
            <p>
              可在“数据口径配置”中修改项目名称；开启演示模式后可查看完整项目资产样例。
            </p>
          </div>
        </div>
      </>
    );
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>项目知识空间</h1>
          <p>按车型与项目隔离沉淀文档、测试场景、缺陷案例和复盘经验。</p>
        </div>
        <button
          className="btn"
          onClick={() =>
            alert(
              "请在“数据口径配置”中新增项目名称，保存后将自动建立本地项目空间。",
            )
          }
        >
          <I.Plus size={16} /> 新建项目空间
        </button>
      </div>
      <div className="projectlayout">
        <div className="projectlist">
          {projectData.map((p, i) => (
            <button
              className={selected === i ? "active" : ""}
              onClick={() => setSelected(i)}
              key={p.code}
            >
              <i style={{ background: p.color }}>
                <I.CarFront />
              </i>
              <span>
                <b>{p.name}</b>
                <small>
                  {p.code} · {p.status}
                </small>
              </span>
              <I.ChevronRight />
            </button>
          ))}
        </div>
        <div className="projectmain">
          <div
            className="projecthero"
            style={{
              background: `linear-gradient(120deg,#071d45,${current.color})`,
            }}
          >
            <div>
              <span>
                {current.code} · {current.status}
              </span>
              <h2>{current.name}</h2>
              <p>
                项目知识、测试资产与团队经验统一沉淀，支持成员快速检索和 AI
                问答。
              </p>
            </div>
            <div className="health">
              <b>{current.health}</b>
              <small>知识健康度</small>
            </div>
          </div>
          <div className="projectmetrics">
            {[
              ["知识文档", current.docs, I.Files],
              ["项目成员", current.members, I.Users],
              ["测试场景", current.scenes, I.Route],
              ["累计问答", current.questions, I.MessageSquare],
            ].map(([label, value, Icon]: any) => (
              <div>
                <Icon />
                <span>{label}</span>
                <b>{value.toLocaleString()}</b>
              </div>
            ))}
          </div>
          <div className="projectgrid">
            <div className="card projectdocs">
              <div className="cardhead">
                <h3>项目知识资产</h3>
                <div className="projectsearch">
                  <I.Search />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="搜索项目文档…"
                  />
                </div>
              </div>
              {visibleDocs.map((d) => (
                <div key={d.id}>
                  <i>
                    <I.FileText />
                  </i>
                  <span>
                    <b>{d.title}</b>
                    <small>
                      {d.type} · {d.dept} · {d.date}
                    </small>
                  </span>
                  <button
                    onClick={() => alert(`已打开“${d.title}”的项目知识详情。`)}
                  >
                    查看
                  </button>
                </div>
              ))}
            </div>
            <div className="card projectscenes">
              <div className="cardhead">
                <h3>重点测试场景</h3>
                <span>本周</span>
              </div>
              {scenarios.slice(0, 4).map((s: any, i) => (
                <div key={i}>
                  <i style={{ background: current.color }} />
                  <span>
                    <b>{typeof s === "string" ? s : s.title || s.name}</b>
                    <small>
                      {
                        [
                          "高风险 · 待复核",
                          "执行中 · 数据采集",
                          "已完成 · 待复盘",
                          "准备中 · 用例评审",
                        ][i]
                      }
                    </small>
                  </span>
                  <em>{[86, 72, 100, 45][i]}%</em>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function DataCalibration() {
  const { profile, saveProfile, resetProfile } = useBusiness(),
    [draft, setDraft] = useState<BusinessProfile>({
      ...profile,
      departments: [...profile.departments],
      projects: [...profile.projects],
    }),
    [saved, setSaved] = useState(false);
  const updateList = (
    key: "departments" | "projects",
    i: number,
    value: string,
  ) =>
    setDraft({
      ...draft,
      [key]: draft[key].map((x, n) => (n === i ? value : x)),
    });
  const save = () => {
    saveProfile({
      ...draft,
      employeeCount: Math.max(1, Number(draft.employeeCount)),
      documentCount: Math.max(0, Number(draft.documentCount)),
      coverage: Math.min(100, Math.max(0, Number(draft.coverage))),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };
  const reset = () => {
    resetProfile();
    setDraft({
      ...defaultBusinessProfile,
      departments: [...defaultBusinessProfile.departments],
      projects: [...defaultBusinessProfile.projects],
    });
  };
  return (
    <>
      <div className="pageintro">
        <div>
          <h1>数据口径配置</h1>
          <p>统一配置领导汇报使用的企业规模、知识口径、部门和项目名称。</p>
        </div>
        {saved && (
          <span className="tag green">
            <I.Check size={13} /> 已应用到演示数据
          </span>
        )}
      </div>
      <div className="calibrationlayout">
        <div className="card calibrationform">
          <div className="calibrationsection">
            <h3>
              <I.Building2 /> 企业基础口径
            </h3>
            <div className="calibrationfields">
              <label>
                企业名称
                <input
                  value={draft.companyName}
                  onChange={(e) =>
                    setDraft({ ...draft, companyName: e.target.value })
                  }
                />
              </label>
              <label>
                员工规模
                <input
                  type="number"
                  value={draft.employeeCount}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      employeeCount: Number(e.target.value),
                    })
                  }
                />
              </label>
              <label>
                知识文档量
                <input
                  type="number"
                  value={draft.documentCount}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      documentCount: Number(e.target.value),
                    })
                  }
                />
              </label>
              <label>
                知识覆盖率（%）
                <input
                  type="number"
                  min="0"
                  max="100"
                  step=".1"
                  value={draft.coverage}
                  onChange={(e) =>
                    setDraft({ ...draft, coverage: Number(e.target.value) })
                  }
                />
              </label>
            </div>
          </div>
          <div className="calibrationsection">
            <h3>
              <I.Network /> 部门口径
            </h3>
            <p>部门名称会联动驾驶舱“部门使用排行”。</p>
            <div className="listinputs">
              {draft.departments.map((x, i) => (
                <label key={i}>
                  <span>{i + 1}</span>
                  <input
                    value={x}
                    onChange={(e) =>
                      updateList("departments", i, e.target.value)
                    }
                  />
                </label>
              ))}
            </div>
          </div>
          <div className="calibrationsection">
            <h3>
              <I.FolderKanban /> 项目口径
            </h3>
            <p>项目名称会联动“项目知识空间”。</p>
            <div className="listinputs">
              {draft.projects.map((x, i) => (
                <label key={i}>
                  <span>{i + 1}</span>
                  <input
                    value={x}
                    onChange={(e) => updateList("projects", i, e.target.value)}
                  />
                </label>
              ))}
            </div>
          </div>
          <div className="calibrationactions">
            <button className="btn" onClick={save}>
              <I.Save /> 保存并应用
            </button>
            <button className="btn soft" onClick={reset}>
              <I.RotateCcw /> 恢复默认口径
            </button>
          </div>
        </div>
        <div className="calibrationpreview">
          <div className="card">
            <small>汇报口径预览</small>
            <h2>{draft.companyName}</h2>
            <p>面向智能驾驶测试组织的企业 AI 知识与培训平台</p>
            <div>
              <span>
                <b>{Number(draft.employeeCount).toLocaleString()}</b>员工规模
              </span>
              <span>
                <b>{Number(draft.documentCount).toLocaleString()}</b>知识文档
              </span>
              <span>
                <b>{draft.coverage}%</b>知识覆盖
              </span>
              <span>
                <b>{draft.projects.length}</b>项目空间
              </span>
            </div>
          </div>
          <div className="card calibrationtips">
            <h3>
              <I.Info /> 联动说明
            </h3>
            <p>
              保存后将立即更新驾驶舱企业规模、知识文档量、知识覆盖率和部门排行。
            </p>
            <p>项目名称同步用于项目知识空间，不会修改 1.00–1.02 的封板版本。</p>
            <p>所有配置仅保存在本机，断网环境仍然有效。</p>
          </div>
        </div>
      </div>
    </>
  );
}
