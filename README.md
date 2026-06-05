# 🏠 家庭管家 (Family Butler)

> 一款帮助家庭管理日常事务和计划的 Web 应用。温暖、温馨，像一个真正关心这个家庭的管家。

---

## 快速开始

```bash
# 启动后端（生产库）
cd server && npm run dev

# 另开终端，启动前端
cd client && npm run dev

# 打开浏览器
open http://localhost:5173
```

## 项目结构

```
每天-project/
├── client/              # Vue 3 前端代码
│   ├── src/
│   │   ├── api/         # API 封装（fetch）
│   │   ├── components/  # 公共组件
│   │   ├── router/      # 路由配置
│   │   ├── stores/      # Pinia 状态管理
│   │   ├── utils/       # 工具函数
│   │   └── views/       # 页面组件
│   ├── README.md        # 前端说明
│   └── package.json
│
├── server/              # Express 后端代码
│   ├── src/
│   │   ├── routes/      # 路由处理
│   │   ├── middleware/   # 中间件（审计、操作日志）
│   │   ├── db.js        # 数据库初始化
│   │   └── index.js     # 服务入口
│   ├── README.md        # 后端说明
│   └── package.json
│
├── docs/                # 项目文档（按阶段划分）
│   ├── 01-需求设计/      # 产品需求
│   ├── 02-UI设计/        # UI 设计规范 + 原型
│   ├── 03-技术架构/      # 技术选型 + 数据库设计
│   ├── 04-开发实现/      # 实现计划 + 变更记录
│   ├── 05-测试验证/      # 测试用例 + 测试指南
│   ├── 06-部署运维/      # 部署指南 + 双库管理
│   ├── ROADMAP.md        # 全局迭代路线图
│   └── README.md         # 文档索引
│
├── data/                # SQLite 数据库文件（git忽略）
├── .gitignore
└── package.json         # 根 workspace
```

## 页面一览

| 页面 | 路由 | 主要功能 |
|:-----|:-----|:---------|
| 🏠 首页 | `/` | 今日待办、倒计时、家庭日历、心灵鸡汤 |
| ✅ 清单打卡 | `/chores/checklist` | 任务分页、完成打卡、日期筛选 |
| 📅 家庭日历 | `/chores/calendar` | 月视图/周视图 |
| 🚨 未办告警 | `/chores/overdue` | 逾期未完成的任务 |
| 📋 家庭计划 | `/plans` | 计划列表、详情、进度 |
| ⚙️ 字典管理 | `/config/dict` | 分类/执行人维护 |

## 数据库模式

系统支持**双数据库模式**，通过环境变量切换：

| 模式 | 环境变量 | 数据库文件 | 用途 |
|:----|:---------|:-----------|:-----|
| 🏭 生产 | `DB_MODE=production`（默认） | `data/family-butler.db` | **日常使用** |
| 🧪 测试 | `DB_MODE=test` | `data/test-family-butler.db` | Bug 验证 |

```bash
# 生产（日常）
cd server && npm run dev

# 测试（修 Bug）
cd server && npm run dev:test
npm run seed   # 生成测试数据
npm run reset  # 清空 + 重新生成
```

## 文档导航

- [文档目录](docs/README.md) — 按生命周期组织
- [迭代路线图](docs/ROADMAP.md) — 版本规划
- [产品需求](docs/01-需求设计/产品需求文档.md) — 功能清单
- [UI 设计规范](docs/02-UI设计/设计规范.md) — 配色/布局/组件
- [技术选型](docs/03-技术架构/技术选型.md) — Tech Stack
- [变更记录](docs/04-开发实现/变更记录.md) — 优化/修复历史
- [部署与运维](docs/06-部署运维/部署与运维指南.md) — 启动/备份/运维

## 技术栈

| 层 | 技术 | 版本 |
|:--|:-----|:----:|
| 前端 | Vue 3 + Vite + Tailwind CSS 4 | ^3.4 |
| 后端 | Express + better-sqlite3 | ^4.18 |
| 数据库 | SQLite（WAL 模式） | — |
| 构建 | Vite 5 | ^5.0 |
