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
  - 铅笔 ✎ 编辑按钮样式从灰色改为暖色（`bg-amber-100 text-amber-600 hover:bg-amber-200`）
  - 移除了完成状态下切换为白色背景的样式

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
  - 日历默认显示"近一月"视图
  - 月视图：星期头行、任务数、分类着色标签、空日期装饰、周末/今天底纹
  - 周视图：按周翻页，标题 `M.D - M.D`
  - 今日待办列表增加"执行人"显示

### 涉及文件
- `client/src/views/HomePage.vue`

---

## 8. 计划详情页重构 + 新增分页实例接口

### 变更描述
- [plan.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/plan.js) — 新增 `GET /plans/:id/instances` 接口，`LEFT JOIN sys_dict` 取执行人中文名
- [plan.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/stores/plan.ts) — 新增 `planInstances` 状态和 `loadPlanInstances`
- [PlanDetail.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/PlanDetail.vue) — 修复进度条、仿清单风格、分页50条/页

### 涉及文件
- `server/src/routes/plan.js`、`client/src/stores/plan.ts`、`client/src/views/PlanDetail.vue`

---

## 9. 清单打卡分页全面重构 + 待办/全部切换 + 日期跳转

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js) — 分页100条/页、status/date 筛选、date_stats
- [task.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/stores/task.ts) — 新增 `loadInstancesByDate`、`dateStats`
- [ChoresChecklist.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresChecklist.vue) — 待办/全部切换、日期跳转、分页脚

### 涉及文件
- `server/src/routes/task.js`、`client/src/stores/task.ts`、`client/src/views/ChoresChecklist.vue`

---

## 10. 后端截止日期逻辑完善

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js) — `end_date` 字段解析、`regenerateFutureInstances` 仅删未完成未来实例、PUT 触发重算

### 涉及文件
- `server/src/routes/task.js`

---

## 11. 新增未办告警页面

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js) — 新增 `GET /tasks/overdue` 接口，返回 `total`/`all_total`
- [ChoresOverdue.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresOverdue.vue) — 新建页面，日期降序、完成进度、日期跳转
- [index.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/router/index.ts) — 新增 `/chores/overdue` 路由
- [Sidebar.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/components/Sidebar.vue) — 🚨 未办告警菜单项

### 涉及文件
- `server/src/routes/task.js`、`client/src/views/ChoresOverdue.vue`、`client/src/router/index.ts`、`client/src/components/Sidebar.vue`

---

## 12. 计划详情页修复 & 优化

### 变更描述
- [PlanDetail.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/PlanDetail.vue) — 返回按钮、编辑回填、进度 `✅ X / Y`

### 涉及文件
- `client/src/views/PlanDetail.vue`

---

## 13. 首页日历点击跳转清单打卡

### 变更描述
- [HomePage.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/HomePage.vue) — `clickDate(dateStr)` 绑定日历格子

### 涉及文件
- `client/src/views/HomePage.vue`

---

## 14. 家庭计划 status 中文化 + 任务状态

### 变更描述
- [PlanList.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/PlanList.vue) — status 中文化
- [PlanDetail.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/PlanDetail.vue) — 相同

### 涉及文件
- `client/src/views/PlanList.vue`、`client/src/views/PlanDetail.vue`

---

## 15. 首页新增未办告警摘要区域

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js) — `GET /overdue` 新增 `all_total`
- [HomePage.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/HomePage.vue) — 心灵鸡汤卡片右侧摘要

### 涉及文件
- `server/src/routes/task.js`、`client/src/views/HomePage.vue`

---

## 16. 种子数据脚本

### 变更描述
- [seed-data.mjs](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/seed-data.mjs) — 12个模板、340条实例、4个计划

### 涉及文件
- `server/src/seed-data.mjs`

---

## 17. 后端分页接口返回 `date_stats` 真实完成统计

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js) — `date_stats` 不受 status 筛选影响
- [task.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/stores/task.ts) — 解析 `date_stats`
- [ChoresChecklist.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresChecklist.vue)

---

## 18. 创建/编辑任务抽屉 — 日期规则联动配置

### 变更描述
- [CreateDrawer.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/components/CreateDrawer.vue)
  - 日期规则选择与配置参数联动显示：每天→间隔天数、每N天→每N周、每周几天→勾选星期、一次性→提示、每月→几号
  - 编辑模式从 `schedule_config` 反解析
  - 新增"任务状态"启用/停用

### 涉及文件
- `client/src/components/CreateDrawer.vue`

---

## 19. 停用任务的处理 + 已停用标记

### 变更描述
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js)
  - `status=all` 时去掉 `t.is_active=1` 过滤，显示停用任务
  - 查询返回 `t.is_active` 字段
- [ChoresChecklist.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresChecklist.vue) — 红色 `已停用` 标记
- [HomePage.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/HomePage.vue) — 今日待办列表显示停用任务 + 标记

### 涉及文件
- `server/src/routes/task.js`、`client/src/views/ChoresChecklist.vue`、`client/src/views/HomePage.vue`、`client/src/stores/task.ts`

---

## 20. 日程标签中文反显（每周一三五等）

### 变更描述
- 新建 [schedule-label.ts](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/utils/schedule-label.ts) — `formatScheduleLabel(type, configStr)`
  - 每天→"每天"/"每N天"、每N周→"每N周"、每周几天→"每周一三五"、一次性→"一次性"、每月→"每月N号"
- [ChoresChecklist.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresChecklist.vue) — 改用 `formatScheduleLabel`
- [ChoresOverdue.vue](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client/src/views/ChoresOverdue.vue) — 同上
- 后端所有实例查询 SQL 新增 `t.schedule_config` 字段返回

### 涉及文件
- `client/src/utils/schedule-label.ts`、`client/src/views/ChoresChecklist.vue`、`client/src/views/ChoresOverdue.vue`、`server/src/routes/task.js`

---

## 21. 创建系统操作日志表 `sys_operation_log`

### 变更描述
- [db.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/db.js) — 新增 `sys_operation_log` 表 + 3个索引
- 新建 [operation-log.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/middleware/operation-log.js)
- [task.js](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server/src/routes/task.js)
  - POST/PUT/DELETE 任务模板 + PATCH 实例完成/取消 → 写操作日志
  - PUT handler 修复：catch 加 `console.error` 和错误详情
  - DELETE handler 修复：增加存在性检查
  - `regenerateFutureInstances` 修复：起始日期改晚时删除中间日期未完成实例

### 涉及文件
- `server/src/db.js`、`server/src/middleware/operation-log.js`、`server/src/routes/task.js`、`client/src/stores/task.ts`
