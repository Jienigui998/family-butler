# 后端 — 家庭管家

> Express + better-sqlite3 + SQLite

---

## 目录结构

```
server/src/
├── index.js               # Express 入口
├── db.js                  # SQLite 连接 + 建表（含6张表）
├── middleware/
│   ├── audit.js           # 审计中间件（解析 X-User-Id/Name）
│   └── operation-log.js   # 操作日志写入工具
├── routes/
│   ├── index.js           # 路由汇总
│   ├── dict.js            # 字典管理
│   ├── task.js            # 核心业务（模板/实例/日历/告警）
│   └── plan.js            # 家庭计划
├── seed-data.mjs          # 种子数据（仅测试库）
├── cleanup-db.mjs         # 清理数据（仅测试库）
└── test-api.mjs           # API 集成测试
```

## 启动

```bash
cd server
npm install

# 生产（日常使用）
npm run dev

# 测试（Bug 验证）
npm run dev:test
npm run seed     # 生成测试数据
npm run reset    # 清空 + 重新生成
```

## NPM Scripts

| 命令 | 说明 |
|:-----|:------|
| `npm run dev` | 生产模式（watch） |
| `npm run start` | 生产模式 |
| `npm run dev:test` | 测试模式（watch） |
| `npm run start:test` | 测试模式 |
| `npm run seed` | 生成测试数据（仅测试库） |
| `npm run clean` | 清理测试数据（仅测试库） |
| `npm run reset` | 清空 + 重新生成测试数据 |
| `npm test` | 运行 API 集成测试 |

## 数据库

| 模式 | 文件 |
|:----|:-----|
| 生产 | `data/family-butler.db` |
| 测试 | `data/test-family-butler.db` |

## API 接口

| 路由 | 方法 | 说明 |
|:-----|:----:|:-----|
| `/api/dict/*` | GET/POST/PUT/DELETE | 字典管理 |
| `/api/tasks/templates` | GET/POST/PUT/DELETE | 任务模板 CRUD |
| `/api/tasks/instances` | GET | 实例列表（分页/日期/状态筛选） |
| `/api/tasks/instances/:id/toggle` | PATCH | 切换完成状态 |
| `/api/tasks/instances/:id/skip` | PATCH | 跳过实例 |
| `/api/tasks/calendar` | GET | 月度日历 |
| `/api/tasks/today-summary` | GET | 今日概览 |
| `/api/tasks/important` | GET | 重要提醒 |
| `/api/tasks/overdue` | GET | 未办告警 |
| `/api/plans` | GET/POST/PUT/DELETE | 计划 CRUD |
| `/api/plans/:id/instances` | GET | 计划关联实例 |
