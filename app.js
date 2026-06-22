const data = window.SERENITY_GRAPH_DATA;

const svg = document.querySelector("#graph");
const detailPanel = document.querySelector("#detailPanel");
const metricRow = document.querySelector("#metricRow");
const fitViewButton = document.querySelector("#fitView");
const mapScroll = document.querySelector("#mapScroll");
const subtitle = document.querySelector("#subtitle");

const SVG_NS = "http://www.w3.org/2000/svg";
const width = 1080;
const height = 980;
const leftPad = 70;
const rightPad = 36;
let active = null;

const groupById = new Map(data.groups.map((group) => [group.id, group]));
const nodeById = new Map(data.nodes.map((node) => [node.id, node]));
const visibleEdges = data.edges.filter((edge) => edge.kind === "S" || edge.kind === "SV");

function createSvg(tag, attrs = {}, children = []) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== undefined && value !== null) element.setAttribute(key, value);
  }
  for (const child of children) element.appendChild(child);
  return element;
}

function polarDiamond(x, y, r) {
  return `${x},${y - r} ${x + r},${y} ${x},${y + r} ${x - r},${y}`;
}

function groupY(node) {
  return groupById.get(node.group)?.y || 0;
}

function nodeX(node) {
  return leftPad + (node.x / 1000) * (width - leftPad - rightPad);
}

function nodeY(node) {
  return groupY(node) + yJitter(node.id);
}

function yJitter(id) {
  let sum = 0;
  for (let index = 0; index < id.length; index += 1) sum += id.charCodeAt(index);
  return ((sum % 5) - 2) * 4;
}

function nodeRadius(node) {
  const base = node.type === "ticker" ? 7 : 6;
  return Math.max(base, Math.min(18, base + Math.log2(node.mentions + 1) * 1.35 + node.degree * 0.18));
}

function nodeColor(node) {
  return groupById.get(node.group)?.color || "#667";
}

