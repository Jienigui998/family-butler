# 优化记录 / 功能修复 — 2026-06-05

## 1. 创建任务抽屉：增加截止日期 & 家庭计划关联

### 变更描述
- [CreateDrawer.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/components/CreateDrawer.vue)
  - 新增 `end_date` 表单字段（可选）
  - 新增家庭计划下拉选择器（可选），基于 `planStore.plans` 动态加载
  - 编辑模式下回填 `end_date` 和 `plan_id` 数据

### 涉及文件
- `client/src/components/CreateDrawer.vue`

---

## 2. 清单打卡页：增加创建待办入口

### 变更描述
- [ChoresChecklist.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresChecklist.vue)
  - 新增 `creatingNew` 状态变量
  - 页面右下角增加 FAB 创建按钮（琥珀色渐变圆按钮）
  - 点击按钮打开 `CreateDrawer` 组件（不传 `templateId`，即新建模式）
  - 保存后自动刷新页面数据

### 涉及文件
- `client/src/views/ChoresChecklist.vue`

---

## 3. 修复前端API请求缺少认证头 + 时区Bug

### 变更描述
- [api/index.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/api/index.ts)
  - axios 请求拦截器添加 `X-User-Id` 和 `X-User-Name` 请求头
  - 新增 `toLocalDateStr` 工具函数生成正确本地日期，修复 UTC 时区导致的日期偏移
- [CreateDrawer.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/components/CreateDrawer.vue) — `start_date` 默认值改用 `api.toLocalDateStr(new Date())`

### 涉及文件
- `client/src/api/index.ts`
- `client/src/components/CreateDrawer.vue`

---

## 4. 首页家庭日历：修复月切换 & 显示真实数据

### 变更描述
- [HomePage.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/HomePage.vue)
  - 新增 `calendarYear` / `calendarMonth` 响应式变量，支持月份切换
  - 新增 `‹` `›` 月导航按钮和 `↻` 回到今天按钮
  - 新增 `watch` 监听年份月份变化，自动通过 `taskStore.loadCalendar()` 加载真实数据
  - 日历数据从 `taskStore.calendarData` 读取（真实数据库数据）
  - 修复"本周"/"近一月"切换功能：`calendarView` 控制显示模式
  - 月视图正确渲染整月所有日期格子，包含上月/下月补位

### 涉及文件
- `client/src/views/HomePage.vue`

---

## 5. 编辑按钮：改为暖色效果

### 变更描述
- [ChoresChecklist.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresChecklist.vue)
  - 铅笔 ✎ 编辑按钮样式从灰色（`bg-gray-100 text-gray-400 border-gray-200`）改为暖色（`bg-amber-100 text-amber-600 hover:bg-amber-200 transition-colors`）
  - 移除了完成状态下切换为白色背景的样式，统一使用暖色以便用户识别可点击

### 涉及文件
- `client/src/views/ChoresChecklist.vue`

---

## 6. 左侧菜单：排班视图 → 家庭日历 + 新增未办告警入口

### 变更描述
- [Sidebar.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/components/Sidebar.vue)
  - 家务管理菜单下二级入口：📅 排班视图 → 📅 家庭日历
  - 家务管理菜单下新增三级入口：🚨 未办告警

### 涉及文件
- `client/src/components/Sidebar.vue`

---

## 7. 首页日历全面重构 + 待办显示执行人

### 变更描述
- [HomePage.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/HomePage.vue)
  - 日历默认显示为"近一月"视图（`calendarView` 默认值改为 `'month'`）
  - 月视图：采用类似 ChoresCalendar.vue 的样式 — 带星期头行、日期格子可显示任务数、任务标签按分类着色、空日期有图标装饰、周末/今天/非本月不同底色区分
  - 周视图：修改为按周翻页（`weekOffset` 控制），不再是按月翻页；标题显示为 `M.D - M.D` 格式
  - 日历中待办任务卡片边框从默认黑色改为浅灰（`border-gray-100`）
  - 今日待办列表增加"执行人"显示，以弱化样式（`text-[10px] text-gray-400`）展示在任务名旁边

