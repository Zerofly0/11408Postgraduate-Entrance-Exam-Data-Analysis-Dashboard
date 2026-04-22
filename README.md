# 🚀 11408 · 破浪上岸 (考研数据大屏)

这是一个专为计算机考研（11408）量身定制的全栈可视化看板。通过现代化的 UI 设计与精准的数据追踪，帮助考研人将宏大的复习计划拆解为可视化、可量化的每日战报。

**仅提供个人使用**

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
npm install  # 首次需要
node index.js
```
看到 ✅ 11408 后端大脑已启动: http://localhost:3000 即表示成功。

### 3. 启动前端可视化看板
打开第二个终端窗口（注意路径要在项目根目录 11408-dashboard）：
```Bash
npm install # 首次需要
npm run dev
```
点击终端输出的 http://localhost:5173/ 本地链接，即可在浏览器中查看大屏。

## ！！！🤝 团队协作规范 (Team Workflow)
===本项目的数据共享基于 Git 版本控制。为了防止 data.json 数据冲突，请所有成员严格遵守以下规则：===
成员的操作：开分支 -> 提 PR

```Bash
# 1. 每次开始前，先切到 main 拉取最新
git checkout main
git pull origin main

# 2. 创建并切换到一个属于他自己的新分支（比如叫 update-data-0405）
git checkout -b update-data-0405

# --- 去网页上录入数据，或者修改代码 ---

# 3. 提交到自己的分支
git add .
git commit -m "更新: 补充 4月5日 英语进度"

# 4. 把自己的分支推送到 GitHub
git push origin update-data-0405
```

📂 目录结构 (Structure)
index.js ，data.json，App.vue为重要文件！！
```Plaintext
11408-dashboard/
├── server/                 # 后端服务目录
│   ├── index.js            # Express 核心接口代码==后端代码==
│   ├── data.json           # 🎯 团队共享的数据库文件==“数据库”==
│   └── package.json        # 后端依赖配置
├── src/                    # 前端源码目录
│   ├── App.vue             # 核心看板与弹窗交互逻辑==前端==
│   ├── main.js             # Vue 实例挂载
│   └── assets/             # 静态资源
├── package.json            # 前端依赖配置
└── .gitignore              # Git 忽略规则
```


