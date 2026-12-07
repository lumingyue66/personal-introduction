# Lulu Design AGENT · 产品展示页

一个纯静态站点（HTML / CSS / JS，无构建步骤），用于展示 Lulu Design AGENT 的产品方案：首屏、上下文问题、项目目标、Agent 架构、RAG 设计、Skill Library、八种对话状态、跨端协同（如流）。

## 本地预览

项目根目录执行：

```bash
python3 -m http.server 4173
```

然后打开 <http://localhost:4173/index.html>。

> 必须以 HTTP 方式打开（不能直接双击 `index.html`）：页面用到了 iframe 且需要读取其内部元素的类名做联动，`file://` 协议下会被浏览器的同源策略拦截。
> 端口被占用时换成其它端口（如 4174）即可，页面内部全部使用相对路径。

## 目录结构

```
index.html                  首页（首屏 + 全部章节 + iframe 容器）
├─ 章节样式
│  ContextProblem.css      01 上下文与问题
│  ProjectObjectives.css   02 项目目标
│  AgentArchitecture.css   03 Agent 架构
│  RagDesign.css           04 RAG 设计
│  SkillShowcase.css / .js 05 Skill Library
│  IdentityShowcase.css    06 八种对话状态（外层）
│  ImBridge.css / .js      07 跨端协同（如流）
│  DesignStory.css         通用版式与动效词汇
│  ScrollMotion.js         滚动进场、视差、鼠标光斑
│  StateTabs.js            状态模块的滚动/点击切换
│
├─ 八种状态（iframe 子页面，各自独立可单独预览）
│  IdentityCard.html/.css/.js
│  知识库检索与来源核验.html
│  任务执行态.html
│  需求模糊态.html
│  成果交付态.html
│  边界拒绝态.html
│  异常失败态.html
│  长期陪伴态.html
│  StateDemo.css / StateDemo.js   状态页共用的动画引擎
│
├─ 跨端协同演示（嵌入在电脑屏幕里）
│  gen-flow.html            生成流程演示（英文文件名版）
│  生成流程演示.html        同一份内容的中文文件名版
│  CompletionLayout.css/.js 完成态：左右分栏、结果卡片、局部编辑面板
│  MonitorDemo.css          电脑屏幕内的紧凑画布适配
│
└─ assets/                  图标、角色插画、封面图、预览截图
```

## 常用修改位置

- 首屏标题、简介、按钮：`index.html` 中 `.hero-copy`
- 首屏电脑内的人物群像：`index.html` 中 `.hero-team`（`assets/Group 6–10.svg`）
- 首屏掉落胶囊：`index.html` 中 `.tag.prd / .picture / .cr` 与 `@keyframes capsule-drop`
- 生成流程的对话与完成态：`gen-flow.html`（改完请同步复制到 `生成流程演示.html`）
- 手机卡片与预览大图：`index.html` 中 `.im-*` 结构 + `ImBridge.css` + `ImBridge.js`
- Skill 卡片封面：`SkillShowcase.js` 顶部 `cover(n)` 与 `assets/skill-cover-1…6.jpg`

## 说明

- 全部为静态文件，可直接放进任意静态服务器、Git 仓库或其他 IDE（VS Code / WebStorm / Cursor 等）继续编辑。
- 动效基于 CSS animation / transition 与少量原生 JS，支持 `prefers-reduced-motion`。
- 字体使用系统中文字体（PingFang SC / Microsoft YaHei），无需额外字体文件。