### 涉及文件
- `client/src/views/HomePage.vue`

---

## 8. 计划详情页重构 + 新增分页实例接口

### 变更描述
- [plan.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/plan.js) — 新增 `GET /plans/:id/instances` 接口
  - 分页返回某计划下所有待办实例，默认每页50条
  - 通过 `LEFT JOIN sys_dict` 获取 `assignee_name`（中文执行人）
- [plan.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/stores/plan.ts) — 新增 `planInstances` 状态和 `loadPlanInstances` action
- [PlanDetail.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/PlanDetail.vue)
  - 修复进度条显示（`task_done_count / task_count`）
  - 待办列表仿清单打卡风格：复选框点击完成/取消、暖色编辑按钮、显示执行人中文名（`assignee_name`）、显示分类中文名、显示日期
  - 分页组件：每页50条，显示"X / Y"页码
  - 点击编辑按钮打开 `CreateDrawer` 复用编辑功能

### 涉及文件
- `server/src/routes/plan.js`
- `client/src/stores/plan.ts`
- `client/src/views/PlanDetail.vue`

---

## 9. 清单打卡分页全面重构 + 待办/全部任务切换 + 日期跳转

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js)
  - `GET /instances` 分页改为按实例数量（每页100条），从今天开始往后升序排列
  - 支持 `status=pending|all` 参数筛选（待办/全部任务）
  - 支持 `date=2026-06-05` 单日筛选模式（只显示该日待办，隐藏分页栏）
  - 返回 `total` 总数和 `has_more` 判断
  - 新增 `date_stats` 字段返回每日期真实的完成统计（不受 status 筛选影响）
- [task.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/stores/task.ts)
  - 新增 `loadInstancesByDate(date, status)` 方法
  - `loadInstancesPage` 支持 `status` 参数，返回 `PageResult` 接口（含 `date_stats`）
  - 新增 `dateStats` 状态存储每日期统计
- [ChoresChecklist.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresChecklist.vue)
  - 顶部新增【待办任务/全部任务】切换按钮组
  - 日期选择器改为真实 `<input type="date">` + 跳转按钮
  - `onMounted` 读取 `route.query.date` 参数，实现从首页/日历点击跳转
  - 分页脚显示 `第 X/Y 页（共N条）`
  - 分页改成按实例数100条/页而非按天数
  - 切换待办/全部任务时保留日期筛选状态（如果已选择日期）

### 涉及文件
- `server/src/routes/task.js`
- `client/src/stores/task.ts`
- `client/src/views/ChoresChecklist.vue`

---

## 10. 后端截止日期逻辑完善

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js)
  - `POST /templates`：请求体增加 `end_date` 字段解析，插入数据库时写入 `end_date`
  - `regenerateFutureInstances` 函数修复：
    - 删除未来实例时仅删除未完成的（`is_completed = 0`），保留已完成的
    - 重新生成前检查每日每模板是否已有实例，存在则跳过防止重复
  - `PUT /templates/:id` 更新 `end_date` 时，自动调用 `regenerateFutureInstances` 进行实例重算

### 涉及文件
- `server/src/routes/task.js`

---

## 11. 新增未办告警页面

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js) — 新增 `GET /tasks/overdue` 接口
  - 分页查询从昨天起往前的日期范围
  - 先查出有未完成任务的日期列表（`SELECT DISTINCT ... WHERE is_completed = 0`）
  - 再按这些日期查询全部明细（已完成+未完成都显示）
  - 某日所有任务完成后，该日自动从列表消失
  - 支持 `date` 单日筛选
  - 返回 `total`（当前页范围有未完成任务的天数）和 `all_total`（全部有未完成任务的天数）
- [task.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/stores/task.ts) — 新增 `loadOverduePage` 和 `loadOverdueByDate` 方法
- [ChoresOverdue.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresOverdue.vue) — 新建页面
  - 按日期降序展示（昨天 → 前天 → ...）
  - 每个日期显示完成进度和"⚠ 未完成"标记
  - 未完成的任务边框为红色（`border-red-200`）
  - 支持日期跳转筛选，按钮文字为【重置】
  - 勾选完成后自动刷新列表
