# MR.牛 · 工作台 v2

> 一个可安装到桌面的 PWA 入口页。纯静态、零外部请求、离线可开。

**线上地址**：<https://paoshanniu.github.io/niu-hub/>  
**驾驶舱公开快照**：<https://paoshanniu.github.io/niu-hub/console/>（不含自选）

---

## 这一版有什么

| 入口 | 说明 |
|---|---|
| 今日驾驶舱快照 | 顶部直接读 `console/data/overview.json`：温度、涨跌家数、四层全过数、上证指数、成交额。点一下跳驾驶舱 |
| 6 个分区 · 33 个入口 | 01 今天 / 02 公网直达 / 03 只在家里能用 / 04 研究项目 / 05 健康档案 / 06 记忆与工具 |
| 搜索 | 顶部搜索框（或按 `/` 聚焦），搜标题、描述、关键词；`Esc` 清空 |
| 收藏 | 每张卡片右上角 ☆，`localStorage` 记住；筛选条点「★ 收藏」只看收藏 |
| 深浅主题 | 右上角太阳/月亮，跟随选择存 `localStorage`（`mrn_hub_theme`） |
| 口令快拷 | 「常用口令」chips 一点即复制，去 DSH 对话框粘贴 |
| 安装到桌面 | 右上角「安装到桌面」：Chrome/Edge 走原生安装弹窗；Safari/Android 在弹窗里给步骤 |
| 离线 | Service Worker 缓存外壳；断网仍能打开工作台和入口列表（驾驶舱快照在 console 自己缓存） |

配色沿用驾驶舱的深蓝 + 金色高光，支持浅色；手机端做底部单列布局，无横向溢出。

## 文件

```
index.html              单文件应用（约 900 行：CSS + 数据 + 逻辑）
manifest.webmanifest    名称、图标、独立窗口、3 个快捷方式（驾驶舱/选股/板块）
sw.js                   Service Worker：mrn-hub-v2，外壳预缓存 + 导航回退
icon.svg                矢量图标（渐变 + 四宫格 + 金色格）
icon-192.png
icon-512.png
icon-maskable-512.png   Android maskable（内容缩到 80%）
apple-touch-icon.png    180×180，给 iOS 添加到主屏幕
make_hub_icons.py       重新生成全部 PNG 图标（需要 Pillow）
README.md
```

线上仓库根目录另有 `console/`（驾驶舱静态快照，27 个文件，自带 manifest / SW），本页**不修改** `console/` 目录内容，只读它的 `data/overview.json`。

## 怎么改

所有入口都在 `index.html` 里的 `var CARDS = [ ... ]`：

```js
{id:'唯一id', sec:'today|pub|lan|proj|health|sys', tone:'green|amber|purple|gold|',
 tag:'pub|lan|loc|warn', kicker:'小字', title:'标题', kw:'搜索关键词',
 desc:'描述，可用 <strong>', meta:'底部等宽小字', href:'可选链接'}
```

- 没有 `href` 的卡片是「本机有、当前不可点」的静态卡（不会 404）。
- 深浅主题颜色都是 `:root` / `html[data-theme="light"]` 里的 CSS 变量。
- 改了 `index.html` 或 SW 缓存列表，把 `sw.js` 的 `CACHE` 名加一版（如 `mrn-hub-v3`）。

### 本地预览

```powershell
# 在 D:\DSH\work\hub 下
python -m http.server 8920 --bind 127.0.0.1
# 或直接把 D:\DSH\work\niu-hub 当站点根（下面有 console/）
```

### 发布

走 GitHub Contents / Git Data API 推 `paoshanniu/niu-hub` 的 `main`（部署脚本 `D:\DSH\work\console-v2\deploy_pages.py` 是推到 `console/` 子目录的；推根目录时用同样的 API，注意**不要覆盖 `console/`**）。推完等 Pages 构建（通常十几秒到几分钟）：

```powershell
gh api repos/paoshanniu/niu-hub/pages/builds/latest --jq '.status'
```

## 边界（照旧）

- 公开页不放具体医学数值、不写药名剂量、不写跑步成绩；这些只在 `D:\DSH\health\` 本地档案里。
- 不放 API Key / token / 密码；NAS 局域网地址（192.168.3.88:8901）是内网 IP，公网不可达，仅作入口提示。
- 股票内容仅为个人研究记录，**不构成投资建议**。
- `192.168.3.88:8901`（NAS 驾驶舱）和 `127.0.0.1:8901`（本机驾驶舱）是动态服务，不是静态数据源；出门请用 `console/` 公开快照。
- 本机 `127.0.0.1:47841` 是 RPS 桌面端；`127.0.0.1:10137` 是 DSH Web GUI。都只在本机可达。

## v1 → v2

v1：单文件 GitHub Dark 风格，6 分区 31 条，搜索/口令复制/时钟，无图标与 manifest，手机只能当网页看。  
v2：重做视觉与信息层级（sticky 顶栏、驾驶舱快照卡、主题切换、收藏、筛选、空态），可安装为独立窗口 PWA，离线可开，手机适配，新增「驾驶舱 · 公开快照」入口。
