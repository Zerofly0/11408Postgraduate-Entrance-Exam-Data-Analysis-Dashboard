<template>
  <div class="dashboard">
    <header class="header">
      <div class="logo">
        <span class="icon">🚀</span> 11408 · 破浪上岸
      </div>
      <div class="countdown">距离 2027届 考研还有 <span class="highlight">{{ daysToExam }}</span> 天</div>
      <div class="quote" @click="refreshQuote">“{{ currentQuote }}” <span class="tip">(点击刷新)</span></div>
    </header>

    <main class="main-content">
      <div class="card chart-area">
        <div class="chart-header">
          <button v-for="tab in tabs" :key="tab.val" 
                  @click="activeTab = tab.val" 
                  :style="{ 
                    backgroundColor: activeTab === tab.val ? tab.color : '#f0f2f5', 
                    color: activeTab === tab.val ? '#fff' : '#666',
                    boxShadow: activeTab === tab.val ? `0 6px 16px ${tab.color}66` : 'none',
                    transform: activeTab === tab.val ? 'scale(1.05)' : 'scale(1)'
                  }"
                  class="tab-btn">
            {{ tab.name }}
          </button>
          <el-button v-if="activeTab === 'total'" size="small" round @click="showMockDialog = true" class="action-btn">
            + 录入模拟成绩
          </el-button>
        </div>

        <div class="display-container">
          <div v-show="activeTab === 'total'" id="mock-chart" style="width: 100%; height: 350px;"></div>

          <div v-if="['math', 'politics', 'cs408'].includes(activeTab)" class="heatmap-container">
            <div v-for="(category, catName) in syllabus[activeTab]" :key="catName" class="module-category">
              <h4 class="cat-title" v-if="activeTab === 'cs408' || activeTab === 'math'" :style="{ borderLeftColor: getSubjectColor(activeTab) }">
                {{ catName }}
              </h4>
              <div class="grid-layout">
                <div v-for="mod in category" :key="mod" 
                     class="heat-block"
                     :style="{ backgroundColor: getHeatColor(activeTab, mod) }"
                     @click="openModuleDialog(activeTab, mod)">
                  <span class="mod-name" :style="{ color: getHeatTextColor(activeTab, mod) }">{{ mod }}</span>
                  <span class="mod-rate" :style="{ color: getSubjectColor(activeTab) }">{{ getModuleRateText(activeTab, mod) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'english'" class="english-stats">
            <div class="stat-item">
              <el-progress type="circle" :percentage="englishData.progress" color="#E86A92" :stroke-width="14" :width="200" />
              <p style="text-align: center; margin-top: 15px; color: #555; font-weight: bold; font-size: 16px;">词汇大盘进度</p>
            </div>
            <div class="stat-info">
              <div class="info-box">
                <span class="info-label">累计坚持</span>
                <span class="info-value" style="color: #45B7D1">{{ englishData.days }} <small>天</small></span>
              </div>
              <div class="info-box">
                <span class="info-label">已斩获词汇</span>
                <span class="info-value" style="color: #E86A92">{{ englishData.memorized }} <small>/ {{ englishData.total }}</small></span>
              </div>
              <div class="info-box">
  <span class="info-label" style="white-space: nowrap; flex-shrink: 0; margin-right: 10px;">预计终点</span>
  
  <span class="info-value" style="color: #9D8DF1; font-size: 19px; white-space: nowrap;">
    {{ expectedEndDate }} 
    <small style="font-size: 13px;">({{ englishData.daysLeft }}天后)</small>
  </span>
</div>
              <el-button size="large" round class="english-btn" :style="{ background: '#E86A92', color: '#fff', border: 'none' }" @click="showEnglishDialog = true">
                🚀 开启今日背词
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <div class="card task-card">
        <div class="card-header flex-between">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="title-with-icon">⏳</span>
            <el-date-picker
              v-model="selectedDate"
              type="date"
              :clearable="false"
              value-format="YYYY-MM-DD"
              style="width: 140px;"
              size="small"
            />
            <span style="font-size: 16px; color: #444;">分布</span>
          </div>
          <div style="display: flex; gap: 8px;">
            <el-button v-if="selectedDate !== todayStr" size="small" round @click="selectedDate = todayStr">回今天</el-button>
            <el-button size="small" circle type="primary" plain @click="openAddTodoDialog">+</el-button>
          </div>
        </div>
        
        <div id="todo-pie" style="width: 100%; height: 200px; flex-shrink: 0; margin-top: -10px;"></div>
        
        <div class="todo-list">
          <div v-for="item in currentDayTasks" :key="item.id" class="todo-item" :style="{ borderLeft: `4px solid ${getSubjectColor(item.subject)}` }">
            <el-checkbox v-model="item.completed" style="flex: 1; margin-right: 10px; overflow: hidden;">
              <span :class="{ 'done-text': item.completed }" class="task-text-wrap">
                <span class="sub-label" :style="{ color: getSubjectColor(item.subject), background: `${getSubjectColor(item.subject)}1a` }">
                  {{ getSubjectName(item.subject) }}
                </span> 
                <span class="task-desc">{{ item.text }}</span>
                <span class="task-time">({{ formatTime(item.time) }})</span>
              </span>
            </el-checkbox>
            <div class="todo-actions">
              <span class="action-icon edit-icon" @click="editTodo(item)">✎</span>
              <span class="action-icon del-icon" @click="deleteTodo(item.id)">✖</span>
            </div>
          </div>
          <el-empty v-if="currentDayTasks.length === 0" description="该日暂无任务记录" :image-size="60" />
        </div>
      </div>

      <div class="card calendar-card">
        <div class="card-header"><span class="title-with-icon">🔥 近百天热力引擎</span></div>
        <div class="calendar-wrapper">
          <div id="calendar-heatmap" style="width: 100%; height: 100%;"></div>
        </div>
      </div>
    </main>

    <footer class="card footer-area">
      <div class="card-header flex-between">
        <div style="display: flex; align-items: center; gap: 20px;">
          <span class="title-with-icon">🎯 战略规划 (Gantt)</span>
          <el-switch v-model="showHistoryTasks" active-text="查看归档" inactive-text="进行中" style="--el-switch-on-color: #13ce66;" />
        </div>
        <el-button size="small" round type="primary" plain @click="showLongTermDialog = true">+ 新增长期战略</el-button>
      </div>
      
      <div class="long-term-list">
        <div v-for="task in visibleLongTasks" :key="task.id" class="long-task-item" :class="{ 'task-completed': task.completed }" :style="{ borderTop: `4px solid ${getSubjectColor(task.subject)}` }">
          <div class="task-top">
            <div class="task-title-wrap"><span class="task-name" :class="{ 'is-done': task.completed }">{{ task.name }}</span></div>
            <div class="task-actions">
              <el-button v-if="!task.completed" size="small" type="success" plain @click="finishLongTask(task.id)">✔</el-button>
              <el-button size="small" type="danger" plain @click="deleteLongTask(task.id)">✖</el-button>
            </div>
          </div>
          <div class="task-date">📅 {{ task.start }} 至 {{ task.end }}</div>
          <el-progress :percentage="task.completed ? 100 : getTaskProgress(task.start, task.end)" :color="task.completed ? '#ccc' : getSubjectColor(task.subject)" :stroke-width="10" striped striped-flow />
        </div>
        <div v-if="visibleLongTasks.length === 0" class="empty-state">无{{ showHistoryTasks ? '归档' : '进行中' }}的战略规划</div>
      </div>
    </footer>

    <el-dialog v-model="showMockDialog" title="录入模拟成绩" width="350px">
      <el-form label-width="70px">
        <el-form-item label="日期"><el-date-picker v-model="mockForm.date" type="date" value-format="YYYY-MM-DD" style="width:100%"/></el-form-item>
        <el-form-item label="政治"><el-input-number v-model="mockForm.politics" :max="100" :min="0" /></el-form-item>
        <el-form-item label="英语"><el-input-number v-model="mockForm.english" :max="100" :min="0" /></el-form-item>
        <el-form-item label="数学"><el-input-number v-model="mockForm.math" :max="150" :min="0" /></el-form-item>
        <el-form-item label="408"><el-input-number v-model="mockForm.cs408" :max="150" :min="0" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="submitMock" type="primary" color="#7E8DCE">保存成绩</el-button></template>
    </el-dialog>

    <el-dialog v-model="showModuleDialog" :title="`录入: ${moduleForm.moduleName}`" width="350px">
      <el-form label-width="80px">
        <el-form-item label="选择题对"><el-input-number v-model="moduleForm.correct" :min="0" /></el-form-item>
        <el-form-item label="选择题总"><el-input-number v-model="moduleForm.total" :min="1" /></el-form-item>
        <el-form-item label="错题备注"><el-input v-model="moduleForm.remark" type="textarea" placeholder="总结一下错题原因..."/></el-form-item>
      </el-form>
      <template #footer><el-button @click="submitModule" type="primary" :color="getSubjectColor(activeTab)">保存</el-button></template>
    </el-dialog>

    <el-dialog v-model="showEnglishDialog" title="英语背诵打卡" width="350px">
      <el-form label-width="90px">
        <el-form-item label="打卡日期"><el-date-picker v-model="englishForm.date" type="date" value-format="YYYY-MM-DD" style="width:100%"/></el-form-item>
        <el-form-item label="今日新词"><el-input-number v-model="englishForm.newWords" :min="1" /></el-form-item>
        <el-form-item label="复习旧词"><el-input-number v-model="englishForm.reviewWords" :min="0" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="submitEnglish" type="primary" color="#E86A92">打卡</el-button></template>
    </el-dialog>

    <el-dialog v-model="showTodoDialog" :title="editingTodoId ? '修改任务' : `添加任务 (${selectedDate})`" width="350px">
      <el-form label-width="80px">
        <el-form-item label="所属科目">
          <el-select v-model="todoForm.subject">
            <el-option label="数学" value="math"/><el-option label="英语" value="english"/>
            <el-option label="政治" value="politics"/><el-option label="408" value="cs408"/>
          </el-select>
        </el-form-item>
        <el-form-item label="任务内容"><el-input v-model="todoForm.text" placeholder="如: 看视频第5讲"/></el-form-item>
        <el-form-item label="预计(分钟)"><el-input-number v-model="todoForm.time" :step="5" :min="1" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="submitTodo" type="primary" color="#7E8DCE">{{ editingTodoId ? '保存修改' : '添加' }}</el-button></template>
    </el-dialog>

    <el-dialog v-model="showLongTermDialog" title="新增长期任务" width="380px">
      <el-form label-width="80px">
        <el-form-item label="所属科目">
          <el-select v-model="longTermForm.subject">
            <el-option label="数学" value="math"/><el-option label="英语" value="english"/>
            <el-option label="政治" value="politics"/><el-option label="408" value="cs408"/>
          </el-select>
        </el-form-item>
        <el-form-item label="任务名称"><el-input v-model="longTermForm.name" placeholder="如: 张宇30讲一刷" /></el-form-item>
        <el-form-item label="起止时间">
          <el-date-picker v-model="longTermForm.daterange" type="daterange" range-separator="至" value-format="YYYY-MM-DD" style="width:100%"/>
        </el-form-item>
      </el-form>
      <template #footer><el-button @click="submitLongTerm" type="primary" color="#7E8DCE">创建</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, nextTick, computed } from 'vue'
import * as echarts from 'echarts'
import axios from 'axios'

// --- 日期工具与状态 ---
const getLocalYYYYMMDD = (d = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const todayStr = ref(getLocalYYYYMMDD());
const selectedDate = ref(todayStr.value); // 日期选择器绑定的值

const daysToExam = ref(Math.ceil((new Date('2026-12-19') - new Date()) / (1000 * 60 * 60 * 24)))
const quotes = [
  "放弃不难，但坚持一定很酷。",
  "乾坤未定，你我皆是黑马。",
  "星光不问赶路人，时光不负有心人。",
  "那些看似不起波澜的日复一日，会突然在某一天让人看到坚持的意义。",
  "半山腰总是最挤的，你得去山顶看看。",
  "愿你合上笔盖的那一刻，有着战士收刀入鞘的骄傲。",
  "没有一个冬天不可逾越，没有一个春天不会来临。",
  "既然选择了远方，便只顾风雨兼程。",
  "熬过无人问津的日子，才有诗和远方。",
  "将来的你，一定会感谢现在拼命的自己。",
  "最暗的夜，才能看见最美的星光。",
  "每一个不曾起舞的日子，都是对生命的辜负。",
  "越努力，越幸运。",
  "不要假装努力，结果不会陪你演戏。",
  "考研是一场自己与自己的战争。",
  "你所有的压力，都是因为你太想要了。",
  "你的野心，要配得上你的努力。",
  "真正的强者，不是没有眼泪，而是含着眼泪奔跑。",
  "现在的每一天，都是余生中最年轻的一天。",
  "所谓的幸运，不过是机会遇到了努力的你。",
  "你只管努力，剩下的交给时间。",
  "不为模糊不清的未来担忧，只为清清楚楚的现在努力。",
  "只要路是对的，就不怕路远。",
  "破釜沉舟，百二秦关终属楚；卧薪尝胆，三千越甲可吞吴。",
  "别总说来日方长，这世上挥手之间的都是人走茶凉。",
  "你背不下来的书，总有人能背下来。",
  "别人都在奔跑，你怎么敢停下。",
  "只有极致的拼搏，才能配得上极致的风景。",
  "当你觉得为时已晚的时候，恰恰是最早的时候。",
  "学习的痛苦是暂时的，学不到的痛苦是终生的。",
  "哪怕只有百分之一的希望，也要付出百分之百的努力。",
  "宁愿辛苦一阵子，不要辛苦一辈子。",
  "别在最能吃苦的年纪，选择了安逸。",
  "考研的路上，你不是一个人在战斗，但你必须一个人去冲锋。",
  "你的任务，就是多做题，多背书，少想没用的。",
  "代码会报错，但你流的汗水永远不会报错。",
  "今天少刷一道题，考场多流一滴泪。",
  "别让未来的你，为现在的懒惰买单。",
  "人生没有白走的路，每一步都在算力之内。",
  "今天翻开的书，就是明天通向岸上的路。"
]

const currentQuote = ref(quotes[0])
const refreshQuote = () => currentQuote.value = quotes[Math.floor(Math.random() * quotes.length)]

const tabs = [
  { name: '总览模拟', val: 'total', color: '#7E8DCE' },  
  { name: '数学 ', val: 'math', color: '#45B7D1' }, 
  { name: '英语 ', val: 'english', color: '#E86A92' },
  { name: '政治 ', val: 'politics', color: '#48C9B0' },
  { name: '408 ', val: 'cs408', color: '#9D8DF1' }  
]
const activeTab = ref('total')
const getSubjectColor = (subject) => tabs.find(t => t.val === subject)?.color || '#ccc'
const getSubjectName = (subject) => tabs.find(t => t.val === subject)?.name.split(' ')[0] || subject

const formatTime = (minutes) => {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60); const m = minutes % 60; return m === 0 ? `${h}h` : `${h}h ${m}m`
}

const syllabus = {
  math: { '高等数学': ['函数与极限', '导数与微分', '导数应用', '中值定理与不等式', '定积分基础', '定积分应用', '多元函数微分学', '多元函数极值', '二重积分', '三重积分及线面积分', '一阶微分方程', '高阶微分方程', '数列极限与级数', '幂级数展开', '泰勒公式', '特殊函数', '高数综合', '高数复盘'], '线性代数': ['行列式', '矩阵运算', '向量空间', '线性方程组', '特征值与对角化', '二次型'], '概率论与数理统计': ['随机事件', '一维随机变量', '多维随机变量', '数字特征', '参数估计', '假设检验'] },
  politics: { '考研政治': ['马原', '毛中特', '新思想', '近代史', '思修', '时政'] },
  cs408: { '数据结构': ['绪论', '线性表', '栈、队列和数组', '串', '树与二叉树', '图', '查找', '排序'], '计算机组成原理': ['计算机系统概述', '数据表示与运算', '存储系统', '指令系统', '中央处理器', '总线', 'I/O系统'], '操作系统': ['系统概述', '进程管理', '内存管理', '文件管理', 'I/O管理'], '计算机网络': ['体系结构', '物理层', '数据链路层', '网络层', '传输层', '应用层'] }
}

const mockExamsData = ref([]); const moduleRecordsData = ref({}); 
const englishData = ref({ total: 5500, memorized: 0, days: 0, daysLeft: 0, progress: 0 }); 

// 【新增计算属性】自动计算预计完成的日期
const expectedEndDate = computed(() => {
  if (!englishData.value.daysLeft || englishData.value.daysLeft <= 0) return '已完成 🎉';
  
  const d = new Date(); // 以今天为基准
  d.setDate(d.getDate() + englishData.value.daysLeft); // 加上剩余天数
  
  // 格式化为 YYYY-MM-DD
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
});
const todoList = ref([]); // 存放【所有日期】的任务池
const longTermTasks = ref([])
const showHistoryTasks = ref(false)

// 动态过滤出【当前选中日期】的任务列表
const currentDayTasks = computed(() => {
  return todoList.value.filter(t => t.date === selectedDate.value);
})

const visibleLongTasks = computed(() => longTermTasks.value.filter(t => showHistoryTasks.value ? t.completed : !t.completed))

// 自动检测跨天刷新：如果用户把网页挂到第二天，自动跳到新的一天
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    const newToday = getLocalYYYYMMDD();
    if (todayStr.value !== newToday) {
      todayStr.value = newToday;
      selectedDate.value = newToday; // 跨天强制跳转
    }
  }
});

