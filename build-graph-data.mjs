import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const postsPath = path.join(rootDir, "data", "posts.json");
const outputPath = path.join(__dirname, "graph-data.js");

const source = JSON.parse(fs.readFileSync(postsPath, "utf8"));
const tweets = source.tweets || [];

const groups = [
  { id: "materials", label: "原料 / 衬底 / 外延", y: 92, side: "upstream", color: "#c79016" },
  { id: "equipment", label: "设备 / 测试 / 工艺", y: 196, side: "upstream", color: "#5c7180" },
  { id: "foundry", label: "制造 / 晶圆 / 封装", y: 308, side: "midstream", color: "#3264c9" },
  { id: "laser", label: "激光 / 光引擎 / 光模块", y: 422, side: "midstream", color: "#cf2343" },
  { id: "asic", label: "ASIC / CPO / 交换", y: 548, side: "downstream", color: "#101820" },
  { id: "network", label: "互连 / 网络 / 服务器", y: 676, side: "downstream", color: "#14828a" },
  { id: "power", label: "散热 / 电力 / 能源", y: 790, side: "infrastructure", color: "#6e4e8f" },
  { id: "demand", label: "云 / Neocloud / 资本", y: 906, side: "demand", color: "#2c7ed6" }
];

const nodes = [
  ["red-phosphorus", "红磷 / NCI / Rasa", "materials", "input", 98, ["red phosphorous", "NCI", "Rasa"]],
  ["axti", "AXTI / AXT", "materials", "ticker", 198, ["AXTI", "InP substrate"]],
  ["iqe", "IQE", "materials", "ticker", 292, ["IQE", "epiwafer"]],
  ["landmark", "LandMark 3081", "materials", "company", 386, ["Landmark", "3081"]],
  ["vpec", "VPEC", "materials", "company", 480, ["VPEC"]],
  ["soi", "SOI / Soitec", "materials", "ticker", 574, ["SOI", "Soitec"]],
  ["sumitomo", "Sumitomo / Furukawa", "materials", "company", 674, ["Sumitomo", "Furukawa"]],
  ["wolf", "WOLF / SiC-GaN", "materials", "ticker", 778, ["WOLF", "SiC", "GaN"]],
  ["wf6", "WF6 / Foosung", "materials", "input", 884, ["WF6", "Foosung", "093370"]],

  ["lpk", "LPK / LPKF", "equipment", "ticker", 98, ["LPK", "LPKF", "LIDE"]],
  ["aehr", "AEHR", "equipment", "ticker", 204, ["AEHR", "wafer level burn in"]],
  ["veeco", "Veeco", "equipment", "company", 306, ["Veeco"]],
  ["aixtron", "Aixtron", "equipment", "company", 410, ["Aixtron", "AIXA"]],
  ["towa", "Towa", "equipment", "company", 516, ["Towa"]],
  ["onto", "Onto Innovation", "equipment", "company", 624, ["ONTO", "Onto Innovation"]],
  ["formfactor", "FormFactor", "equipment", "company", 728, ["FORM", "FormFactor"]],
  ["camtek", "Camtek", "equipment", "ticker", 832, ["CAMT", "Camtek"]],
  ["ulvac", "ULVAC", "equipment", "company", 930, ["Ulvac", "ULVAC"]],

  ["xfab", "XFAB", "foundry", "ticker", 152, ["XFAB", "PhotonixFab"]],
  ["tsem", "TSEM / Tower", "foundry", "ticker", 304, ["TSEM", "Tower Semi", "Tower"]],
  ["gfs", "GFS", "foundry", "ticker", 456, ["GFS", "GlobalFoundries"]],
  ["winsemi", "Win Semi / 稳懋", "foundry", "company", 608, ["Win Semi", "WIN Semiconductors", "稳懋"]],
  ["shunsin", "Shunsin / 讯芯", "foundry", "company", 760, ["Shunsin", "讯芯"]],
  ["foci", "FOCI", "foundry", "company", 912, ["Foci", "FOCI"]],

  ["sive", "SIVE / Sivers", "laser", "ticker", 124, ["SIVE", "Sivers", "SIVEF"]],
  ["aaoi", "AAOI", "laser", "ticker", 250, ["AAOI"]],
  ["lite", "LITE / Lumentum", "laser", "ticker", 376, ["LITE", "Lumentum"]],
  ["cohr", "COHR / Coherent", "laser", "ticker", 502, ["COHR", "Coherent"]],
  ["macom", "MACOM / MTSI", "laser", "ticker", 626, ["MTSI", "MACOM"]],
  ["poet", "POET", "laser", "ticker", 742, ["POET"]],
  ["innolight", "Innolight / 光迅", "laser", "company", 858, ["Innolight", "光迅"]],
  ["onet", "O-Net / 昂纳", "laser", "company", 966, ["O-Net", "昂纳"]],

  ["ayar", "Ayar Labs", "asic", "company", 100, ["Ayar"]],
  ["celestial", "Celestial AI", "asic", "company", 222, ["Celestial"]],
  ["lightmatter", "Lightmatter", "asic", "company", 344, ["Lightmatter"]],
  ["lightelligence", "Lightelligence", "asic", "company", 468, ["Lightelligence"]],
  ["mrvl", "MRVL / Marvell", "asic", "ticker", 590, ["MRVL", "Marvell"]],
  ["avgo", "AVGO / Broadcom", "asic", "ticker", 710, ["AVGO", "Broadcom"]],
  ["amd", "AMD", "asic", "ticker", 830, ["AMD"]],
  ["nvda", "NVDA / Rubin", "asic", "ticker", 954, ["NVDA", "Nvidia", "Vera Rubin", "NVLink"]],

  ["jbl", "JBL / Jabil", "network", "ticker", 112, ["JBL", "Jabil"]],
  ["fabrinet", "Fabrinet", "network", "company", 238, ["Fabrinet"]],
  ["eoptolink", "Eoptolink / 新易盛", "network", "company", 364, ["Eoptolink", "新易盛"]],
  ["nextronics", "Nextronics", "network", "company", 490, ["Nextronics"]],
  ["wiwynn", "Wiwynn / 纬颖", "network", "company", 616, ["Wiwynn", "纬颖"]],
  ["wistron", "Wistron / 纬创", "network", "company", 742, ["Wistron", "纬创"]],
  ["smci", "SMCI", "network", "ticker", 858, ["SMCI"]],
  ["dell", "DELL", "network", "ticker", 966, ["DELL"]],

  ["vrt", "VRT / Vertiv", "power", "ticker", 138, ["VRT", "Vertiv"]],
  ["delta", "Delta 2308", "power", "company", 260, ["Delta Electronics", "2308"]],
  ["schneider", "Schneider / Eaton", "power", "company", 382, ["Schneider", "Eaton", "Siemens"]],
  ["xlu", "XLU / 电力篮子", "power", "ticker", 504, ["XLU", "power grid"]],
  ["wulf", "WULF", "power", "ticker", 626, ["WULF"]],
  ["cifr", "CIFR", "power", "ticker", 748, ["CIFR"]],
  ["iren", "IREN", "power", "ticker", 870, ["IREN"]],
  ["crwv", "CRWV", "power", "ticker", 966, ["CRWV"]],

  ["googl", "GOOGL / TPU", "demand", "ticker", 112, ["GOOGL", "Google TPU", "TPU"]],
  ["msft", "MSFT", "demand", "ticker", 232, ["MSFT", "Microsoft"]],
  ["amzn", "AMZN", "demand", "ticker", 352, ["AMZN", "Amazon"]],
  ["meta", "META", "demand", "ticker", 472, ["META"]],
  ["orcl", "ORCL", "demand", "ticker", 592, ["ORCL"]],
  ["nbis", "NBIS / Nebius", "demand", "ticker", 712, ["NBIS", "Nebius"]],
  ["anthropic", "Anthropic / xAI", "demand", "company", 838, ["Anthropic", "xAI", "OpenAI"]],
  ["capital", "资本市场 / LTAs", "demand", "theme", 966, ["LTA", "purchase agreement", "multi-year agreement", "ATM"]]
].map(([id, label, group, type, x, aliases]) => ({ id, label, group, type, x, aliases }));

