# 前端 — 家庭管家

> Vue 3 + TypeScript + Vite + Tailwind CSS 4

---

## 目录结构

```
client/src/
├── api/
│   └── index.ts           # fetch 封装（认证头、日期工具）
├── utils/
│   └── schedule-label.ts  # 日程标签中文格式化
├── components/
│   ├── CreateDrawer.vue   # 创建/编辑任务抽屉
│   ├── FAB.vue            # 浮动创建按钮
│   └── Sidebar.vue        # 左侧导航
├── router/
│   └── index.ts           # 路由配置（8个路由）
├── stores/
│   ├── dict.ts            # 字典（分类/执行人）
│   ├── plan.ts            # 家庭计划
│   └── task.ts            # 任务模板/实例
├── views/
│   ├── HomePage.vue       # 首页
│   ├── ChoresChecklist.vue # 清单打卡
│   ├── ChoresCalendar.vue # 家庭日历
│   ├── ChoresOverdue.vue  # 未办告警
│   ├── ChoresPage.vue     # 家务管理父路由
│   ├── PlanList.vue       # 计划列表
│   ├── PlanDetail.vue     # 计划详情
│   ├── GlobalCalendar.vue # 日历（预留）
│   └── DictManage.vue     # 字典管理
├── App.vue                # 根组件
├── main.ts                # 入口
└── style.css              # 全局样式
```

## 启动

```bash
cd client
npm install
npm run dev    # → http://localhost:5173
```

## 关键约定

- 使用 Vue 3 Composition API + `<script setup>`
- 状态管理全部通过 Pinia stores
- 样式使用 Tailwind CSS v4（`@import "tailwindcss"`）
- 接口调用通过 `src/api/index.ts` 封装的 fetch 方法
- **不写注释**，代码即文档
