import { useMemo, useState } from "react";
import * as I from "lucide-react";

type NodeType =
  "项目" | "系统" | "能力" | "传感器" | "场景" | "规范" | "知识资产";
type RelationKind = "架构" | "依赖" | "验证" | "治理" | "培训";

type GraphNode = {
  id: string;
  label: string;
  short: string;
  type: NodeType;
  subtype: string;
  x: number;
  y: number;
  detail: string;
  insight: string;
};
type GraphEdge = {
  source: string;
  target: string;
  label: string;
  kind: RelationKind;
};

const nodes: GraphNode[] = [
  {
    id: "x9",
    label: "X9 高阶智驾验证项目",
    short: "X9",
    type: "项目",
    subtype: "量产验证项目",
    x: 460,
    y: 54,
    detail: "覆盖城市领航、高速领航与主动安全能力的联合验证项目。",
    insight:
      "项目知识已沿系统、能力、验证和沉淀四个层级建立主链，不再直接跳连末端资产。",
  },
  {
    id: "adas",
    label: "智能驾驶系统",
    short: "AD",
    type: "系统",
    subtype: "被测系统",
    x: 460,
    y: 138,
    detail: "由环境感知、融合决策、规划控制与主动安全功能共同构成。",
    insight:
      "系统节点只负责承接项目与能力域，避免直接连接传感器、规范和缺陷案例。",
  },
  {
    id: "perception",
    label: "多传感器感知融合",
    short: "PF",
    type: "能力",
    subtype: "感知能力域",
    x: 260,
    y: 240,
    detail: "融合摄像头、毫米波雷达和激光雷达输出，形成稳定目标轨迹。",
    insight:
      "三类传感器统一归属感知融合能力，相关标定案例和专项报告通过资产链沉淀。",
  },
  {
    id: "aeb",
    label: "AEB 紧急制动",
    short: "AEB",
    type: "能力",
    subtype: "主动安全功能",
    x: 660,
    y: 240,
    detail: "面向车辆、行人和两轮车目标的碰撞预警与自动紧急制动能力。",
    insight:
      "AEB 通过标准化场景完成验证，缺陷从场景节点进入闭环，避免与所有传感器重复直连。",
  },
  {
    id: "camera",
    label: "前视摄像头",
    short: "CAM",
    type: "传感器",
    subtype: "视觉感知",
    x: 78,
    y: 372,
    detail: "负责目标类别、车道线、交通标志与低照度图像特征提取。",
    insight:
      "摄像头与标定异常案例建立直接治理关系，便于从设备快速定位历史经验。",
  },
  {
    id: "radar",
    label: "毫米波雷达",
    short: "RAD",
    type: "传感器",
    subtype: "距离与速度感知",
    x: 250,
    y: 372,
    detail: "提供目标距离、相对速度和方位角，是雨雾环境下的重要冗余来源。",
    insight: "雷达数据进入雨夜专项报告，作为视觉性能衰减时的对照基线。",
  },
  {
    id: "lidar",
    label: "激光雷达",
    short: "LDR",
    type: "传感器",
    subtype: "三维点云感知",
    x: 422,
    y: 372,
    detail: "输出三维点云和障碍物轮廓，用于目标真值比对与融合校验。",
    insight:
      "激光雷达与毫米波雷达共同支撑专项报告，没有再与无关规范和课程建立弱关联。",
  },
  {
    id: "rain",
    label: "雨夜行人横穿场景",
    short: "SCN",
    type: "场景",
    subtype: "高风险验证场景",
    x: 620,
    y: 372,
    detail: "组合低照度、降雨、路面反光和横穿行人参数的 AEB 高风险场景。",
    insight:
      "该场景的上游只有被测能力和适用规范，下游只连接实际暴露的缺陷，关系最清晰。",
  },
  {
    id: "road",
    label: "道路测试安全规范 V4.2",
    short: "DOC",
    type: "规范",
    subtype: "受控制度文档",
    x: 812,
    y: 372,
    detail: "规定测试人员、车辆、道路、气象条件、场景执行和应急处置要求。",
    insight:
      "规范通过“约束场景”和“转化课程”发挥作用，不再直接连接项目和单个传感器。",
  },
  {
    id: "calibration",
    label: "摄像头标定漂移案例",
    short: "C-31",
    type: "知识资产",
    subtype: "故障案例",
    x: 112,
    y: 525,
    detail: "挡风玻璃更换后外参偏移导致车道线位置误差，已形成复核清单。",
    insight: "案例直接归属问题设备，减少与其他能力域之间缺少证据的推测性连线。",
  },
  {
    id: "report",
    label: "雨夜感知性能专项报告",
    short: "RPT",
    type: "知识资产",
    subtype: "测试报告",
    x: 338,
    y: 525,
    detail: "对三类传感器在不同照度和降雨量下的检出率、误检率进行对比。",
    insight: "报告只接收实际参与试验的传感器数据，形成可解释的证据汇聚关系。",
  },
  {
    id: "case217",
    label: "制动延迟缺陷 #A-217",
    short: "A217",
    type: "知识资产",
    subtype: "缺陷复盘",
    x: 580,
    y: 525,
    detail: "雨夜横穿场景中融合置信度波动导致制动触发延迟 180 ms。",
    insight: "缺陷由具体测试场景暴露，并将处置经验继续转化为岗位培训内容。",
  },
  {
    id: "course",
    label: "AEB 道路测试安全必修课",
    short: "TRN",
    type: "知识资产",
    subtype: "培训课程",
    x: 800,
    y: 525,
    detail: "将道路规范条款和典型缺陷复盘转化为测试工程师必修课程。",
    insight: "课程同时有制度依据和案例依据，培训内容能够反向追溯到原始证据。",
  },
];