const nodeById = new Map(nodes.map((node) => [node.id, node]));
const keywordToNode = new Map();
for (const node of nodes) {
  for (const alias of node.aliases) {
    keywordToNode.set(alias.toLowerCase(), node.id);
  }
}

const relationSeeds = [
  ["red-phosphorus", "axti", "S", "高纯红磷/出口管制影响 InP 衬底供给", "verified", ["red phosphorous", "InP"]],
  ["axti", "iqe", "I+", "InP substrate -> epiwafer，推文多次作为上游链路讨论", "inferred", ["AXTI", "IQE", "epiwafer"]],
  ["iqe", "tsem", "SV", "IQE 与 Tower Semi 多年 InP 外延晶圆协议", "verified", ["IQE", "TSEM", "multi year InP epiwafer deal"]],
  ["macom", "iqe", "SV", "MACOM/MTSI 为保障供应投资或锁定 IQE 产能", "verified", ["MTSI", "IQE", "secure supply"]],
  ["landmark", "iqe", "S", "LandMark/VPEC 涨价被视作外延晶圆定价权读通", "inferred", ["Landmark", "VPEC", "epiwafers"]],
  ["vpec", "iqe", "S", "VPEC 外延片涨价强化 IQE/LandMark 需求读通", "inferred", ["VPEC", "price hikes", "IQE"]],
  ["soi", "xfab", "I+", "SOI 衬底与欧洲硅光价值链同框出现", "inferred", ["SOI", "XFAB", "European supply chain"]],
  ["wolf", "xfab", "I+", "SiC/GaN/功率半导体与 XFAB 电力半导体敞口同框", "inferred", ["WOLF", "XFAB", "power semi"]],
  ["wf6", "tsem", "S", "WF6 供应链冲击影响 TSM/Samsung/SK Hynix", "verified", ["WF6", "TSM", "SK Hynix"]],

  ["lpk", "gfs", "I+", "玻璃核心基板设备/验证与先进封装路线相连", "inferred", ["LPK", "glass core substrate", "process validation"]],
  ["lpk", "tsem", "I+", "LPKF 设备从验证转向量产时可能重估", "inferred", ["LPK", "equipment", "volume production"]],
  ["aehr", "xfab", "I+", "AEHR 硅光客户 wafer-level burn-in 订单作为量产验证信号", "verified", ["AEHR", "Silicon Photonics Customer", "production order"]],
  ["veeco", "iqe", "I+", "MBE/外延设备与光学外延材料链相关", "inferred", ["Veeco", "Riber", "MBE"]],
  ["aixtron", "iqe", "I+", "外延设备与 InP/光子材料产能同链", "inferred", ["Aixtron", "epiwafer", "InP"]],
  ["towa", "gfs", "I+", "先进封装/材料设备与 CPO 封装路径同框", "inferred", ["Towa", "packaging"]],
  ["formfactor", "gfs", "I+", "测试/探针卡属于硅光与先进封装测试环节", "inferred", ["FormFactor", "test"]],
  ["camtek", "gfs", "I+", "检测设备与先进封装/基板链路相关", "inferred", ["Camtek", "inspection"]],
  ["ulvac", "winsemi", "S", "真空/炉管设备被提到可影响机器人/光子供应链", "inferred", ["Ulvac", "cripple"]],

  ["xfab", "tsem", "I+", "XFAB 被描述为欧洲硅光 foundry、TSEM/GFS 替代", "verified", ["XFAB", "TSEM", "GFS", "foundry alternative"]],
  ["xfab", "gfs", "I+", "XFAB 目标构建 GFS/Tower 替代的硅光制造链", "verified", ["XFAB", "GFS", "silicon photonics foundry"]],
  ["tsem", "gfs", "I+", "Tower/GFS 被放在硅光 foundry 参照系", "inferred", ["TSEM", "GFS", "foundry"]],
  ["gfs", "sive", "SV", "Sivers 被称为 GFS pluggable/CPO/NPO 参考激光", "verified", ["SIVE", "GFS", "reference laser"]],
  ["winsemi", "sive", "I+", "Win Semi 等 foundry 处理激光量产爬坡", "inferred", ["Win Semi", "laser volume ramp"]],
  ["shunsin", "foci", "I+", "台湾 CPO 链 Shunsin/Foci/Xintec 同框", "inferred", ["Shunsin", "Foci", "CPO"]],
  ["foci", "nvda", "S", "Foci 被认为可能成为 TSM COUPE / NVDA 瓶颈", "inferred", ["Foci", "TSM COUPE", "NVDA"]],

  ["sive", "ayar", "SV", "Ayar/NVDA NVLink CPO 生态，SIVE 可能为主力/首代供应", "verified", ["SIVE", "Ayar", "primary source"]],
  ["sive", "jbl", "SV", "SIVE 被称为嵌入 Jabil 等 pluggable hyperscaler suppliers", "verified", ["SIVE", "JBL", "pluggable"]],
  ["sive", "gfs", "SV", "SIVE 作为 GFS 参考激光，多次直接提及", "verified", ["SIVE", "GFS", "reference laser"]],
  ["sive", "poet", "SV", "推文称 POET 购买 SIVE lasers", "verified", ["POET", "SIVE", "buys"]],
  ["sive", "onet", "SV", "O-Net 被提到用 SIVE 生产 ELS 进入亚洲供应链", "verified", ["O-Net", "SIVE", "ELS"]],
  ["sive", "amd", "S", "AMD 被报道寻求 CW laser，SIVE 是候选供应节点", "inferred", ["AMD", "SIVE", "CW laser"]],
  ["sive", "nvda", "SV", "SIVE 与 NVDA NVLink/CPO 生态多次同框", "verified", ["SIVE", "NVDA", "NVLink CPO"]],
  ["aaoi", "amd", "S", "AAOI 被列为 AMD CW laser 采购潜在受益者", "inferred", ["AAOI", "AMD", "CW laser"]],
  ["aaoi", "jbl", "I+", "AAOI 的 US transceiver/laser capacity 与 hyperscaler 供应链相关", "inferred", ["AAOI", "transceiver supply chain"]],
  ["lite", "nvda", "SV", "Lumentum 与 NVDA EML/CW capacity 被多次直接连接", "verified", ["LITE", "NVDA", "EML", "CW"]],
  ["cohr", "nvda", "SV", "Coherent 与 NVDA capacity lock-up/EML-CW playbook 同框", "verified", ["COHR", "NVDA", "capacity"]],
  ["macom", "celestial", "I+", "MACOM/MRVL/Celestial 被放入 CW/CPO capacity 逻辑", "inferred", ["MACOM", "Celestial"]],
  ["innolight", "googl", "I+", "Innolight/光模块厂与 hyperscaler optical 供应链同框", "inferred", ["Innolight", "Google"]],

  ["ayar", "nvda", "SV", "Ayar 属于 NVDA NVLink CPO ecosystem", "verified", ["Ayar", "NVDA", "NVLink"]],
  ["celestial", "mrvl", "I+", "MRVL Celestial 被多次作为 CPO 收入映射出现", "inferred", ["MRVL", "Celestial"]],
  ["lightmatter", "nvda", "I+", "Lightmatter 被放在 NVDA/Intel/AMD/Google 支持的 CPO 生态", "inferred", ["Lightmatter", "NVDA", "CPO"]],
  ["lightelligence", "nvda", "I+", "Lightelligence 与 CPO/NVLink 生态同框", "inferred", ["Lightelligence", "CPO"]],
  ["mrvl", "nvda", "I+", "MRVL ASIC/Celestial 光互连链路与 NVDA 生态相关", "inferred", ["MRVL", "NVDA", "ASIC"]],
  ["avgo", "googl", "SV", "Broadcom/AVGO 与 Google TPU/ASIC 需求高频同框", "inferred", ["AVGO", "GOOGL", "TPU"]],
  ["amd", "nvda", "S", "AMD 因 NVDA/大型 CSP 锁产能而寻求 CW laser 供应", "verified", ["AMD", "NVDA", "capacity constrained"]],
  ["nvda", "googl", "SV", "NVDA 与 Google 被提到率先采用 800V DC/AI DC 路线", "verified", ["NVDA", "GOOGL", "800V DC"]],

  ["jbl", "googl", "I+", "Jabil/pluggable suppliers 服务 hyperscaler 光互连需求", "inferred", ["JBL", "hyperscaler suppliers"]],
  ["fabrinet", "lite", "I+", "Fabrinet 作为光模块/制造服务环节", "inferred", ["Fabrinet", "optical"]],
  ["eoptolink", "googl", "I+", "新易盛/光模块与 hyperscaler 光互连需求同链", "inferred", ["Eoptolink", "hyperscaler"]],
  ["nextronics", "nvda", "S", "Nextronics 被称为 NVDA supply chain optical component beneficiary", "inferred", ["Nextronics", "NVDA supply chains"]],
  ["wiwynn", "nbis", "I+", "Wiwynn/服务器 ODM 与 AI cloud buildout 需求同链", "inferred", ["Wiwynn", "AI parent"]],
  ["wistron", "wiwynn", "SV", "Wistron 持有 Wiwynn，被作为 AI parent/stake 结构讨论", "verified", ["Wistron", "Wiwynn", "owns"]],
  ["smci", "amzn", "I+", "服务器集成环节连接 hyperscaler 资本开支", "inferred", ["SMCI", "server"]],
  ["dell", "orcl", "I+", "服务器供应链连接 ORCL/AI cloud 需求", "inferred", ["DELL", "ORCL"]],

  ["vrt", "nvda", "SV", "NVDA/Google 800V DC 提前，Vertiv 被列受益者", "verified", ["VRT", "NVDA", "800V DC"]],
  ["delta", "googl", "SV", "Delta 2308 被列为 Google/NVDA 800V DC 受益者", "verified", ["Delta Electronics", "GOOGL", "800V DC"]],
  ["schneider", "googl", "SV", "Schneider/Eaton/Siemens 被列 800V DC 受益者", "verified", ["Schneider", "Eaton", "Siemens", "800V DC"]],
  ["xlu", "msft", "I+", "AI data center 电力需求连接云资本开支", "inferred", ["XLU", "power grid", "MSFT"]],
  ["wulf", "anthropic", "SV", "Anthropic DC leases 可能利好 Neocloud colo sector", "verified", ["WULF", "Anthropic", "DC leases"]],
  ["cifr", "anthropic", "SV", "CIFR 被列为 Anthropic DC leases 潜在顺风", "verified", ["CIFR", "Anthropic", "DC leases"]],
  ["iren", "crwv", "C", "IREN/CRWV 被作为 Neocloud 结构性风险或对冲讨论", "verified", ["IREN", "CRWV", "dilution"]],
  ["crwv", "orcl", "I+", "CRWV/ORCL/AI cloud 同框，代表云 GPU capacity 需求侧", "inferred", ["CRWV", "ORCL", "AI cloud"]],

  ["googl", "nbis", "I+", "Google/TPU 与 NBIS/Neocloud 都属于 AI 算力需求扩张", "inferred", ["GOOGL", "NBIS", "AI"]],
  ["msft", "nbis", "SV", "NBIS 与 MSFT/ORCL 被放入 derisked Neocloud 参照", "verified", ["NBIS", "MSFT", "ORCL"]],
  ["amzn", "aaoi", "S", "Amazon/other hyperscalers 被推测可能跟进锁定激光产能", "inferred", ["Amazon", "AAOI", "laser capacity"]],
  ["meta", "lite", "S", "META 等 hyperscaler 被提到在 CW capacity 上变慢、被锁产能", "inferred", ["META", "LITE", "CW capacity"]],
  ["orcl", "nbis", "SV", "NBIS 与 ORCL/MSFT 被作为更去风险 Neocloud 参照", "verified", ["NBIS", "ORCL", "MSFT"]],
  ["anthropic", "capital", "I+", "Anthropic DC leases 和 LTAs 代表需求/融资传导到上游", "inferred", ["Anthropic", "letters of intent", "LTA"]]
].map(([source, target, kind, label, confidence, terms]) => ({
  source,
  target,
  kind,
  label,
  confidence,
  terms
}));

