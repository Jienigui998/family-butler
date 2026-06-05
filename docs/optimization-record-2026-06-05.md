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

## 6. 左侧菜单：更新目录

### 变更描述
- [Sidebar.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/components/Sidebar.vue)
  - 家务管理菜单下：📅 排班视图 → 📅 家庭日历
  - 家务管理菜单下新增：🚨 未办告警

### 涉及文件
- `client/src/components/Sidebar.vue`

---

## 7. 首页日历全面重构 + 待办显示执行人

### 变更描述
- [HomePage.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/HomePage.vue)
  - 日历默认显示为"近一月"视图（`calendarView` 默认值改为 `'month'`）
  - 月视图带星期头行、日期格子可显示任务数、分类着色标签、空日期图标装饰、周末/今天/非本月底色区分
  - 周视图按周翻页（`weekOffset`），标题 `M.D - M.D` 格式
  - 任务卡片边框改为浅灰（`border-gray-100`）
  - 今日待办列表增加"执行人"显示（`text-[10px] text-gray-400`）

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
  - 待办列表仿清单打卡风格：复选框完成/取消、暖色编辑按钮、执行人中文名、分类中文名、日期
  - 分页组件：每页50条，"X / Y"页码
  - 点击编辑按钮打开 `CreateDrawer` 复用编辑功能

### 涉及文件
- `server/src/routes/plan.js`
- `client/src/stores/plan.ts`
- `client/src/views/PlanDetail.vue`

---

## 9. 清单打卡分页全面重构 + 待办/全部任务切换 + 日期跳转

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js)
  - `GET /instances` 分页改为按实例数量（每页100条），从今天往后升序
  - 支持 `status=pending|all` 参数（待办/全部任务）
  - 支持 `date` 单日筛选模式
  - 返回 `total` 总数和 `has_more`
  - 新增 `date_stats` 字段返回每日期真实完成统计
- [task.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/stores/task.ts)
  - 新增 `loadInstancesByDate(date, status)` 方法
  - `loadInstancesPage` 支持 `status` 参数，返回 `PageResult`（含 `date_stats`）
  - 新增 `dateStats` 状态
- [ChoresChecklist.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresChecklist.vue)
  - 顶部新增【待办任务/全部任务】切换按钮组
  - 日期选择器改为 `<input type="date">` + 跳转按钮
  - `onMounted` 读取 `route.query.date` 参数，实现来自日历的跳转
  - 分页脚显示 `第 X/Y 页（共N条）`，100条/页
  - 切换待办/全部任务时保留日期筛选状态

### 涉及文件
- `server/src/routes/task.js`
- `client/src/stores/task.ts`
- `client/src/views/ChoresChecklist.vue`

---

## 10. 后端截止日期逻辑完善

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js)
  - `POST /templates`：请求体增加 `end_date` 字段解析，写入数据库
  - `regenerateFutureInstances` 修复：
    - 删除未来实例时仅删除未完成的，保留已完成的
    - 重新生成前检查每日每模板是否已有实例，存在则跳过
  - `PUT /templates/:id` 更新 `end_date` 时自动触发实例重算

### 涉及文件
- `server/src/routes/task.js`

---

## 11. 新增未办告警页面

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js) — 新增 `GET /tasks/overdue` 接口
  - 分页查询从昨天起往前的日期范围
  - 先查出有未完成任务的日期，再按日期查全部明细
  - 某日所有任务完成后该日自动消失
  - 返回 `total`（当前页范围天数）和 `all_total`（全部天数）
- [task.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/stores/task.ts) — 新增 `loadOverduePage` / `loadOverdueByDate`
- [ChoresOverdue.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresOverdue.vue)
  - 日期降序展示（昨天→前天→...）
  - 完成进度 + "⚠ 未完成"标记，未完成边框红色
  - 日期跳转筛选，按钮为【重置】
  - 勾选完成后自动刷新
