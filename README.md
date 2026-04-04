# 🚀 11408 · 破浪上岸 (考研数据大屏)

这是一个专为计算机考研（11408）量身定制的全栈可视化看板。通过现代化的 UI 设计与精准的数据追踪，帮助考研人将宏大的复习计划拆解为可视化、可量化的每日战报。

## ✨ 核心功能 (Features)

* 📊 **全真模拟战报**：电竞级渐变折线图，直观展示 500 分制模拟考的成绩走势与各科明细。
* 🧩 **模块化热力方阵**：基于《张宇30讲》、《王道408》等权威教辅目录，将复习进度切分为极光色系的马卡龙方块，点击即可录入正确率。
* ⏱️ **分钟级时间分布**：支持精确到分钟的今日任务分配，动态生成会“呼吸”的任务占比饼图。
* 🔥 **近百天热力引擎**：类似 GitHub Contributions 的日历热力图，真实记录过去的每一次专注。
* 🎯 **长期战略规划 (Gantt)**：直观的长期任务进度条，支持归档与生命周期管理。

## 🛠️ 技术栈 (Tech Stack)

* **前端 (Frontend)**: Vue 3 (Composition API) + Vite + ECharts + Element Plus
* **后端 (Backend)**: Node.js + Express
* **数据持久化 (Database)**: 轻量级本地 `data.json` 结构化存储

## 🚀 快速启动 (Getting Started)

要将本项目运行在你的本地电脑上，请准备好 Node.js 环境，并按以下步骤操作：

### 1. 克隆项目
```bash
git clone [https://github.com/Zerofly0/11408Postgraduate-Entrance-Exam-Data-Analysis-Dashboard.git]
cd 11408-dashboard
```

### 2. 启动后端服务大脑
打开第一个终端窗口：
```Bash
cd server
npm install
node index.js
```
看到 ✅ 11408 后端大脑已启动: http://localhost:3000 即表示成功。

### 3. 启动前端可视化看板
打开第二个终端窗口（注意路径要在项目根目录 11408-dashboard）：
```Bash
npm install
npm run dev
```
点击终端输出的 http://localhost:5173/ 本地链接，即可在浏览器中查看大屏。