const evidenceTerms = [
  "supplier",
  "supply",
  "customer",
  "customers",
  "vendor",
  "partner",
  "partnership",
  "qualification",
  "qualifying",
  "qualified",
  "selected",
  "order",
  "orders",
  "purchase",
  "agreement",
  "capacity",
  "bottleneck",
  "chokepoint",
  "constraint",
  "constrained",
  "substrate",
  "epiwafer",
  "wafer",
  "laser",
  "CPO",
  "photonic",
  "optical",
  "foundry",
  "packaging",
  "800V",
  "data center",
  "DC leases",
  "ramp",
  "volume production",
  "mass production",
  "supply chain"
];

const lower = (value) => String(value || "").toLowerCase();
const compact = (value) => String(value || "").replace(/\s+/g, " ").trim();
const includesTerm = (text, term) => lower(text).includes(lower(term));

function tweetUrl(tweetId) {
  return `https://x.com/${source.account?.username || "aleabitoreddit"}/status/${tweetId}`;
}

function mentionsForTweet(text) {
  const found = new Set();
  const low = lower(text);
  for (const [keyword, nodeId] of keywordToNode) {
    if (low.includes(keyword)) found.add(nodeId);
  }
  return found;
}

function scoreTweetForTerms(tweet, terms) {
  const text = tweet.fullText || "";
  const hits = terms.filter((term) => includesTerm(text, term));
  const supplyHits = evidenceTerms.filter((term) => includesTerm(text, term));
  return hits.length * 4 + supplyHits.length + Math.log10((tweet.engagement?.likeCount || 0) + 10);
}