const fetchData = async () => {
  try {
    const res = await axios.get('http://localhost:3000/api/data')
    mockExamsData.value = res.data.mockExamsData || []
    moduleRecordsData.value = res.data.moduleRecordsData || {}
    englishData.value = res.data.englishData || { total: 5500, memorized: 0, days: 0, daysLeft: 0, progress: 0 }
    
    // 兼容老数据：如果没有 date 字段，自动赋予 2026-04-04 
    todoList.value = (res.data.todoList || []).map(t => {
      if (!t.date) t.date = '2026-04-04'; 
      return t;
    });

    longTermTasks.value = res.data.longTermTasks || []
    
    nextTick(() => { renderMockChart(); renderPieChart(); renderCalendarChart(); })
  } catch (error) { console.error("无法连接后端", error) }
}

let syncTimer = null;
const syncToBackend = async () => {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(async () => {
    try { 
      await axios.post('http://localhost:3000/api/sync', { 
        mockExamsData: mockExamsData.value, 
        moduleRecordsData: moduleRecordsData.value, 
        englishData: englishData.value, 
        todoList: todoList.value, // 发送带有日期标签的全局数据池
        longTermTasks: longTermTasks.value 
      }) 
    } catch (error) { console.error("同步失败", error) }
  }, 400); // 增加防抖，避免闪频
}