function edgePath(edge) {
  const source = nodeById.get(edge.source);
  const target = nodeById.get(edge.target);
  const sx = nodeX(source);
  const sy = nodeY(source);
  const tx = nodeX(target);
  const ty = nodeY(target);
  const midX = (sx + tx) / 2;
  const bend = Math.max(26, Math.min(150, Math.abs(ty - sy) * 0.28));
  const direction = sx <= tx ? 1 : -1;
  const c1x = midX - bend * direction;
  const c2x = midX + bend * direction;
  return `M ${sx} ${sy} C ${c1x} ${sy}, ${c2x} ${ty}, ${tx} ${ty}`;
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function shortNumber(value) {
  const number = Number(value || 0);
  if (number >= 1000) return `${(number / 1000).toFixed(1)}k`;
  return `${number}`;
}

function renderMetrics() {
  const newest = data.meta.newestCreatedAt?.slice(0, 10) || "";
  const oldest = data.meta.oldestCreatedAt?.slice(0, 10) || "";
  subtitle.textContent = `@${data.meta.account} 帖子归档 · ${oldest} 至 ${newest} · 产业链上下游抽取 · 研究工具，非投资建议`;
  const metrics = [
    ["节点", data.stats.nodeCount],
    ["显示边", visibleEdges.length],
    ["已验证/高信号", visibleEdges.filter((edge) => edge.kind === "SV").length, "blue"],
    ["Serenity 论点", visibleEdges.filter((edge) => edge.kind === "S").length],
    ["推文", data.meta.tweetCount]
  ];
  metricRow.innerHTML = metrics.map(([label, value, tone]) => (
    `<span class="metric ${tone || ""}"><strong>${shortNumber(value)}</strong>${label}</span>`
  )).join("");
}

function renderGraph() {
  svg.innerHTML = "";
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  const defs = createSvg("defs");
  defs.appendChild(createSvg("marker", {
    id: "arrow",
    markerWidth: "9",
    markerHeight: "9",
    refX: "7.5",
    refY: "3",
    orient: "auto",
    markerUnits: "strokeWidth"
  }, [createSvg("path", { d: "M0,0 L0,6 L8,3 z", fill: "#2d7f68", opacity: "0.66" })]));
  svg.appendChild(defs);

  svg.appendChild(createSvg("text", {
    class: "watermark",
    x: 168,
    y: 514
  })).textContent = "SUPPLY CHAIN";

  for (const group of data.groups) {
    svg.appendChild(createSvg("line", {
      class: "group-line",
      x1: 56,
      y1: group.y,
      x2: width - 26,
      y2: group.y
    }));
    const count = data.nodes.filter((node) => node.group === group.id).length;
    const label = createSvg("text", {
      class: "group-label",
      x: 66,
      y: group.y - 18
    });
    label.textContent = `${group.label} · ${count}`;
    svg.appendChild(label);
  }

  const edgesLayer = createSvg("g", { id: "edgesLayer" });
  const nodesLayer = createSvg("g", { id: "nodesLayer" });

  visibleEdges.forEach((edge, index) => {
    const path = edgePath(edge);
    const edgeElement = createSvg("path", {
      class: `edge kind-${edge.kind}`,
      d: path,
      "data-id": `edge-${index}`,
      "marker-end": edge.kind === "SV" ? "url(#arrow)" : null
    });
    const hit = createSvg("path", {
      class: "edge-hit",
      d: path
    });
    hit.addEventListener("click", () => selectEdge(edge, index));
    hit.addEventListener("mouseenter", () => hoverEdge(edge, index, true));
    hit.addEventListener("mouseleave", () => hoverEdge(edge, index, false));
    edgesLayer.appendChild(edgeElement);
    edgesLayer.appendChild(hit);
  });

  data.nodes.forEach((node) => {
    const x = nodeX(node);
    const y = nodeY(node);
    const r = nodeRadius(node);
    const group = createSvg("g", {
      class: `node ${node.type}`,
      "data-node": node.id,
      transform: `translate(${x} ${y})`
    });

    if (node.directRelations > 2) {
      group.appendChild(createSvg("circle", {
        class: "halo",
        cx: 0,
        cy: 0,
        r: r + 7,
        stroke: nodeColor(node)
      }));
    }

    if (node.type === "company") {
      group.appendChild(createSvg("rect", {
        class: "node-shape",
        x: -r,
        y: -r,
        width: r * 2,
        height: r * 2,
        fill: nodeColor(node),
        rx: 1.5
      }));
    } else if (node.type === "theme" || node.type === "input") {
      group.appendChild(createSvg("polygon", {
        class: "node-shape",
        points: polarDiamond(0, 0, r),
        fill: node.type === "input" ? "#12191d" : nodeColor(node)
      }));
    } else {
      group.appendChild(createSvg("circle", {
        class: "node-shape",
        cx: 0,
        cy: 0,
        r,
        fill: nodeColor(node)
      }));
    }

    const primary = createSvg("text", {
      class: node.type === "ticker" ? "ticker-label" : "",
      x: 0,
      y: r + 13
    });
    primary.textContent = node.label;
    group.appendChild(primary);

    const secondary = createSvg("text", {
      class: "sub-label",
      x: 0,
      y: r + 26
    });
    secondary.textContent = `${node.mentions}帖 · ${node.degree}边`;
    group.appendChild(secondary);

    const hit = createSvg("circle", {
      class: "node-hit",
      cx: 0,
      cy: 0,
      r: Math.max(18, r + 18)
    });
    hit.addEventListener("click", () => selectNode(node));
    hit.addEventListener("mouseenter", () => hoverNode(node, true));
    hit.addEventListener("mouseleave", () => hoverNode(node, false));
    group.appendChild(hit);
    nodesLayer.appendChild(group);
  });

  svg.appendChild(edgesLayer);
  svg.appendChild(nodesLayer);
  updateFocusClasses();
}

function connectedNodeIds(nodeId) {
  const ids = new Set([nodeId]);
  for (const edge of visibleEdges) {
    if (edge.source === nodeId) ids.add(edge.target);
    if (edge.target === nodeId) ids.add(edge.source);
  }
  return ids;
}

function updateFocusClasses(temporary = null) {
  const focus = temporary || active;
  const nodeElements = svg.querySelectorAll(".node");
  const edgeElements = svg.querySelectorAll(".edge");

  nodeElements.forEach((element) => {
    element.classList.remove("focused", "dimmed");
  });
  edgeElements.forEach((element) => {
    element.classList.remove("focused", "dimmed");
  });

  if (!focus) return;

  if (focus.type === "node") {
    const connected = connectedNodeIds(focus.id);
    nodeElements.forEach((element) => {
      const id = element.getAttribute("data-node");
      element.classList.toggle("focused", id === focus.id);
      element.classList.toggle("dimmed", !connected.has(id));
    });
    visibleEdges.forEach((edge, index) => {
      const element = svg.querySelector(`.edge[data-id="edge-${index}"]`);
      if (!element) return;
      const related = edge.source === focus.id || edge.target === focus.id;
      element.classList.toggle("focused", related);
      element.classList.toggle("dimmed", !related);
    });
  }

  if (focus.type === "edge") {
    const edge = focus.edge;
    nodeElements.forEach((element) => {
      const id = element.getAttribute("data-node");
      const related = id === edge.source || id === edge.target;
      element.classList.toggle("focused", related);
      element.classList.toggle("dimmed", !related);
    });
    edgeElements.forEach((element) => {
      const related = element.getAttribute("data-id") === `edge-${focus.index}`;
      element.classList.toggle("focused", related);
      element.classList.toggle("dimmed", !related);
    });
  }
}

function hoverNode(node, on) {
  if (active) return;
  updateFocusClasses(on ? { type: "node", id: node.id } : null);
}

function hoverEdge(edge, index, on) {
  if (active) return;
  updateFocusClasses(on ? { type: "edge", edge, index } : null);
}

function selectNode(node) {
  active = { type: "node", id: node.id };
  showDetailPanel();
  updateFocusClasses();
  renderNodeDetail(node);
}

function selectEdge(edge, index) {
  active = { type: "edge", edge, index };
  showDetailPanel();
  updateFocusClasses();
  renderEdgeDetail(edge);
}

function relationLabel(edge) {
  if (edge.kind === "SV") return "SV · Serenity + 已证实/高信号";
  return "S · Serenity 论点/未完全验证";
}

function renderEvidence(items) {
  if (!items || !items.length) return `<p class="detail-copy">暂无可展示的证据片段，可能是由共现或产业链补全生成。</p>`;
  return `<div class="evidence-list">${items.map((item) => `
    <article class="evidence-card">
      <a href="${item.url}" target="_blank" rel="noreferrer">Tweet ${escapeHtml(item.id)} · ${escapeHtml(item.date)}</a>
      ${item.symbols?.length ? `<div class="evidence-symbols">${item.symbols.map((symbol) => `$${escapeHtml(symbol)}`).join(" ")}</div>` : ""}
      <p>${escapeHtml(item.text)}</p>
    </article>
  `).join("")}</div>`;
}

function renderNodeDetail(node) {
  const group = groupById.get(node.group);
  const edges = visibleEdges
    .filter((edge) => edge.source === node.id || edge.target === node.id)
    .sort((a, b) => b.strength - a.strength);
  const upstream = edges.filter((edge) => edge.target === node.id);
  const downstream = edges.filter((edge) => edge.source === node.id);
  const examples = node.examples || [];
  const rows = edges.slice(0, 9).map((edge) => {
    const peer = nodeById.get(edge.source === node.id ? edge.target : edge.source);
    const direction = edge.source === node.id ? "→" : "←";
    return `<button class="relation-row" data-edge="${visibleEdges.indexOf(edge)}">${direction} ${escapeHtml(peer.label)} <span>${escapeHtml(edge.kind)} · ${edge.coMentions}共现</span></button>`;
  }).join("");

  detailPanel.innerHTML = `
    ${detailCloseButton()}
    <div class="detail-kicker">${escapeHtml(group.label)} · ${escapeHtml(node.type)}</div>
    <h2 class="detail-title">${escapeHtml(node.label)}</h2>
    <div class="detail-meta">
      <span class="pill">${node.mentions} 次提及</span>
      <span class="pill">${node.supplyMentions} 次供应链语境</span>
      <span class="pill">${upstream.length} 上游</span>
      <span class="pill">${downstream.length} 下游</span>
    </div>
    <p class="detail-copy">别名/检索词：${node.aliases.map(escapeHtml).join(" · ")}</p>
    ${rows ? `<div class="relation-list">${rows}</div>` : ""}
    ${renderEvidence(examples)}
  `;

  bindDetailClose();
  detailPanel.querySelectorAll(".relation-row").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.getAttribute("data-edge"));
      selectEdge(visibleEdges[index], index);
    });
  });
}