function evidenceForRelation(relation, limit = 3) {
  const candidates = [];
  for (const tweet of tweets) {
    const text = tweet.fullText || "";
    const mentions = mentionsForTweet(text);
    const hasSource = mentions.has(relation.source);
    const hasTarget = mentions.has(relation.target);
    const termHits = relation.terms.filter((term) => includesTerm(text, term)).length;
    if ((hasSource && hasTarget) || termHits >= Math.min(2, relation.terms.length)) {
      const score = scoreTweetForTerms(tweet, relation.terms) + (hasSource && hasTarget ? 8 : 0);
      candidates.push({ tweet, score });
    }
  }
  return candidates
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ tweet }) => ({
      id: tweet.tweetId,
      url: tweetUrl(tweet.tweetId),
      date: new Date(tweet.createdAt).toISOString().slice(0, 10),
      symbols: [...new Set((tweet.symbols || []).map((symbol) => symbol.text.toUpperCase()))].slice(0, 8),
      text: compact(tweet.fullText).slice(0, 360)
    }));
}

const nodeStats = new Map(nodes.map((node) => [node.id, {
  mentions: 0,
  tweetIds: new Set(),
  directSupplyHits: 0,
  examples: []
}]));

for (const tweet of tweets) {
  const text = tweet.fullText || "";
  const mentioned = mentionsForTweet(text);
  const supplyScore = evidenceTerms.filter((term) => includesTerm(text, term)).length;
  for (const nodeId of mentioned) {
    const stat = nodeStats.get(nodeId);
    stat.mentions += 1;
    stat.tweetIds.add(tweet.tweetId);
    stat.directSupplyHits += supplyScore > 0 ? 1 : 0;
    if (supplyScore > 1 && stat.examples.length < 2) {
      stat.examples.push({
        id: tweet.tweetId,
        url: tweetUrl(tweet.tweetId),
        date: new Date(tweet.createdAt).toISOString().slice(0, 10),
        text: compact(tweet.fullText).slice(0, 240)
      });
    }
  }
}

