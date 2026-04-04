import express from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, 'data.json');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' })); // 允许传输大一点的数据包

// 1. 初始化空数据库模型
const defaultData = {
    mockExamsData: [],
    moduleRecordsData: {},
    englishData: { total: 5500, memorized: 0, days: 0, daysLeft: 0, progress: 0 },
    todoList: [],
    longTermTasks: []
};

// 如果 data.json 不存在，就自动创建一个包含默认骨架的文件
if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(defaultData, null, 2));
}

// 2. [取数据] 提供给前端页面加载时调用
app.get('/api/data', (req, res) => {
    try {
        const data = fs.readFileSync(DATA_PATH, 'utf8');
        res.json(JSON.parse(data));
    } catch (err) {
        res.status(500).json({ error: '读取数据失败' });
    }
});

// 3. [存数据] 前端有任何增删改，直接发送全量状态覆盖保存
app.post('/api/sync', (req, res) => {
    try {
        const incomingData = req.body;
        fs.writeFileSync(DATA_PATH, JSON.stringify(incomingData, null, 2));
        res.json({ status: 'ok', message: '数据同步成功！' });
    } catch (err) {
        res.status(500).json({ error: '保存数据失败' });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`✅ 11408 后端大脑已启动: http://localhost:${PORT}`);
});