- [index.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/router/index.ts) — 新增 `/chores/overdue` 路由
- [Sidebar.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/components/Sidebar.vue) — 🚨 未办告警菜单项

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
  - 面包屑左侧增加 `‹` 返回按钮
  - `onMounted` 增加 `taskStore.loadTemplates()`，修复编辑反显
  - 进度区域增加 `✅ X / Y` 完成数与未完成数显示

### 涉及文件
- `client/src/views/PlanDetail.vue`

---

## 13. 首页日历点击跳转清单打卡

### 变更描述
- [HomePage.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/HomePage.vue)
  - 新增 `clickDate(dateStr)` → `router.push(/chores/checklist?date=...)`
  - 日历区域所有日期格子绑定 `@click`
  - 跳转后清单打卡页读取查询参数进入日期筛选模式

### 涉及文件
- `client/src/views/HomePage.vue`

---

## 14. 家庭计划 status 中文化 + 添加任务状态

### 变更描述
- [PlanList.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/PlanList.vue) — status 中文化：`completed`→已完成，`pending`→待定，`in_progress`→进行中
- [PlanDetail.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/PlanDetail.vue) — 相同 status 中文化

### 涉及文件
- `client/src/views/PlanList.vue`
- `client/src/views/PlanDetail.vue`

---

## 15. 首页新增未办告警摘要区域

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js)
  - `GET /overdue` 新增 `all_total` 字段：全部有未完成任务的总天数（不受分页限制）
- [HomePage.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/HomePage.vue)
  - 心灵鸡汤卡片右侧新增未办告警摘要
  - 显示：**总未办数量**、**存在未办的天数**（all_total）、**昨日未办数量**
  - 格式：`🚨未办告警 | 206项 33天 · 昨日7项 ›`
  - 点击跳转到 `/chores/overdue`

### 涉及文件
- `server/src/routes/task.js`
- `client/src/views/HomePage.vue`

---

## 16. 种子数据脚本

### 变更描述
- [seed-data.mjs](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/seed-data.mjs)
  - 创建12个任务模板（每天、每N天、每周几天、一次性、每月等）
  - 生成5月+6月共340条每日实例（越近的日期完成率越低）
  - 创建4个家庭计划，部分任务关联到计划

### 涉及文件
- `server/src/seed-data.mjs`

---

## 17. 后端分页接口返回 `date_stats` 真实完成统计

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js) — `GET /instances` 新增 `date_stats`，每日期真实完成/总数统计（不受 status 筛选影响）
- [task.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/stores/task.ts) — `loadInstancesPage` 和 `loadInstancesByDate` 解析 `date_stats`
- [ChoresChecklist.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresChecklist.vue) — `getDateProgress` 优先使用 `taskStore.dateStats`

### 涉及文件
- `server/src/routes/task.js`
- `client/src/stores/task.ts`
- `client/src/views/ChoresChecklist.vue`

---

## 18. 创建/编辑任务抽屉 — 日期规则联动配置

### 变更描述
- [CreateDrawer.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/components/CreateDrawer.vue)
  - 日期规则选择与配置参数联动显示，根据不同的 `schedule_type` 显示不同的配置控件：
    - **每天** → "每 N 天"数字输入框（interval）
    - **每N天** → "每 N 周"数字输入框（interval）
    - **每周几天** → 周一~周日按钮组，可多选（days 数组）
    - **一次性** → 提示文字"在起始日期执行一次"
    - **每月** → "每月 N 号"数字输入框（day_of_month）
  - 编辑模式下从 `schedule_config` 反解析到对应控件值
  - 切换 `schedule_type` 时自动保存当前配置、加载新类型默认配置
  - 增加"任务状态"字段（启用/停用），对应 `is_active`
  - 保存时 `syncConfigToForm()` 将控件值写回 `schedule_config` JSON

### 涉及文件
- `client/src/components/CreateDrawer.vue`