const pairCounts = new Map();
for (const tweet of tweets) {
  const mentioned = [...mentionsForTweet(tweet.fullText || "")];
  const supplyHit = evidenceTerms.some((term) => includesTerm(tweet.fullText || "", term));
  if (!supplyHit || mentioned.length < 2) continue;
  for (let i = 0; i < mentioned.length; i++) {
    for (let j = i + 1; j < mentioned.length; j++) {
      const key = [mentioned[i], mentioned[j]].sort().join("|");
      pairCounts.set(key, (pairCounts.get(key) || 0) + 1);
    }
  }
}

const edges = relationSeeds
  .filter((relation) => nodeById.has(relation.source) && nodeById.has(relation.target))
  .map((relation) => {
    const pairKey = [relation.source, relation.target].sort().join("|");
    const coMentions = pairCounts.get(pairKey) || 0;
    const evidence = evidenceForRelation(relation);
    const strength =
      relation.kind === "SV" ? 3 :
      relation.kind === "S" ? 2 :
      relation.kind === "C" ? 1.5 :
      1;
    return {
      ...relation,
      coMentions,
      evidenceCount: evidence.length,
      strength: Number((strength + Math.min(4, Math.log2(coMentions + 1) / 2)).toFixed(2)),
      evidence
    };
  });