// ================= 4. ECharts 引擎 =================
const renderMockChart = () => {
  // ...(此函数内容保持原样)
  const dom = document.getElementById('mock-chart'); if (!dom || mockExamsData.value.length === 0) return
  const myChart = echarts.getInstanceByDom(dom) || echarts.init(dom)
  myChart.setOption({
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(255,255,255,0.95)', extraCssText: 'box-shadow: 0 4px 20px rgba(0,0,0,0.1); border-radius: 8px;',
      formatter: p => {
        const d = mockExamsData.value.find(x => x.date === p[0].name); if(!d) return ''
        return `<div style="padding: 5px;">
                  <div style="border-bottom: 1px solid #eee; padding-bottom: 5px; margin-bottom: 5px; color:#999; font-size:12px;"><b>${d.date}</b> 战报</div>
                  <div style="font-size: 20px; color: #333; margin-bottom: 8px; font-weight:bold;">总分: <span style="color:#7E8DCE">${d.total}</span> / 500</div>
                  <div style="font-size: 12px; color: #666; display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                    <span><span style="color:#45B7D1">●</span> 数学: ${d.math}</span><span><span style="color:#9D8DF1">●</span> 408: ${d.cs408}</span>
                    <span><span style="color:#E86A92">●</span> 英语: ${d.english}</span><span><span style="color:#48C9B0">●</span> 政治: ${d.politics}</span>
                  </div></div>`
      }
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: mockExamsData.value.map(d => d.date), boundaryGap: false, axisLine: { lineStyle: { color: '#ddd' } }, axisLabel: { color: '#888' } },
    yAxis: { type: 'value', max: 500, splitLine: { lineStyle: { type: 'dashed', color: '#eee' } }, axisLabel: { color: '#888' } },
    series: [{ 
      type: 'line', smooth: true, data: mockExamsData.value.map(d => d.total),
      lineStyle: { width: 5, color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{offset: 0, color: '#9D8DF1'}, {offset: 1, color: '#E86A92'}]), shadowColor: 'rgba(232, 106, 146, 0.4)', shadowBlur: 12, shadowOffsetY: 6 },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{offset: 0, color: 'rgba(157, 141, 241, 0.4)'}, {offset: 1, color: 'rgba(232, 106, 146, 0)'}]) },
      itemStyle: { color: '#E86A92', borderColor: '#fff', borderWidth: 2 }, symbolSize: 10, showSymbol: true
    }]
  })
}

