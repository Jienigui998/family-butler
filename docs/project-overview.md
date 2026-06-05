# 每天-project — 家庭管家系统

> 项目整体说明文档
> 最后更新：2026-06-05

---

## 一、项目概述

家庭管家系统（Family Butler），是一款面向家庭日常管理的 Web 应用。支持**任务创建与打卡、日历视图、家庭计划、未办告警**等核心功能。

---

## 二、技术栈

### 前端（client/）
| 技术 | 版本 | 用途 |
|------|------|------|
| Vue 3 | ^3.4.0 | 前端框架（Composition API + `<script setup>`） |
| Vue Router 4 | ^4.3.0 | 前端路由 |
| Pinia | ^2.1.0 | 状态管理 |
| Vite 5 | ^5.0.0 | 构建工具 |
| Tailwind CSS 4 | ^4.0.0 | CSS 工具类框架（通过 `@tailwindcss/vite` 插件） |
| TypeScript | ^5.3.0 | 类型检查 |

### 后端（server/）
| 技术 | 版本 | 用途 |
|------|------|------|
| Express | ^4.18.2 | HTTP 服务框架 |
| better-sqlite3 | ^12.0.0 | SQLite 数据库（同步 API） |
| uuid | ^9.0.0 | 主键生成 |

### 开发工具
- Node.js (ESM, `"type": "module"`)
- Vite 代理 `/api` → `localhost:3001`
- 双数据库模式：`DB_MODE` 环境变量切换（默认生产）

---

## 三、项目结构

```
每天-project/
├── client/                          # 前端
│   ├── src/
│   │   ├── api/
│   │   │   └── index.ts             # fetch 封装（认证头、日期工具函数）
│   │   ├── utils/
│   │   │   └── schedule-label.ts    # 日程标签中文格式化（每周一三五等）
│   │   ├── components/
│   │   │   ├── CreateDrawer.vue     # 创建/编辑任务抽屉
│   │   │   ├── FAB.vue              # 首页悬浮创建按钮
│   │   │   └── Sidebar.vue          # 左侧导航菜单
│   │   ├── router/
│   │   │   └── index.ts             # 路由配置
│   │   ├── stores/
│   │   │   ├── dict.ts              # 字典（分类/执行人）
│   │   │   ├── plan.ts              # 家庭计划
│   │   │   └── task.ts              # 任务模板/实例
│   │   ├── views/
│   │   │   ├── HomePage.vue         # 首页（今日待办+日历+未办告警）
│   │   │   ├── ChoresChecklist.vue  # 清单打卡（分页/日期筛选）
│   │   │   ├── ChoresCalendar.vue   # 家庭日历（月视图）
│   │   │   ├── ChoresOverdue.vue    # 未办告警（新增）
│   │   │   ├── ChoresPage.vue       # 家务管理父路由
│   │   │   ├── PlanList.vue         # 家庭计划列表
│   │   │   ├── PlanDetail.vue       # 计划详情（关联待办）
│   │   │   ├── GlobalCalendar.vue   # 日历（预留）
│   │   │   └── DictManage.vue       # 字典管理
│   │   ├── App.vue                  # 根组件（Sidebar + router-view）
│   │   ├── main.ts                  # 入口
│   │   └── style.css                # 全局样式
│   ├── index.html
│   ├── vite.config.ts               # Vite 配置（Tailwind + 代理）
│   └── package.json
│
├── server/                          # 后端
│   ├── src/
│   │   ├── routes/
│   │   │   ├── index.js             # 路由汇总
│   │   │   ├── dict.js              # 字典 CRUD
│   │   │   ├── task.js              # 任务模板/实例/日历/未办告警
│   │   │   └── plan.js              # 家庭计划 CRUD + 实例查询
│   │   ├── middleware/
│   │   │   └── audit.js             # 审计中间件（X-User-Id/Name）
│   │   ├── operation-log.js         # 操作日志写入工具函数
│   │   ├── db.js                    # SQLite 数据库初始化（含6张表）
│   │   ├── index.js                 # 服务入口（Express）
│   │   ├── seed-data.mjs            # 测试数据生成脚本
│   │   ├── cleanup-db.mjs           # 数据库清理脚本
│   │   └── test-api.mjs             # API 集成测试
│   └── package.json
│
├── docs/
│   ├── optimization-record-2026-06-05.md  # 优化/修复记录（17节）
│   ├── git-backup-record.md               # Git 备份记录
│   ├── design-overdue-card.html           # 未办告警卡片设计稿
│   └── superpowers/                       # 前期设计文档
│
├── .gitignore
└── package.json                     # 根 workspace
```