- [index.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/router/index.ts) — 新增 `/chores/overdue` 路由
- [Sidebar.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/components/Sidebar.vue) — 家务管理菜单下新增 🚨 未办告警菜单项

### 涉及文件
- `server/src/routes/task.js`
- `client/src/stores/task.ts`
- `client/src/views/ChoresOverdue.vue`
- `client/src/router/index.ts`
- `client/src/components/Sidebar.vue`

---

## 12. 计划详情页修复 & 优化

### 变更描述
- [PlanDetail.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/PlanDetail.vue)
  - 面包屑左侧增加 `‹` 返回按钮，点击回到家庭计划列表页
  - `onMounted` 增加 `taskStore.loadTemplates()`，确保待办编辑抽屉打开时模板数据已加载，表单字段能正确回填
  - 进度区域增加 `✅ X / Y` 完成数与未完成数显示

### 涉及文件
- `client/src/views/PlanDetail.vue`

---

## 13. 首页日历点击跳转清单打卡

### 变更描述
- [HomePage.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/HomePage.vue)
  - 新增 `clickDate(dateStr)` 方法，调用 `router.push(/chores/checklist?date=${dateStr})`
  - 日历区域（本周+近一月视图）所有日期格子绑定 `@click` 事件
  - 跳转后清单打卡页读取查询参数，自动进入日期筛选模式

### 涉及文件
- `client/src/views/HomePage.vue`

---

## 14. 家庭计划列表 status 中文化

### 变更描述
- [PlanList.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/PlanList.vue)
  - `plan.status` 显示全部中文化：`completed` → 已完成，`pending` → 待定，`in_progress` → 进行中
- [PlanDetail.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/PlanDetail.vue) — 相同 status 中文化处理

### 涉及文件
- `client/src/views/PlanList.vue`
- `client/src/views/PlanDetail.vue`

---

## 15. 首页新增未办告警摘要区域

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js)
  - `GET /overdue` 新增 `all_total` 返回字段：全部有未完成任务的总天数（不受分页限制）
- [HomePage.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/HomePage.vue)
  - 心灵鸡汤卡片右侧新增未办告警摘要区域
  - 显示3个数据：**总未办数量**（from `/tasks/instances?status=pending` total）、**存在未办的天数**（from `/tasks/overdue` all_total）、**昨日未办数量**（from `/tasks/overdue?date=昨日`）
  - 显示格式：`🚨未办告警 | 206项 33天 · 昨日7项 ›`
  - 点击跳转到 `/chores/overdue`

### 涉及文件
- `server/src/routes/task.js`
- `client/src/views/HomePage.vue`

---

## 16. 种子数据脚本

### 变更描述
- [seed-data.mjs](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/seed-data.mjs) — 新增测试数据生成脚本
  - 创建12个任务模板（涵盖每天、每N天、每周几天、一次性、每月等周期）
  - 生成了5月+6月共340条每日实例（已完成率：越近的日期完成率越低）
  - 创建4个家庭计划，部分任务关联到计划
  - 数据范围：2026-05-01 ~ 2026-06-30，最近3天保留更多未完成

### 涉及文件
- `server/src/seed-data.mjs`

---

## 17. 后端分页接口返回 `date_stats` 真实完成统计

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js)
  - `GET /instances` 新增 `date_stats` 响应字段：每日期真实的完成/总数统计（不受 status=pending 筛选影响）
  - 解决"待办任务"模式下每日期进度显示为 `0/N` 的问题
- [task.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/stores/task.ts) — `loadInstancesPage` 和 `loadInstancesByDate` 均解析 `date_stats`
- [ChoresChecklist.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresChecklist.vue) — `getDateProgress` 优先使用 `taskStore.dateStats`

### 涉及文件
- `server/src/routes/task.js`
- `client/src/stores/task.ts`
- `client/src/views/ChoresChecklist.vue`