const enrichedNodes = nodes.map((node) => {
  const stat = nodeStats.get(node.id);
  const linkedEdges = edges.filter((edge) => edge.source === node.id || edge.target === node.id);
  const direct = linkedEdges.filter((edge) => edge.confidence === "verified").length;
  return {
    id: node.id,
    label: node.label,
    group: node.group,
    type: node.type,
    x: node.x,
    mentions: stat.mentions,
    supplyMentions: stat.directSupplyHits,
    degree: linkedEdges.length,
    directRelations: direct,
    aliases: node.aliases,
    examples: stat.examples
  };
});

const data = {
  meta: {
    account: source.account?.username || "aleabitoreddit",
    displayName: source.account?.displayName || "Serenity",
    generatedAt: new Date().toISOString(),
    sourceGeneratedAt: source.generatedAt,
    tweetCount: tweets.length,
    uniqueTweets: source.uniqueTweets,
    oldestCreatedAt: source.oldestCreatedAt,
    newestCreatedAt: source.newestCreatedAt,
    methodology: "从 posts.json 中用 Serenity 方法论相关关键词、实体别名、共现和高信号 seed 关系抽取。关系用于研究地图展示，不构成投资建议。"
  },
  groups,
  nodes: enrichedNodes,
  edges,
  stats: {
    verifiedEdges: edges.filter((edge) => edge.confidence === "verified").length,
    inferredEdges: edges.filter((edge) => edge.confidence === "inferred").length,
    challengeEdges: edges.filter((edge) => edge.kind === "C").length,
    nodeCount: enrichedNodes.length,
    edgeCount: edges.length,
    topMentioned: [...enrichedNodes].sort((a, b) => b.mentions - a.mentions).slice(0, 10).map((node) => ({
      id: node.id,
      label: node.label,
      mentions: node.mentions
    }))
  }
};

fs.writeFileSync(outputPath, `window.SERENITY_GRAPH_DATA = ${JSON.stringify(data, null, 2)};\n`);
console.log(`Wrote ${outputPath}`);
console.log(`${data.stats.nodeCount} nodes, ${data.stats.edgeCount} edges`);