---

## 四、路由结构

| 路径 | 名称 | 组件 | 说明 |
|------|------|------|------|
| `/` | home | HomePage.vue | 首页 |
| `/chores/checklist` | chores-checklist | ChoresChecklist.vue | 清单打卡 |
| `/chores/calendar` | chores-calendar | ChoresCalendar.vue | 家庭日历 |
| `/chores/overdue` | chores-overdue | ChoresOverdue.vue | 未办告警 |
| `/plans` | plans | PlanList.vue | 家庭计划列表 |
| `/plans/:id` | plan-detail | PlanDetail.vue | 计划详情 |
| `/calendar` | calendar | GlobalCalendar.vue | 日历（预留） |
| `/config/dict` | dict | DictManage.vue | 字典管理 |

---

## 五、API 接口

### 字典
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/dict/types` | 字典类型列表 |
| GET | `/api/dict` | 字典项列表 |
| GET | `/api/dict/:type` | 按类型查询字典 |
| POST | `/api/dict` | 创建字典项 |
| PUT | `/api/dict/:id` | 更新字典项 |
| DELETE | `/api/dict/:id` | 删除字典项 |

### 任务模板
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/tasks/templates` | 模板列表（含今日完成统计） |
| POST | `/api/tasks/templates` | 创建模板（自动生成实例） |
| PUT | `/api/tasks/templates/:id` | 更新模板（触发实例重算） |
| DELETE | `/api/tasks/templates/:id` | 删除模板（支持保留/删除历史） |

### 任务实例
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/tasks/instances` | 实例列表（分页 100条/页，支持 status/date 筛选） |
| GET | `/api/tasks/instances?date=YYYY-MM-DD` | 单日实例 |
| PATCH | `/api/tasks/instances/:id/toggle` | 切换完成状态 |
| PATCH | `/api/tasks/instances/:id/skip` | 跳过实例 |

### 日历与统计
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/tasks/calendar` | 按月查询日历数据 |
| GET | `/api/tasks/today-summary` | 今日概览 |
| GET | `/api/tasks/important` | 重要提醒（含倒计时） |
| GET | `/api/tasks/overdue` | 未办告警（分页，只显示有未完成的日期） |