const edges: GraphEdge[] = [
  { source: "x9", target: "adas", label: "承载", kind: "架构" },
  { source: "adas", target: "perception", label: "包含", kind: "架构" },
  { source: "adas", target: "aeb", label: "包含", kind: "架构" },
  { source: "perception", target: "camera", label: "依赖", kind: "依赖" },
  { source: "perception", target: "radar", label: "依赖", kind: "依赖" },
  { source: "perception", target: "lidar", label: "依赖", kind: "依赖" },
  { source: "aeb", target: "rain", label: "验证", kind: "验证" },
  { source: "road", target: "rain", label: "约束", kind: "验证" },
  { source: "camera", target: "calibration", label: "关联案例", kind: "治理" },
  { source: "radar", target: "report", label: "提供数据", kind: "治理" },
  { source: "lidar", target: "report", label: "提供真值", kind: "治理" },
  { source: "rain", target: "case217", label: "暴露缺陷", kind: "治理" },
  { source: "road", target: "course", label: "转化课程", kind: "培训" },
  { source: "case217", target: "course", label: "沉淀经验", kind: "培训" },
];

const nodeColors: Record<NodeType, string> = {
  项目: "#176fe5",
  系统: "#6556d9",
  能力: "#7558dc",
  传感器: "#08a2b6",
  场景: "#e58320",
  规范: "#16a06c",
  知识资产: "#e34763",
};
const relationColors: Record<RelationKind, string> = {
  架构: "#667f9d",
  依赖: "#159caf",
  验证: "#d67b23",
  治理: "#d54d69",
  培训: "#16a06c",
};
const views: Record<string, string[]> = {
  全景: nodes.map((node) => node.id),
  项目主链: ["x9", "adas", "perception", "aeb"],
  感知链路: [
    "adas",
    "perception",
    "camera",
    "radar",
    "lidar",
    "calibration",
    "report",
  ],
  测试闭环: ["adas", "aeb", "rain", "road", "case217", "course"],
  培训转化: ["road", "rain", "case217", "course"],
};

const byId = (id: string) => nodes.find((node) => node.id === id)!;
const relationFor = (id: string) =>
  edges.filter((edge) => edge.source === id || edge.target === id);