// 扇形图：数据源改为 currentDayTasks (动态根据选择的日期刷新)
const renderPieChart = () => {
  const dom = document.getElementById('todo-pie'); if (!dom) return
  const myChart = echarts.getInstanceByDom(dom) || echarts.init(dom)
  
  const agg = {}; currentDayTasks.value.forEach(t => { agg[t.subject] = (agg[t.subject] || 0) + t.time })
  const pieData = Object.keys(agg).map(sub => ({ name: getSubjectName(sub), val: sub, value: agg[sub], itemStyle: { color: getSubjectColor(sub) } }))
  const totalMins = Object.values(agg).reduce((a,b)=>a+b, 0);

  // 动态显示扇形图中间的标题
  const titleText = selectedDate.value === todayStr.value ? '今日总览\n' : `${selectedDate.value.slice(5)}\n`;

  myChart.setOption({
    title: { text: titleText + formatTime(totalMins), left: 'center', top: 'center', textStyle: { color: '#555', fontSize: 14, fontWeight: 'bold', lineHeight: 22 } },
    tooltip: { trigger: 'item', backgroundColor: 'rgba(255,255,255,0.95)', extraCssText: 'box-shadow: 0 4px 20px rgba(0,0,0,0.1); border-radius: 8px;',
      formatter: function(params) {
        const subKey = params.data.val; const tasks = currentDayTasks.value.filter(t => t.subject === subKey)
        const taskHtml = tasks.map(t => `<div style="font-size:12px; margin-top:6px; color:#555">▪ ${t.text} <span style="color:#999">(${formatTime(t.time)})</span></div>`).join('')
        return `<b style="color:${params.color}">${params.name}</b>：共 ${formatTime(params.value)} (${params.percent}%)<br/>${taskHtml}`
      }
    },
    series: [{ type: 'pie', radius: ['55%', '80%'], data: pieData, label: { show: false }, itemStyle: { borderColor: '#fff', borderWidth: 2, shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.08)' } }]
  })
}

// 热力图完全重构：从整个 todoList 提取历史完成记录，彻底解决数据消失和断层的问题
const renderCalendarChart = () => {
  const dom = document.getElementById('calendar-heatmap'); if (!dom) return
  const myChart = echarts.getInstanceByDom(dom) || echarts.init(dom)
  
  // 1. 扫描所有任务，统计每天的已完成时间
  const heatmapDataMap = {};
  todoList.value.forEach(t => {
    if (t.completed && t.date) {
      heatmapDataMap[t.date] = (heatmapDataMap[t.date] || 0) + t.time;
    }
  });

  const heatData = []; const now = new Date()
  for(let i = 90; i >= 0; i--) {
    let d = new Date(now.getTime()); d.setDate(d.getDate() - i); 
    const dateStr = getLocalYYYYMMDD(d);
    
    // 2. 直接从字典读取当日热力值
    let totalMins = heatmapDataMap[dateStr] || 0;
    heatData.push([dateStr, totalMins])
  }
  
  myChart.setOption({
    tooltip: { backgroundColor: 'rgba(255,255,255,0.95)', extraCssText: 'box-shadow: 0 4px 20px rgba(0,0,0,0.1); border-radius: 8px;', formatter: p => `<div style="text-align:center; color:#888; font-size:12px;">${p.value[0]}<br/><strong style="color:${p.color}; font-size:16px; margin-top:4px; display:block;">专注 ${formatTime(p.value[1])}</strong></div>` },
    visualMap: { show: false, min: 0, max: 600, inRange: { color: ['#f2f4f8', '#A0E8AF', '#45B7D1', '#9D8DF1'] } },
    calendar: { 
      top: 30, bottom: 15, left: 40, right: 15, range: [heatData[0][0], heatData[heatData.length-1][0]], cellSize: ['auto', 18], 
      splitLine: { show: true, lineStyle: { color: '#fff', width: 3 } }, 
      itemStyle: { borderWidth: 2, borderColor: '#fff', borderRadius: 4 }, 
      dayLabel: { show: true, nameMap: 'CN', color: '#999', fontSize: 11, margin: 10 }, 
      monthLabel: { show: true, nameMap: 'CN', color: '#777', fontSize: 13, align: 'center' }, yearLabel: { show: false } 
    },
    series: { type: 'heatmap', coordinateSystem: 'calendar', data: heatData }
  })
}

window.addEventListener('resize', () => { ['mock-chart', 'todo-pie', 'calendar-heatmap'].forEach(id => echarts.getInstanceByDom(document.getElementById(id))?.resize()) })

// ================= 5. 表单与逻辑 =================
const showMockDialog = ref(false); const showModuleDialog = ref(false); const showEnglishDialog = ref(false); const showTodoDialog = ref(false); const showLongTermDialog = ref(false)
const mockForm = reactive({ date: '', math: 0, english: 0, politics: 0, cs408: 0 }); const moduleForm = reactive({ subject: '', moduleName: '', correct: 0, total: 10, remark: '' }); const englishForm = reactive({ date: '', newWords: 50, reviewWords: 150 })
const todoForm = reactive({ subject: 'math', text: '', time: 30 }); const editingTodoId = ref(null) 
const longTermForm = reactive({ subject: 'math', name: '', daterange: [] })

const openAddTodoDialog = () => { editingTodoId.value = null; todoForm.subject = 'math'; todoForm.text = ''; todoForm.time = 30; showTodoDialog.value = true }
const editTodo = (item) => { editingTodoId.value = item.id; todoForm.subject = item.subject; todoForm.text = item.text; todoForm.time = item.time; showTodoDialog.value = true }
const deleteTodo = (id) => { todoList.value = todoList.value.filter(t => t.id !== id) }

const submitTodo = () => {
  if (editingTodoId.value) { 
    const target = todoList.value.find(t => t.id === editingTodoId.value); 
    if (target) { target.subject = todoForm.subject; target.text = todoForm.text; target.time = todoForm.time } 
  } else { 
    // 【关键】新建任务时，自动打上当前选中的日期标签
    todoList.value.push({ id: Date.now(), ...todoForm, completed: false, date: selectedDate.value }) 
  }
  showTodoDialog.value = false
}

const getHeatColor = (subject, moduleName) => {
  const record = moduleRecordsData.value[moduleName]
  if (!record || record.total === 0) return '#f4f6f9' 
  return `${getSubjectColor(subject)}${Math.floor(Math.max(0.35, record.correct / record.total) * 255).toString(16).padStart(2, '0')}`
}
const getHeatTextColor = (subject, moduleName) => {
  const record = moduleRecordsData.value[moduleName]
  if (!record || record.total === 0) return '#888'
  return (record.correct / record.total) > 0.6 ? '#fff' : '#333'
}

const getModuleRateText = (sub, mod) => moduleRecordsData.value[mod] ? Math.round((moduleRecordsData.value[mod].correct / moduleRecordsData.value[mod].total) * 100) + '%' : ''
const getTaskProgress = (startStr, endStr) => { const start = new Date(startStr).getTime(), end = new Date(endStr).getTime(), now = new Date().getTime(); if (now <= start) return 0; if (now >= end) return 100; return Math.round(((now - start) / (end - start)) * 100) }

const openModuleDialog = (subject, moduleName) => { moduleForm.subject = subject; moduleForm.moduleName = moduleName; const exist = moduleRecordsData.value[moduleName] || { correct: 0, total: 10, remark: '' }; Object.assign(moduleForm, exist); showModuleDialog.value = true }
const submitMock = () => { mockExamsData.value.push({ ...mockForm, total: mockForm.math + mockForm.english + mockForm.politics + mockForm.cs408 }); mockExamsData.value.sort((a, b) => new Date(a.date) - new Date(b.date)); showMockDialog.value = false; renderMockChart(); syncToBackend() }
const submitModule = () => { moduleRecordsData.value[moduleForm.moduleName] = { ...moduleForm }; showModuleDialog.value = false; syncToBackend() }
const submitEnglish = () => { englishData.value.memorized += englishForm.newWords; englishData.value.days += 1; englishData.value.progress = Math.round((englishData.value.memorized / englishData.value.total) * 100); englishData.value.daysLeft = Math.ceil((englishData.value.total - englishData.value.memorized) / englishForm.newWords); showEnglishDialog.value = false; syncToBackend() }
const submitLongTerm = () => { if (longTermForm.daterange.length === 2) { longTermTasks.value.push({ id: Date.now(), subject: longTermForm.subject, name: longTermForm.name, start: longTermForm.daterange[0], end: longTermForm.daterange[1], completed: false }); showLongTermDialog.value = false; syncToBackend() } }
const finishLongTask = (id) => { const t = longTermTasks.value.find(x => x.id === id); if(t) { t.completed = true; syncToBackend() } }
const deleteLongTask = (id) => { longTermTasks.value = longTermTasks.value.filter(x => x.id !== id); syncToBackend() }

// 监听器拆分：热力图看全盘，饼图看当前日
watch(todoList, () => { renderCalendarChart(); syncToBackend() }, { deep: true }) 
watch(currentDayTasks, () => { nextTick(() => renderPieChart()); }, { deep: true })
// 当日期切换时，立刻刷新饼图
watch(selectedDate, () => { nextTick(() => renderPieChart()); })

watch(activeTab, async (newVal) => { await nextTick(); if (newVal === 'total') renderMockChart() })

onMounted(() => { mockForm.date = todayStr.value; englishForm.date = todayStr.value; fetchData() })
</script>

<style scoped>
/* 此处保留你原有的全部 CSS，未做任何删减！*/
.dashboard { min-height: 100vh; display: flex; flex-direction: column; padding: 25px; gap: 25px; background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%); box-sizing: border-box; color: #333; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;}
.card { background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.8); border-radius: 20px; padding: 25px; box-shadow: 0 10px 30px rgba(0,0,0,0.04); display: flex; flex-direction: column; overflow: hidden; transition: box-shadow 0.3s ease;}
.card:hover { box-shadow: 0 15px 35px rgba(0,0,0,0.06); }
.card-header { font-size: 18px; font-weight: 800; color: #444; margin-bottom: 20px; border-bottom: 2px solid #f0f2f5; padding-bottom: 15px;}
.title-with-icon { display: flex; align-items: center; gap: 8px; }
.flex-between { display: flex; justify-content: space-between; align-items: center; }
.header { position: relative; height: 80px; background: rgba(255, 255, 255, 0.95); border-radius: 20px; display: flex; justify-content: space-between; align-items: center; padding: 0 35px; box-shadow: 0 10px 30px rgba(0,0,0,0.04); flex-shrink: 0; border: 1px solid rgba(255, 255, 255, 0.8);}
.countdown { position: absolute; left: 50%; transform: translateX(-50%); font-size: 16px; font-weight: bold; color: #555; white-space: nowrap; }
.logo { font-size: 24px; font-weight: 900; color: #2c3e50; letter-spacing: 1px;}
.highlight { font-size: 32px; font-weight: 900; color: #E86A92; margin: 0 6px; text-shadow: 0 2px 10px rgba(232,106,146,0.3);}
.quote { font-style: italic; color: #888; cursor: pointer; font-size: 15px; font-weight: 500;}
.main-content { display: flex; flex-direction: row; gap: 25px; height: calc(100vh - 380px); min-height: 450px;}
.chart-area { flex: 4; } .task-card { flex: 3; } .calendar-card { flex: 3; } 
.display-container, .todo-list, .calendar-wrapper { flex: 1; overflow-y: auto; overflow-x: hidden; padding-right: 5px;}
.display-container::-webkit-scrollbar, .todo-list::-webkit-scrollbar, .heatmap-container::-webkit-scrollbar { width: 6px; }
.display-container::-webkit-scrollbar-thumb, .todo-list::-webkit-scrollbar-thumb, .heatmap-container::-webkit-scrollbar-thumb { background: #dcdde1; border-radius: 3px; }
.chart-header { display: flex; gap: 14px; margin-bottom: 20px; align-items: center; border-bottom: 2px solid #f0f2f5; padding-bottom: 20px; flex-wrap: wrap;}
.tab-btn { border: none; padding: 10px 22px; border-radius: 30px; cursor: pointer; font-weight: bold; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); font-size: 14px; letter-spacing: 0.5px;}
.heatmap-container { padding-right: 15px; padding-bottom: 20px; overflow-y: auto; height: 100%;}
.module-category { margin-bottom: 30px; }
.cat-title { margin: 0 0 15px 0; font-size: 16px; font-weight: 800; color: #555; border-left: 5px solid #ccc; padding-left: 12px;}
.grid-layout { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 15px; }
.heat-block { aspect-ratio: 1; border-radius: 16px; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 10px; cursor: pointer; text-align: center; transition: all 0.3s ease; box-shadow: 0 4px 10px rgba(0,0,0,0.02);}
.heat-block:hover { transform: translateY(-5px); box-shadow: 0 8px 20px rgba(0,0,0,0.08); }
.mod-name { font-size: 13px; font-weight: bold; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.4;}
.mod-rate { font-size: 12px; margin-top: 8px; background: rgba(255,255,255,0.9); padding: 3px 10px; border-radius: 12px; font-weight: 900; box-shadow: 0 2px 6px rgba(0,0,0,0.05);}
.english-stats { display: flex; align-items: center; justify-content: space-around; height: 100%; padding: 0 20px;}
.stat-info { display: flex; flex-direction: column; gap: 15px; flex: 1; margin-left: 40px;}
.info-box { background: #f8f9fa; padding: 15px 20px; border-radius: 15px; display: flex; justify-content: space-between; align-items: center; border: 1px solid #f0f0f0;}
.info-label { font-size: 14px; color: #777; font-weight: bold;}
.info-value { font-size: 24px; font-weight: 900; }
.info-value small { font-size: 14px; color: #aaa; margin-left: 4px; font-weight: normal;}
.english-btn { margin-top: 10px; font-size: 16px; font-weight: bold; box-shadow: 0 6px 15px rgba(232, 106, 146, 0.4); transition: all 0.3s;}
.english-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(232, 106, 146, 0.6); }
.todo-list { display: flex; flex-direction: column; gap: 12px; margin-top: 15px;}
.todo-item { background: #fff; padding: 12px 15px; border-radius: 12px; border: 1px solid #f0f2f5; box-shadow: 0 2px 8px rgba(0,0,0,0.02); transition: all 0.3s; display: flex; justify-content: space-between; align-items: center;}
.todo-item:hover { background: #fcfcfc; box-shadow: 0 4px 12px rgba(0,0,0,0.05); transform: translateX(2px);}
.task-text-wrap { display: flex; align-items: center; gap: 8px;}
.sub-label { font-size: 12px; padding: 3px 8px; border-radius: 6px; font-weight: bold;}
.task-desc { font-size: 14px; color: #444; font-weight: 500;}
.task-time { font-size: 13px; color: #999;}
.done-text .task-desc { text-decoration: line-through; color: #bbb; }
.todo-actions { display: flex; gap: 12px; opacity: 0; transition: opacity 0.2s; }
.todo-item:hover .todo-actions { opacity: 1; }
.action-icon { cursor: pointer; font-size: 16px; color: #bbb; transition: color 0.2s; }
.edit-icon:hover { color: #45B7D1; }
.del-icon:hover { color: #E86A92; }
.footer-area { flex-shrink: 0; min-height: 220px; padding-bottom: 30px;}
.long-term-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 25px; margin-top: 20px;}
.long-task-item { background: #fff; padding: 20px 25px; border-radius: 16px; border: 1px solid #f0f2f5; box-shadow: 0 4px 15px rgba(0,0,0,0.03); transition: all 0.3s ease; display: flex; flex-direction: column; gap: 15px; position: relative;}
.long-task-item:hover { box-shadow: 0 10px 25px rgba(0,0,0,0.06); border-color: #e4e4e4; transform: translateY(-3px);}
.task-top { display: flex; justify-content: space-between; align-items: center; min-height: 32px;}
.task-title-wrap { display: flex; align-items: center; gap: 8px; flex: 1; overflow: hidden; margin-right: 15px;}
.task-name { font-weight: 900; font-size: 16px; color: #333; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;}
.task-name.is-done { text-decoration: line-through; color: #aaa; }
.task-date { font-size: 13px; color: #666; background: #f8f9fa; padding: 6px 12px; border-radius: 8px; border: 1px solid #f0f0f0; align-self: flex-start; font-weight: bold;}
.task-actions { display: flex; gap: 8px; opacity: 0; transform: translateX(10px); transition: all 0.3s ease;}
.long-task-item:hover .task-actions { opacity: 1; transform: translateX(0); }
.task-completed { background: #fafafa; border-style: dashed; box-shadow: none;}
.empty-state { text-align: center; color: #bbb; width: 100%; padding: 30px; font-size: 15px; font-weight: bold; background: #f8f9fa; border-radius: 12px; border: 1px dashed #e4e4e4;}
</style>