### 家庭计划
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/plans` | 计划列表（含任务统计） |
| GET | `/api/plans/:id` | 计划详情 |
| GET | `/api/plans/:id/instances` | 计划关联实例（分页 50条/页） |
| POST | `/api/plans` | 创建计划 |
| PUT | `/api/plans/:id` | 更新计划 |
| DELETE | `/api/plans/:id` | 删除计划 |

---

## 六、数据库表结构

### task_template（任务模板）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT PK | UUID |
| name | TEXT | 任务名称 |
| description | TEXT | 描述 |
| assignee | TEXT | 执行人（dict_id） |
| category | TEXT | 分类（dict_id） |
| is_important | INT | 重要提醒（0/1） |
| plan_id | TEXT | 关联家庭计划ID |
| schedule_type | TEXT | daily/weekly_n/weekly_days/once/monthly |
| schedule_config | TEXT | JSON 配置 |
| start_date | TEXT | 起始日期 |
| end_date | TEXT | 截止日期（可为 NULL） |
| preferred_time | TEXT | 约定时间 HH:MM |
| is_active | INT | 是否启用 |
| created_by_id/name | TEXT | 审计字段 |
| updated_by_id/name | TEXT | 审计字段 |
| created_at/updated_at | TEXT | 时间戳 |

### task_daily_instance（每日实例）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT PK | UUID |
| template_id | TEXT FK | 关联模板 |
| instance_date | TEXT | 实例日期 |
| is_completed | INT | 是否完成 |
| completed_at | TEXT | 完成时间 ISO |
| skipped | INT | 是否跳过 |
| created_by_id/name | TEXT | 审计字段 |
| updated_by_id/name | TEXT | 审计字段 |
| created_at/updated_at | TEXT | 时间戳 |

### family_plan（家庭计划）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT PK | UUID |
| name | TEXT | 计划名称 |
| description | TEXT | 说明 |
| due_date | TEXT | 截止日期 |
| status | TEXT | in_progress/completed/pending |
| created_by_id/name | TEXT | 审计字段 |
| updated_by_id/name | TEXT | 审计字段 |

### sys_dict（字典）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT PK | UUID |
| dict_type | TEXT | 字典类型（assignee/task_category） |
| dict_id | TEXT | 字典标识 |
| dict_name | TEXT | 字典名称（中文） |
| sort_order | INT | 排序 |
| is_enabled | INT | 启用状态 |

### sys_operation_log（操作日志）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT PK | UUID |
| operation_type | TEXT | 操作类型（create/update/delete） |
| entity_type | TEXT | 实体类型（task_template/task_daily_instance） |
| entity_id | TEXT | 实体ID |
| summary | TEXT | 操作摘要 |
| detail | TEXT | 详细内容（JSON） |
| result | TEXT | 结果（success/failure） |
| user_id | TEXT | 操作人ID |
| user_name | TEXT | 操作人名称 |
| created_at | TEXT | 时间戳 |

---

## 七、核心业务逻辑

### 任务实例生成规则
- 创建/更新模板时自动调用 `generateInstanceDates()`
- 起始日期 `start_date` → 截止日期 `end_date`（或未来90天）
- 支持周期：每天/每N天/每周几天/每N周/每月/一次性
- 更新规则表时调用 `regenerateFutureInstances()`：
  - **保留**已完成的实例
  - **删除**未完成的未来实例
  - 按新规则**重新生成**未来实例（去重）

### 分页规则
- **清单打卡**：每页100条，从今天往后升序
- **未办告警**：每页10天，从昨天往前降序
- **计划详情**：每页50条

### 未办告警逻辑
- 只显示**有未完成任务**的日期
- 勾选某日所有任务完成后，该日自动消失
- 首页摘要显示：总未办数量、总天数、昨日未办数

---

## 八、本地开发

### 数据库模式

系统支持双数据库模式，通过 `DB_MODE` 环境变量切换：

| 模式 | 环境变量 | 数据库文件 | 用途 |
|------|---------|-----------|------|
| **生产** | `DB_MODE=production`（默认） | `data/family-butler.db` | 正式使用 |
| **测试** | `DB_MODE=test` | `data/test-family-butler.db` | Bug修复验证 |

```bash
# 启动生产服务器（日常使用）
cd server
npm run dev          # 或 npm start

# 启动测试服务器（Bug修复验证）
cd server
npm run dev:test     # 或 npm run start:test

# 生成测试数据（仅限测试库）
cd server
npm run seed         # 等价于 DB_MODE=test node src/seed-data.mjs

# 清理测试数据
cd server
npm run clean

# 重置测试数据（清理+重新生成）
cd server
npm run reset

# 运行测试
cd server
npm test
```

> ⚠️ `seed`、`clean`、`reset` 脚本内部做了安全检查，拒绝在生产数据库上执行。
> 前后端通过同一个 http://localhost:3001 通信，只需切换后端启动命令即可切换数据库。

### 启动方式

```bash
# 启动后端
cd server
npm start          # 或 npm run dev（watch模式）

# 启动前端（需后端已启动）
cd client
npm run dev        # Vite dev server → http://localhost:5173

# Git 备份参考
cd 每天-project
git log --oneline                          # 查看历史
git tag v0.2 -m "版本描述"                 # 打标签
```

---

## 九、设计规范

- **主色调**：琥珀色系（amber-400 #f59e0b）暖调
- **背景**：米黄色（#f8f4e8）
- **文字**：棕色（#57534e）
- **强调色**：绿（完成）、红（未办告警/未完成）、粉/蓝/紫（分类标签）
- **字体**：系统默认无衬线
- **组件风格**：圆角（rounded-lg/xl）、柔和阴影、渐变卡片