function renderEdgeDetail(edge) {
  const source = nodeById.get(edge.source);
  const target = nodeById.get(edge.target);
  detailPanel.innerHTML = `
    ${detailCloseButton()}
    <div class="detail-kicker">${relationLabel(edge)}</div>
    <h2 class="detail-title">${escapeHtml(source.label)} → ${escapeHtml(target.label)}</h2>
    <div class="detail-meta">
      <span class="pill">${edge.coMentions} 次供应链共现</span>
      <span class="pill">强度 ${edge.strength}</span>
      <span class="pill">${edge.confidence === "verified" ? "高信号" : "待验证"}</span>
    </div>
    <p class="detail-copy">${escapeHtml(edge.label)}</p>
    ${renderEvidence(edge.evidence)}
  `;
  bindDetailClose();
}

function renderEmptyDetail() {
  showDetailPanel();
  detailPanel.innerHTML = `
    ${detailCloseButton()}
    <div class="detail-empty">
      <strong>点选节点或连线</strong>
      <span>查看推文证据、共现次数和上下游解释。</span>
    </div>
  `;
  bindDetailClose();
}

function detailCloseButton() {
  return `<button class="detail-close" type="button" aria-label="关闭详情面板" title="关闭">×</button>`;
}

function bindDetailClose() {
  detailPanel.querySelector(".detail-close")?.addEventListener("click", () => {
    detailPanel.classList.add("hidden");
  });
}

function showDetailPanel() {
  detailPanel.classList.remove("hidden");
}

function installControls() {
  fitViewButton.addEventListener("click", () => {
    mapScroll.scrollTo({
      left: Math.max(0, (mapScroll.scrollWidth - mapScroll.clientWidth) / 2),
      top: 0,
      behavior: "smooth"
    });
  });

  svg.addEventListener("click", (event) => {
    if (event.target === svg) {
      active = null;
      updateFocusClasses();
      renderEmptyDetail();
    }
  });
}

function addRelationListStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .relation-list {
      display: grid;
      gap: 6px;
      margin-top: 12px;
    }
    .relation-row {
      width: 100%;
      border: 1px solid #dde2dd;
      background: #fff;
      color: #273036;
      display: flex;
      justify-content: space-between;
      gap: 8px;
      min-height: 32px;
      padding: 0 9px;
      cursor: pointer;
      text-align: left;
      font-size: 12px;
    }
    .relation-row span {
      color: #788287;
      white-space: nowrap;
    }
    .relation-row:hover {
      border-color: #96aca2;
      background: #fbfcfa;
    }
  `;
  document.head.appendChild(style);
}

renderMetrics();
renderGraph();
renderEmptyDetail();
installControls();
addRelationListStyles();