export function KnowledgeGraphV105({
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
  const [selectedId, setSelectedId] = useState("rain");
  const [view, setView] = useState("全景");
  const [query, setQuery] = useState("");
  const selected = byId(selectedId);

  const visibleIds = useMemo(() => {
    const base = new Set(views[view]);
    const keyword = query.trim().toLowerCase();
    if (!keyword) return base;
    const hits = nodes.filter((node) =>
      `${node.label}${node.type}${node.subtype}${node.detail}`
        .toLowerCase()
        .includes(keyword),
    );
    const contextual = new Set(hits.map((node) => node.id));
    edges.forEach((edge) => {
      if (contextual.has(edge.source)) contextual.add(edge.target);
      if (contextual.has(edge.target)) contextual.add(edge.source);
    });
    return new Set([...contextual].filter((id) => base.has(id)));
  }, [query, view]);
  const visibleNodes = nodes.filter((node) => visibleIds.has(node.id));
  const visibleEdges = edges.filter(
    (edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target),
  );
  const selectedRelations = relationFor(selected.id);
  const relatedIds = new Set(
    selectedRelations.flatMap((edge) => [edge.source, edge.target]),
  );

  const chooseNode = (id: string) => {
    if (!visibleIds.has(id)) {
      setView("全景");
      setQuery("");
    }
    setSelectedId(id);
  };
  const reset = () => {
    setView("全景");
    setQuery("");
    setSelectedId("rain");
  };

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
          <p>添加本地文档记录或保存测试方案后，系统才会生成本机关系节点。</p>
          <small>开启演示模式可查看经过治理的汽车测试知识关系样例</small>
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
            {localAssets.map((asset: any, index) => (
              <button
                key={asset.id || index}
                onClick={() =>
                  alert(
                    `已定位本地资产：${asset.title || asset.name || "本地知识记录"}`,
                  )
                }
              >
                <i style={{ background: index % 2 ? "#6754d8" : "#1677ff" }}>
                  {asset.title ? <I.FileText /> : <I.Route />}
                </i>
                <span>
                  <b>{asset.title || asset.name || "本地知识记录"}</b>
                  <small>
                    {asset.title ? "本地文档" : "测试方案"} · 已建立本机关联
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
    <div className="kgv105">
      <div className="pageintro">
        <div>
          <h1>企业知识图谱</h1>
          <p>
            按业务层级呈现项目、能力、验证与知识沉淀，所有关系均带明确语义和方向。
          </p>
        </div>
        <button className="btn soft" onClick={reset}>
          <I.RotateCcw /> 重置视图
        </button>
      </div>

      <div className="kg-summary">
        <span>
          <b>13</b> 个核心节点
        </span>
        <span>
          <b>14</b> 条有效关系
        </span>
        <span>
          <b>4</b> 条业务链路
        </span>
        <span className="healthy">
          <I.ShieldCheck /> 关系健康度 96%
        </span>
      </div>

      <div className="graphlayout">
        <div className="card graphmain">
          <div className="graphtoolbar">
            <div className="graphsearch">
              <I.Search />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索节点、案例或关系…"
              />
            </div>
            <div>
              {Object.keys(views).map((item) => (
                <button
                  className={view === item ? "active" : ""}
                  onClick={() => {
                    setView(item);
                    setQuery("");
                    if (!views[item].includes(selectedId))
                      setSelectedId(views[item][0]);
                  }}
                  key={item}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="kg-layer-labels" aria-hidden="true">
            <span>项目与系统</span>
            <span>能力域</span>
            <span>验证对象</span>
            <span>知识沉淀</span>
          </div>
          {visibleNodes.length ? (
            <svg className="graphcanvas" viewBox="0 0 920 590">
              <defs>
                {Object.entries(relationColors).map(([kind, color]) => (
                  <marker
                    id={`arrow-${kind}`}
                    key={kind}
                    markerWidth="8"
                    markerHeight="8"
                    refX="7"
                    refY="4"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <path d="M0,0 L8,4 L0,8 Z" fill={color} />
                  </marker>
                ))}
              </defs>
              {visibleEdges.map((edge) => {
                const source = byId(edge.source);
                const target = byId(edge.target);
                const dx = target.x - source.x;
                const dy = target.y - source.y;
                const length = Math.max(1, Math.hypot(dx, dy));
                const startX = source.x + (dx / length) * 35;
                const startY = source.y + (dy / length) * 35;
                const endX = target.x - (dx / length) * 40;
                const endY = target.y - (dy / length) * 40;
                const active =
                  edge.source === selected.id || edge.target === selected.id;
                return (
                  <g
                    className={`graphedge ${active ? "active" : "muted"}`}
                    key={`${edge.source}-${edge.target}`}
                  >
                    <path
                      d={`M${startX},${startY} L${endX},${endY}`}
                      stroke={relationColors[edge.kind]}
                      markerEnd={`url(#arrow-${edge.kind})`}
                    />
                    <text
                      className="graphedgelabel"
                      x={(source.x + target.x) / 2}
                      y={(source.y + target.y) / 2 - 8}
                    >
                      {edge.label}
                    </text>
                    {active && (
                      <circle className="flowdot" r="3">
                        <animateMotion
                          dur="2.2s"
                          repeatCount="indefinite"
                          path={`M${startX},${startY} L${endX},${endY}`}
                        />
                      </circle>
                    )}
                  </g>
                );
              })}
              {visibleNodes.map((node) => {
                const isSelected = selected.id === node.id;
                const isRelated = relatedIds.has(node.id);
                return (
                  <g
                    className={`graphnode ${isSelected ? "selected" : ""} ${!isSelected && !isRelated ? "muted" : "related"}`}
                    transform={`translate(${node.x},${node.y})`}
                    onClick={() => chooseNode(node.id)}
                    key={node.id}
                    role="button"
                    aria-label={`${node.type}：${node.label}`}
                  >
                    <circle
                      r={isSelected ? 35 : 30}
                      fill={nodeColors[node.type]}
                    />
                    <circle className="nodehalo" r={isSelected ? 45 : 38} />
                    <text y="4">{node.short}</text>
                    <text className="nodelabel" y="54">
                      {node.label}
                    </text>
                    <text className="nodesub" y="68">
                      {node.subtype}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <div className="kg-no-result">
              <I.SearchX />
              <b>当前链路中未找到相关节点</b>
              <button onClick={() => setQuery("")}>清除搜索条件</button>
            </div>
          )}

          <div className="graphlegend">
            {Object.entries(relationColors).map(([kind, color]) => (
              <span key={kind}>
                <i style={{ background: color }} />
                {kind}关系
              </span>
            ))}
          </div>
        </div>

        <aside className="graphside">
          <div className="card graphdetail">
            <span style={{ color: nodeColors[selected.type] }}>
              {selected.type} · {selected.subtype}
            </span>
            <h2>{selected.label}</h2>
            <p>{selected.detail}</p>
            <div className="kg-relations">
              <b>直接关系 · {selectedRelations.length}</b>
              {selectedRelations.map((edge) => {
                const outgoing = edge.source === selected.id;
                const target = byId(outgoing ? edge.target : edge.source);
                return (
                  <button
                    onClick={() => chooseNode(target.id)}
                    key={`${edge.source}-${edge.target}`}
                  >
                    <i style={{ background: relationColors[edge.kind] }} />
                    <span>
                      <small>
                        {outgoing ? "下游" : "上游"} · {edge.label}
                      </small>
                      <b>{target.label}</b>
                    </span>
                    <I.ChevronRight />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="card graphinsight">
            <h3>
              <I.Sparkles /> 关系解释
            </h3>
            <p>{selected.insight}</p>
            <span>
              <I.BadgeCheck /> 所有可见关系均有来源依据
            </span>
            <button
              onClick={() => {
                localStorage.setItem(
                  "roadmind-graph-task-v105",
                  new Date().toISOString(),
                );
                alert(`已创建“${selected.label}”关系复核任务，并保存到本机。`);
              }}
            >
              创建关系复核任务
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
