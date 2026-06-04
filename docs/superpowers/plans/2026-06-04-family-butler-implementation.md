# 家庭管家 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建家庭管家 Web 应用，包含家务管理（清单打卡+排班日历）、家庭计划、日历全局视图、字典管理功能

**Architecture:** 前后端分离架构。前端 Vue 3 + Vite + Tailwind CSS v4，后端 Express + better-sqlite3，RESTful JSON API。采用 task_template + task_daily_instance 主表明细模式管理周期任务。

**Tech Stack:**
- Frontend: Vue 3 + TypeScript + Vite + Tailwind CSS v4 + Vue Router + Pinia
- Backend: Node.js + Express + better-sqlite3 + uuid
- Database: SQLite (文件型，无需安装数据库服务器)

---

### Task 1: 项目初始化 & 基础结构

**Files:**
- Create: `package.json` (根目录 monorepo)
- Create: `server/package.json`
- Create: `server/src/index.js`
- Create: `server/src/db.js`
- Create: `server/src/middleware/audit.js`
- Create: `server/src/routes/index.js`
- Create: `client/package.json`
- Create: `client/vite.config.ts`
- Create: `client/tsconfig.json`
- Create: `client/index.html`
- Create: `client/src/main.ts`
- Create: `client/src/App.vue`
- Create: `client/src/style.css`
- Create: `client/tailwind.config.js` (or v4 CSS-based config)
- Create: `client/postcss.config.js`

- [ ] **Step 1: 创建根目录 package.json**

```json
{
  "name": "family-butler",
  "private": true,
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:server": "cd server && npm run dev",
    "dev:client": "cd client && npm run dev",
    "install:all": "cd server && npm install && cd ../client && npm install"
  },
  "devDependencies": {
    "concurrently": "^8.2.0"
  }
}
```

- [ ] **Step 2: 创建 server/package.json**

```json
{
  "name": "family-butler-server",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "node --watch src/index.js",
    "start": "node src/index.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "better-sqlite3": "^11.0.0",
    "uuid": "^9.0.0",
    "cors": "^2.8.5"
  }
}
```

- [ ] **Step 3: 创建 server/src/db.js — 数据库初始化**

```javascript
import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../../data/family-butler.db');

// 确保 data 目录存在
import fs from 'fs';
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS sys_dict (
      id TEXT PRIMARY KEY,
      dict_type TEXT NOT NULL,
      dict_id TEXT NOT NULL,
      dict_name TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0,
      is_enabled INTEGER DEFAULT 1,
      created_by_id TEXT,
      created_by_name TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_by_id TEXT,
      updated_by_name TEXT,
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(dict_type, dict_id)
    );

    CREATE TABLE IF NOT EXISTS family_plan (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      due_date TEXT,
      status TEXT DEFAULT 'in_progress',
      created_by_id TEXT,
      created_by_name TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_by_id TEXT,
      updated_by_name TEXT,
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS task_template (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      assignee TEXT NOT NULL,
      category TEXT NOT NULL,
      is_important INTEGER DEFAULT 0,
      plan_id TEXT,
      schedule_type TEXT NOT NULL DEFAULT 'daily',
      schedule_config TEXT NOT NULL DEFAULT '{}',
      start_date TEXT NOT NULL,
      end_date TEXT,
      preferred_time TEXT NOT NULL DEFAULT '09:00',
      is_active INTEGER DEFAULT 1,
      created_by_id TEXT,
      created_by_name TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_by_id TEXT,
      updated_by_name TEXT,
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (plan_id) REFERENCES family_plan(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS task_daily_instance (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL,
      instance_date TEXT NOT NULL,
      is_completed INTEGER DEFAULT 0,
      completed_at TEXT,
      skipped INTEGER DEFAULT 0,
      created_by_id TEXT,
      created_by_name TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_by_id TEXT,
      updated_by_name TEXT,
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (template_id) REFERENCES task_template(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_task_instance_date ON task_daily_instance(instance_date);
    CREATE INDEX IF NOT EXISTS idx_task_instance_template ON task_daily_instance(template_id);
    CREATE INDEX IF NOT EXISTS idx_task_template_plan ON task_template(plan_id);
    CREATE INDEX IF NOT EXISTS idx_sys_dict_type ON sys_dict(dict_type);
  `);

  // 插入默认字典数据
  const dictCount = db.prepare('SELECT COUNT(*) as count FROM sys_dict').get();
  if (dictCount.count === 0) {
    const insertDict = db.prepare(
      'INSERT INTO sys_dict (id, dict_type, dict_id, dict_name, sort_order) VALUES (?, ?, ?, ?, ?)'
    );
    const dicts = [
      [uuidv4(), 'task_category', 'cat_kitchen', '🍳 厨房', 1],
      [uuidv4(), 'task_category', 'cat_clean', '🧹 清洁', 2],
      [uuidv4(), 'task_category', 'cat_bedroom', '🛏️ 卧室', 3],
      [uuidv4(), 'task_category', 'cat_laundry', '🧺 洗衣', 4],
      [uuidv4(), 'task_category', 'cat_garden', '🪴 花园', 5],
      [uuidv4(), 'task_category', 'cat_pet', '🐾 宠物', 6],
      [uuidv4(), 'assignee', 'person_mom', '👩 妈妈', 1],
      [uuidv4(), 'assignee', 'person_dad', '👨 爸爸', 2],
      [uuidv4(), 'assignee', 'person_daughter', '👧 女儿', 3],
    ];
    const insertMany = db.transaction((items) => {
      for (const item of items) {
        insertDict.run(...item);
      }
    });
    insertMany(dicts);
  }
}

export default db;
```

- [ ] **Step 4: 创建 server/src/middleware/audit.js — 审计中间件**

```javascript
export function auditMiddleware(req, res, next) {
  req.audit = {
    userId: req.headers['x-user-id'] || 'system',
    userName: req.headers['x-user-name'] || '系统',
  };
  next();
}
```

- [ ] **Step 5: 创建 server/src/routes/index.js — API 路由汇总**

```javascript
import { Router } from 'express';
import dictRoutes from './dict.js';
import taskRoutes from './task.js';
import planRoutes from './plan.js';

const router = Router();
router.use('/dict', dictRoutes);
router.use('/tasks', taskRoutes);
router.use('/plans', planRoutes);

export default router;
```

- [ ] **Step 6: 创建 server/src/index.js — Express 入口**

```javascript
import express from 'express';
import cors from 'cors';
import { initDB } from './db.js';
import { auditMiddleware } from './middleware/audit.js';
import routes from './routes/index.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(auditMiddleware);

initDB();

app.use('/api', routes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

- [ ] **Step 7: 创建 client/package.json**

```json
{
  "name": "family-butler-client",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "vue-router": "^4.3.0",
    "pinia": "^2.1.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "vite": "^5.0.0",
    "typescript": "^5.3.0",
    "vue-tsc": "^2.0.0",
    "tailwindcss": "^4.0.0",
    "@tailwindcss/vite": "^4.0.0"
  }
}
```

- [ ] **Step 8: 创建 client/vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
})
```

- [ ] **Step 9: 创建 client/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@/*": ["./src/*"]
    },
    "baseUrl": "."
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue", "src/vite-env.d.ts"]
}
```

- [ ] **Step 10: 创建 client/index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>🏠 家庭管家</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.ts"></script>
</body>
</html>
```

- [ ] **Step 11: 创建 client/src/style.css — Tailwind v4 + 自定义样式**

```css
@import "tailwindcss";

@theme {
  --color-primary: #fbbf24;
  --color-primary-dark: #f59e0b;
  --color-accent: #fb923c;
  --color-secondary: #2dd4bf;
  --color-bg: #f8f4e8;
  --color-card: #ffffff;
  --color-text: #57534e;
  --color-text-light: #a8a29e;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: var(--color-bg);
  color: var(--color-text);
}

* {
  box-sizing: border-box;
}
```

- [ ] **Step 12: 创建 client/src/main.ts**

```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
```

- [ ] **Step 13: 创建 client/src/vite-env.d.ts**

```typescript
/// <reference types="vite/client" />
```

- [ ] **Step 14: 创建 client/src/App.vue — 根组件（带侧边栏布局）**

```vue
<script setup lang="ts">
import Sidebar from './components/Sidebar.vue'
</script>

<template>
  <div class="flex h-screen">
    <Sidebar />
    <main class="flex-1 overflow-auto">
      <router-view />
    </main>
  </div>
</template>
```

- [ ] **Step 15: 创建 client/src/router/index.ts**

```typescript
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('../views/HomePage.vue') },
    { path: '/chores', name: 'chores', component: () => import('../views/ChoresPage.vue'), children: [
      { path: 'checklist', name: 'chores-checklist', component: () => import('../views/ChoresChecklist.vue') },
      { path: 'calendar', name: 'chores-calendar', component: () => import('../views/ChoresCalendar.vue') },
    ]},
    { path: '/plans', name: 'plans', component: () => import('../views/PlanList.vue') },
    { path: '/plans/:id', name: 'plan-detail', component: () => import('../views/PlanDetail.vue') },
    { path: '/calendar', name: 'calendar', component: () => import('../views/GlobalCalendar.vue') },
    { path: '/config/dict', name: 'dict', component: () => import('../views/DictManage.vue') },
  ]
})

export default router
```

- [ ] **Step 16: 创建 client/src/components/Sidebar.vue**

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const expandedMenus = ref<string[]>(['chores'])

function isActive(path: string) {
  return route.path === path || route.path.startsWith(path + '/')
}

function toggleExpand(key: string) {
  const idx = expandedMenus.value.indexOf(key)
  if (idx >= 0) expandedMenus.value.splice(idx, 1)
  else expandedMenus.value.push(key)
}

function navigate(path: string) {
  router.push(path)
}
</script>

<template>
  <aside class="w-48 bg-white border-r border-gray-200 p-2 flex flex-col shrink-0">
    <div
      class="p-2 cursor-pointer rounded-lg mb-1 flex items-center gap-2"
      :class="isActive('/') ? 'bg-amber-100 text-amber-800 font-medium' : 'text-gray-400 hover:bg-gray-50'"
      @click="navigate('/')"
    >
      <span>🏠</span>
      <span class="text-sm">首页</span>
    </div>

    <div>
      <div
        class="p-2 cursor-pointer rounded-lg mb-1 flex items-center gap-2"
        :class="isActive('/chores') ? 'bg-amber-100 text-amber-800 font-medium' : 'text-gray-400 hover:bg-gray-50'"
        @click="toggleExpand('chores')"
      >
        <span>🧹</span>
        <span class="text-sm flex-1">家务管理</span>
        <span class="text-xs" :class="expandedMenus.includes('chores') ? 'rotate-180' : ''">▾</span>
      </div>
      <div v-if="expandedMenus.includes('chores')" class="pl-6 flex flex-col gap-0.5 mb-1">
        <div
          class="px-2 py-1.5 rounded-md text-xs cursor-pointer"
          :class="route.path === '/chores/checklist' ? 'bg-amber-400 text-white font-medium' : 'text-gray-400 hover:text-gray-600'"
          @click="navigate('/chores/checklist')"
        >📋 清单打卡</div>
        <div
          class="px-2 py-1.5 rounded-md text-xs cursor-pointer"
          :class="route.path === '/chores/calendar' ? 'bg-amber-400 text-white font-medium' : 'text-gray-400 hover:text-gray-600'"
          @click="navigate('/chores/calendar')"
        >📅 排班视图</div>
      </div>
    </div>

    <div
      class="p-2 cursor-pointer rounded-lg mb-1 flex items-center gap-2"
      :class="isActive('/plans') ? 'bg-amber-100 text-amber-800 font-medium' : 'text-gray-400 hover:bg-gray-50'"
      @click="navigate('/plans')"
    >
      <span>📋</span>
      <span class="text-sm">家庭计划</span>
    </div>

    <div
      class="p-2 cursor-pointer rounded-lg mb-1 flex items-center gap-2"
      :class="isActive('/calendar') ? 'bg-amber-100 text-amber-800 font-medium' : 'text-gray-400 hover:bg-gray-50'"
      @click="navigate('/calendar')"
    >
      <span>📅</span>
      <span class="text-sm">日历</span>
    </div>

    <div class="border-t border-gray-100 mt-auto pt-2">
      <div
        class="p-2 cursor-pointer rounded-lg mb-1 flex items-center gap-2"
        :class="isActive('/config') ? 'bg-amber-100 text-amber-800 font-medium' : 'text-gray-400 hover:bg-gray-50'"
        @click="toggleExpand('config')"
      >
        <span>⚙️</span>
        <span class="text-sm flex-1">配置</span>
        <span class="text-xs" :class="expandedMenus.includes('config') ? 'rotate-180' : ''">▾</span>
      </div>
      <div v-if="expandedMenus.includes('config')" class="pl-6 flex flex-col gap-0.5">
        <div
          class="px-2 py-1.5 rounded-md text-xs cursor-pointer"
          :class="route.path === '/config/dict' ? 'bg-amber-400 text-white font-medium' : 'text-gray-400 hover:text-gray-600'"
          @click="navigate('/config/dict')"
        >📖 字典管理</div>
      </div>
    </div>
  </aside>
</template>
```

---

### Task 2: 后端 API — 字典管理

**Files:**
- Create: `server/src/routes/dict.js`
- Test: (manual via curl/浏览器)

- [ ] **Step 1: 创建 server/src/routes/dict.js**

```javascript
import { Router } from 'express';
import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// 获取字典类型列表
router.get('/types', (req, res) => {
  const types = db.prepare('SELECT DISTINCT dict_type FROM sys_dict ORDER BY dict_type').all();
  res.json({ data: types.map(t => t.dict_type) });
});

// 按类型获取字典项
router.get('/:type', (req, res) => {
  const items = db.prepare(
    'SELECT * FROM sys_dict WHERE dict_type = ? AND is_enabled = 1 ORDER BY sort_order'
  ).all(req.params.type);
  res.json({ data: items });
});

// 获取所有字典项（含禁用）
router.get('/', (req, res) => {
  const items = db.prepare('SELECT * FROM sys_dict ORDER BY dict_type, sort_order').all();
  res.json({ data: items });
});

// 创建字典项
router.post('/', (req, res) => {
  const { dict_type, dict_id, dict_name, sort_order = 0 } = req.body;
  if (!dict_type || !dict_id || !dict_name) {
    return res.status(400).json({ error: '缺少必填字段' });
  }
  const id = uuidv4();
  db.prepare(`
    INSERT INTO sys_dict (id, dict_type, dict_id, dict_name, sort_order,
      created_by_id, created_by_name, updated_by_id, updated_by_name)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, dict_type, dict_id, dict_name, sort_order,
    req.audit.userId, req.audit.userName, req.audit.userId, req.audit.userName);
  res.json({ data: { id, dict_type, dict_id, dict_name, sort_order } });
});

// 更新字典项
router.put('/:id', (req, res) => {
  const { dict_name, sort_order, is_enabled } = req.body;
  db.prepare(`
    UPDATE sys_dict SET dict_name = ?, sort_order = ?, is_enabled = ?,
      updated_by_id = ?, updated_by_name = ?, updated_at = datetime('now','localtime')
    WHERE id = ?
  `).run(dict_name, sort_order, is_enabled ?? 1, req.audit.userId, req.audit.userName, req.params.id);
  res.json({ data: { id: req.params.id } });
});

// 删除字典项
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM sys_dict WHERE id = ?').run(req.params.id);
  res.json({ data: { id: req.params.id } });
});

export default router;
```

---

### Task 3: 后端 API — 待办任务模板 & 每日实例

**Files:**
- Create: `server/src/routes/task.js`

- [ ] **Step 1: 创建 server/src/routes/task.js — 模板 CRUD + 实例生成/查询/打卡**

```javascript
import { Router } from 'express';
import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// 工具：根据规则生成实例日期
function generateInstanceDates(template) {
  const config = JSON.parse(template.schedule_config || '{}');
  const startDate = new Date(template.start_date);
  const endDate = template.end_date ? new Date(template.end_date) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dates = [];

  // 生成未来 90 天的实例
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 90);
  const limit = endDate && endDate < maxDate ? endDate : maxDate;

  let current = new Date(Math.max(startDate.getTime(), today.getTime()));

  while (current <= limit) {
    let include = false;
    switch (template.schedule_type) {
      case 'once':
        if (current.toISOString().slice(0, 10) === template.start_date) include = true;
        break;
      case 'daily': {
        const interval = config.interval || 1;
        const diffDays = Math.floor((current - startDate) / (24 * 60 * 60 * 1000));
        if (diffDays % interval === 0) include = true;
        break;
      }
      case 'weekly_n': {
        const interval = config.interval || 1;
        const diffWeeks = Math.floor((current - startDate) / (7 * 24 * 60 * 60 * 1000));
        if (diffWeeks % interval === 0 && current.getDay() === startDate.getDay()) include = true;
        break;
      }
      case 'weekly_days': {
        const days = config.days || [];
        const dow = current.getDay() === 0 ? 7 : current.getDay();
        if (days.includes(dow)) include = true;
        break;
      }
      case 'monthly': {
        const dom = config.day_of_month || 1;
        if (current.getDate() === dom) include = true;
        break;
      }
    }

    if (include) {
      dates.push(current.toISOString().slice(0, 10));
    }
    current.setDate(current.getDate() + 1);
  }

  return dates;
}

// 重新生成未来实例
function regenerateFutureInstances(templateId) {
  const template = db.prepare('SELECT * FROM task_template WHERE id = ?').get(templateId);
  if (!template) return;

  const today = new Date().toISOString().slice(0, 10);

  // 删除所有未来实例
  db.prepare('DELETE FROM task_daily_instance WHERE template_id = ? AND instance_date > ?')
    .run(templateId, today);

  // 如果模板未启用，不生成新实例
  if (!template.is_active) return;

  // 重新生成
  const dates = generateInstanceDates(template);
  const insertInstance = db.prepare(`
    INSERT INTO task_daily_instance (id, template_id, instance_date,
      created_by_id, created_by_name, updated_by_id, updated_by_name)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction((items) => {
    for (const date of items) {
      if (date > today) {
        insertInstance.run(uuidv4(), templateId, date,
          template.created_by_id, template.created_by_name,
          template.updated_by_id, template.updated_by_name);
      }
    }
  });
  insertMany(dates);
}

// 获取任务模板列表
router.get('/templates', (req, res) => {
  const templates = db.prepare(`
    SELECT t.*, 
      (SELECT COUNT(*) FROM task_daily_instance i WHERE i.template_id = t.id AND i.instance_date = date('now','localtime')) as today_has,
      (SELECT COUNT(*) FROM task_daily_instance i WHERE i.template_id = t.id AND i.instance_date = date('now','localtime') AND i.is_completed = 1) as today_done
    FROM task_template t ORDER BY t.created_at DESC
  `).all();
  res.json({ data: templates });
});

// 创建任务模板
router.post('/templates', (req, res) => {
  const {
    name, description, assignee, category, is_important = 0,
    plan_id, schedule_type = 'daily', schedule_config = '{"interval":1}',
    start_date, preferred_time = '09:00', is_active = 1
  } = req.body;

  if (!name || !assignee || !category || !start_date) {
    return res.status(400).json({ error: '缺少必填字段' });
  }

  const id = uuidv4();
  db.prepare(`
    INSERT INTO task_template (id, name, description, assignee, category, is_important,
      plan_id, schedule_type, schedule_config, start_date, preferred_time, is_active,
      created_by_id, created_by_name, updated_by_id, updated_by_name)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, description || '', assignee, category, is_important,
    plan_id || null, schedule_type,
    typeof schedule_config === 'string' ? schedule_config : JSON.stringify(schedule_config),
    start_date, preferred_time, is_active,
    req.audit.userId, req.audit.userName, req.audit.userId, req.audit.userName);

  // 生成实例
  const template = db.prepare('SELECT * FROM task_template WHERE id = ?').get(id);
  const dates = generateInstanceDates(template);
  const insertInstance = db.prepare(`
    INSERT INTO task_daily_instance (id, template_id, instance_date,
      created_by_id, created_by_name, updated_by_id, updated_by_name)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertMany = db.transaction((items) => {
    for (const date of items) {
      insertInstance.run(uuidv4(), id, date,
        req.audit.userId, req.audit.userName, req.audit.userId, req.audit.userName);
    }
  });
  insertMany(dates);

  res.json({ data: { id } });
});

// 更新任务模板
router.put('/templates/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM task_template WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: '任务不存在' });

  const fields = ['name','description','assignee','category','is_important','plan_id',
    'schedule_type','schedule_config','start_date','end_date','preferred_time','is_active'];
  const updates = [];
  const values = [];

  for (const f of fields) {
    if (req.body[f] !== undefined) {
      updates.push(`${f} = ?`);
      values.push(f === 'schedule_config' && typeof req.body[f] === 'object'
        ? JSON.stringify(req.body[f]) : req.body[f]);
    }
  }

  if (updates.length > 0) {
    updates.push(`updated_by_id = ?`);
    updates.push(`updated_by_name = ?`);
    updates.push(`updated_at = datetime('now','localtime')`);
    values.push(req.audit.userId, req.audit.userName, req.params.id);
    db.prepare(`UPDATE task_template SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  }

  // 如果日期规则相关字段有变化，重新生成未来实例
  const changedFields = ['schedule_type', 'schedule_config', 'start_date', 'end_date', 'is_active'];
  if (changedFields.some(f => req.body[f] !== undefined)) {
    regenerateFutureInstances(req.params.id);
  }

  res.json({ data: { id: req.params.id } });
});

// 删除任务模板
router.delete('/templates/:id', (req, res) => {
  const { keep_history } = req.query;
  const today = new Date().toISOString().slice(0, 10);
  if (keep_history === 'true') {
    // 保留已完成的历史实例
    db.prepare('DELETE FROM task_daily_instance WHERE template_id = ? AND instance_date > ? AND is_completed = 0').run(req.params.id, today);
    db.prepare('UPDATE task_template SET is_active = 0 WHERE id = ?').run(req.params.id);
  } else {
    db.prepare('DELETE FROM task_daily_instance WHERE template_id = ?').run(req.params.id);
    db.prepare('DELETE FROM task_template WHERE id = ?').run(req.params.id);
  }
  res.json({ data: { id: req.params.id } });
});

// 获取每日实例（按日期范围/分页）
router.get('/instances', (req, res) => {
  const { start_date, end_date, page = 1, page_size = 10 } = req.query;
  const today = new Date().toISOString().slice(0, 10);
  let queryStart = start_date || today;
  let queryEnd = end_date;

  if (!queryEnd && !start_date) {
    // 默认从今天开始，取 page_size 天
    const start = new Date(today);
    start.setDate(start.getDate() + (page - 1) * page_size);
    queryStart = start.toISOString().slice(0, 10);
    const end = new Date(start);
    end.setDate(end.getDate() + page_size - 1);
    queryEnd = end.toISOString().slice(0, 10);
  }

  const instances = db.prepare(`
    SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time,
      t.schedule_type, t.is_important, t.plan_id
    FROM task_daily_instance i
    JOIN task_template t ON i.template_id = t.id
    WHERE i.instance_date BETWEEN ? AND ?
      AND t.is_active = 1
    ORDER BY i.instance_date, t.preferred_time
  `).all(queryStart, queryEnd);

  res.json({ data: instances, start_date: queryStart, end_date: queryEnd });
});

// 打卡（切换完成状态）
router.patch('/instances/:id/toggle', (req, res) => {
  const inst = db.prepare('SELECT * FROM task_daily_instance WHERE id = ?').get(req.params.id);
  if (!inst) return res.status(404).json({ error: '实例不存在' });

  const newCompleted = inst.is_completed ? 0 : 1;
  const completedAt = newCompleted ? new Date().toISOString() : null;

  db.prepare(`
    UPDATE task_daily_instance SET is_completed = ?, completed_at = ?,
      updated_by_id = ?, updated_by_name = ?, updated_at = datetime('now','localtime')
    WHERE id = ?
  `).run(newCompleted, completedAt, req.audit.userId, req.audit.userName, req.params.id);

  res.json({ data: { id: req.params.id, is_completed: newCompleted, completed_at: completedAt } });
});

// 跳过实例
router.patch('/instances/:id/skip', (req, res) => {
  db.prepare(`
    UPDATE task_daily_instance SET skipped = 1,
      updated_by_id = ?, updated_by_name = ?, updated_at = datetime('now','localtime')
    WHERE id = ?
  `).run(req.audit.userId, req.audit.userName, req.params.id);
  res.json({ data: { id: req.params.id, skipped: 1 } });
});

// 日历视图查询（按月）
router.get('/calendar', (req, res) => {
  const { year, month, assignee } = req.query;
  const monthStart = `${year}-${String(month).padStart(2, '0')}-01`;
  const monthEndDate = new Date(year, month, 0).getDate();
  const monthEnd = `${year}-${String(month).padStart(2, '0')}-${monthEndDate}`;

  let query = `
    SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time,
      t.schedule_type, t.is_important, t.plan_id
    FROM task_daily_instance i
    JOIN task_template t ON i.template_id = t.id
    WHERE i.instance_date BETWEEN ? AND ? AND t.is_active = 1
  `;
  const params = [monthStart, monthEnd];

  if (assignee && assignee !== 'all') {
    query += ' AND t.assignee = ?';
    params.push(assignee);
  }

  query += ' ORDER BY i.instance_date, t.preferred_time';

  const instances = db.prepare(query).all(...params);
  res.json({ data: instances });
});

// 今日待办统计（首页用）
router.get('/today-summary', (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const tasks = db.prepare(`
    SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time,
      t.is_important, t.plan_id
    FROM task_daily_instance i
    JOIN task_template t ON i.template_id = t.id
    WHERE i.instance_date = ? AND t.is_active = 1
    ORDER BY t.preferred_time
  `).all(today);

  const total = tasks.length;
  const done = tasks.filter(t => t.is_completed).length;
  res.json({ data: { tasks, total, done } });
});

// 重要的提醒事项（首页倒计时用）
router.get('/important', (req, res) => {
  const templates = db.prepare(`
    SELECT * FROM task_template WHERE is_important = 1 AND is_active = 1 ORDER BY start_date
  `).all();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const importantItems = templates.map(t => {
    const start = new Date(t.start_date);
    const diffDays = Math.ceil((start - today) / (24 * 60 * 60 * 1000));
    const taskCount = db.prepare(
      'SELECT COUNT(*) as count FROM task_daily_instance WHERE template_id = ? AND instance_date >= ?'
    ).get(t.id, t.start_date);
    return {
      ...t,
      days_remaining: diffDays,
      task_count: taskCount.count,
    };
  });

  res.json({ data: importantItems });
});

export default router;
```

---

### Task 4: 后端 API — 家庭计划

**Files:**
- Create: `server/src/routes/plan.js`

- [ ] **Step 1: 创建 server/src/routes/plan.js**

```javascript
import { Router } from 'express';
import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// 获取计划列表
router.get('/', (req, res) => {
  const plans = db.prepare(`
    SELECT p.*,
      (SELECT COUNT(*) FROM task_template t WHERE t.plan_id = p.id) as task_count,
      (SELECT COUNT(*) FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE t.plan_id = p.id AND i.is_completed = 1) as task_done_count
    FROM family_plan p ORDER BY p.created_at DESC
  `).all();
  res.json({ data: plans });
});

// 获取单个计划详情（含关联任务）
router.get('/:id', (req, res) => {
  const plan = db.prepare('SELECT * FROM family_plan WHERE id = ?').get(req.params.id);
  if (!plan) return res.status(404).json({ error: '计划不存在' });

  const tasks = db.prepare(`
    SELECT t.*,
      (SELECT COUNT(*) FROM task_daily_instance i WHERE i.template_id = t.id AND i.is_completed = 1) as done_count,
      (SELECT COUNT(*) FROM task_daily_instance i WHERE i.template_id = t.id) as total_count
    FROM task_template t WHERE t.plan_id = ? ORDER BY t.created_at
  `).all(req.params.id);

  res.json({ data: { ...plan, tasks } });
});

// 创建计划
router.post('/', (req, res) => {
  const { name, description, due_date } = req.body;
  if (!name) return res.status(400).json({ error: '计划名称必填' });

  const id = uuidv4();
  db.prepare(`
    INSERT INTO family_plan (id, name, description, due_date, status,
      created_by_id, created_by_name, updated_by_id, updated_by_name)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, description || '', due_date || null,
    due_date ? 'in_progress' : 'pending',
    req.audit.userId, req.audit.userName, req.audit.userId, req.audit.userName);

  res.json({ data: { id } });
});

// 更新计划
router.put('/:id', (req, res) => {
  const { name, description, due_date, status } = req.body;
  const updates = [];
  const values = [];
  if (name !== undefined) { updates.push('name = ?'); values.push(name); }
  if (description !== undefined) { updates.push('description = ?'); values.push(description); }
  if (due_date !== undefined) { updates.push('due_date = ?'); values.push(due_date || null); }
  if (status !== undefined) { updates.push('status = ?'); values.push(status); }

  if (updates.length > 0) {
    updates.push('updated_by_id = ?');
    updates.push('updated_by_name = ?');
    updates.push('updated_at = datetime(\'now\',\'localtime\')');
    values.push(req.audit.userId, req.audit.userName, req.params.id);
    db.prepare(`UPDATE family_plan SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  }
  res.json({ data: { id: req.params.id } });
});

// 删除计划
router.delete('/:id', (req, res) => {
  const { delete_tasks } = req.query;
  if (delete_tasks === 'true') {
    // 删除计划下所有模板（级联删除实例）
    db.prepare('DELETE FROM task_template WHERE plan_id = ?').run(req.params.id);
  } else {
    // 仅清空关联
    db.prepare('UPDATE task_template SET plan_id = NULL WHERE plan_id = ?').run(req.params.id);
  }
  db.prepare('DELETE FROM family_plan WHERE id = ?').run(req.params.id);
  res.json({ data: { id: req.params.id } });
});

export default router;
```

---

### Task 5: 前端 — API 请求封装 & 状态管理

**Files:**
- Create: `client/src/api/index.ts`
- Create: `client/src/stores/dict.ts`
- Create: `client/src/stores/task.ts`
- Create: `client/src/stores/plan.ts`

- [ ] **Step 1: 创建 client/src/api/index.ts**

```typescript
const BASE_URL = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: '请求失败' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, body: any) => request<T>(url, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(url: string, body: any) => request<T>(url, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(url: string, body?: any) => request<T>(url, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(url: string) => request<T>(url, { method: 'DELETE' }),
};
```

- [ ] **Step 2: 创建 client/src/stores/dict.ts**

```typescript
import { defineStore } from 'pinia'
import { api } from '../api'

export interface DictItem {
  id: string
  dict_type: string
  dict_id: string
  dict_name: string
  sort_order: number
  is_enabled: number
}

export const useDictStore = defineStore('dict', {
  state: () => ({
    categories: [] as DictItem[],
    assignees: [] as DictItem[],
    allDicts: [] as DictItem[],
    dictTypes: [] as string[],
  }),
  actions: {
    async loadDicts() {
      const res = await api.get<{ data: DictItem[] }>('/dict')
      this.allDicts = res.data
      this.categories = res.data.filter(d => d.dict_type === 'task_category' && d.is_enabled)
      this.assignees = res.data.filter(d => d.dict_type === 'assignee' && d.is_enabled)
    },
    async loadDictTypes() {
      const res = await api.get<{ data: string[] }>('/dict/types')
      this.dictTypes = res.data
    },
    async createDict(item: Partial<DictItem>) {
      const res = await api.post<{ data: DictItem }>('/dict', item)
      await this.loadDicts()
      return res.data
    },
    async updateDict(id: string, item: Partial<DictItem>) {
      await api.put(`/dict/${id}`, item)
      await this.loadDicts()
    },
    async deleteDict(id: string) {
      await api.delete(`/dict/${id}`)
      await this.loadDicts()
    },
  }
})
```

- [ ] **Step 3: 创建 client/src/stores/task.ts**

```typescript
import { defineStore } from 'pinia'
import { api } from '../api'

export interface TaskTemplate {
  id: string
  name: string
  description: string
  assignee: string
  category: string
  is_important: number
  plan_id: string | null
  schedule_type: string
  schedule_config: string
  start_date: string
  end_date: string | null
  preferred_time: string
  is_active: number
}

export interface DailyInstance {
  id: string
  template_id: string
  instance_date: string
  is_completed: number
  completed_at: string | null
  skipped: number
  name: string
  description: string
  assignee: string
  category: string
  preferred_time: string
  schedule_type: string
  is_important: number
  plan_id: string | null
}

export const useTaskStore = defineStore('task', {
  state: () => ({
    templates: [] as TaskTemplate[],
    instances: [] as DailyInstance[],
    todaySummary: { tasks: [] as DailyInstance[], total: 0, done: 0 },
    importantItems: [] as any[],
    calendarData: [] as DailyInstance[],
  }),
  actions: {
    async loadTodaySummary() {
      const res = await api.get<{ data: { tasks: DailyInstance[], total: number, done: number } }>('/tasks/today-summary')
      this.todaySummary = res.data
    },
    async loadImportant() {
      const res = await api.get<{ data: any[] }>('/tasks/important')
      this.importantItems = res.data
    },
    async loadInstances(startDate: string, endDate: string) {
      const res = await api.get<{ data: DailyInstance[] }>(`/tasks/instances?start_date=${startDate}&end_date=${endDate}`)
      this.instances = res.data
    },
    async loadInstancesPage(page: number, pageSize = 10) {
      const res = await api.get<{ data: DailyInstance[], start_date: string, end_date: string }>(`/tasks/instances?page=${page}&page_size=${pageSize}`)
      this.instances = res.data
      return { startDate: res.start_date, endDate: res.end_date }
    },
    async loadCalendar(year: number, month: number, assignee?: string) {
      let url = `/tasks/calendar?year=${year}&month=${month}`
      if (assignee) url += `&assignee=${assignee}`
      const res = await api.get<{ data: DailyInstance[] }>(url)
      this.calendarData = res.data
    },
    async createTemplate(tpl: Partial<TaskTemplate>) {
      await api.post('/tasks/templates', tpl)
    },
    async updateTemplate(id: string, tpl: Partial<TaskTemplate>) {
      await api.put(`/tasks/templates/${id}`, tpl)
    },
    async deleteTemplate(id: string, keepHistory = true) {
      await api.delete(`/tasks/templates/${id}?keep_history=${keepHistory}`)
    },
    async toggleInstance(id: string) {
      await api.patch(`/tasks/instances/${id}/toggle`)
    },
  }
})
```

- [ ] **Step 4: 创建 client/src/stores/plan.ts**

```typescript
import { defineStore } from 'pinia'
import { api } from '../api'

export interface FamilyPlan {
  id: string
  name: string
  description: string
  due_date: string | null
  status: string
  task_count: number
  task_done_count: number
  tasks?: any[]
}

export const usePlanStore = defineStore('plan', {
  state: () => ({
    plans: [] as FamilyPlan[],
    currentPlan: null as FamilyPlan | null,
  }),
  actions: {
    async loadPlans() {
      const res = await api.get<{ data: FamilyPlan[] }>('/plans')
      this.plans = res.data
    },
    async loadPlanDetail(id: string) {
      const res = await api.get<{ data: FamilyPlan }>(`/plans/${id}`)
      this.currentPlan = res.data
    },
    async createPlan(plan: Partial<FamilyPlan>) {
      await api.post('/plans', plan)
      await this.loadPlans()
    },
    async updatePlan(id: string, plan: Partial<FamilyPlan>) {
      await api.put(`/plans/${id}`, plan)
      await this.loadPlans()
    },
    async deletePlan(id: string, deleteTasks = false) {
      await api.delete(`/plans/${id}?delete_tasks=${deleteTasks}`)
      await this.loadPlans()
    },
  }
})
```

---

### Task 6: 前端 — 首页

**Files:**
- Create: `client/src/views/HomePage.vue`
- Create: `client/src/components/FAB.vue`
- Create: `client/src/components/CreateDrawer.vue`

- [ ] **Step 1: 创建 client/src/views/HomePage.vue — 首页完整布局**

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTaskStore } from '../stores/task'
import { usePlanStore } from '../stores/plan'
import FAB from '../components/FAB.vue'

const taskStore = useTaskStore()
const planStore = usePlanStore()
const calendarMode = ref<'week' | 'month'>('week')

onMounted(async () => {
  await Promise.all([
    taskStore.loadTodaySummary(),
    taskStore.loadImportant(),
    planStore.loadPlans(),
    taskStore.loadCalendar(2026, 6),
  ])
})

function getCategoryColor(cat: string): string {
  const colors: Record<string, string> = {
    cat_kitchen: 'bg-amber-50 text-amber-700 border-amber-200',
    cat_clean: 'bg-pink-50 text-pink-700 border-pink-200',
    cat_bedroom: 'bg-green-50 text-green-700 border-green-200',
    cat_laundry: 'bg-blue-50 text-blue-700 border-blue-200',
    cat_garden: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cat_pet: 'bg-purple-50 text-purple-700 border-purple-200',
  }
  return colors[cat] || 'bg-gray-50 text-gray-700 border-gray-200'
}

const sayings = [
  { icon: '🌻', text: '"家是温暖的港湾，日子是细水长流的诗。"', sub: '☀️ 今天也是充满阳光的一天' },
  { icon: '🌸', text: '"幸福就是一家人在一起，粗茶淡饭也香甜。"', sub: '🌿 享受平凡的每一天' },
  { icon: '🌙', text: '"家是心之所安，有爱的地方就有光。"', sub: '✨ 愿每天都有小确幸' },
]
const currentSaying = sayings[0]

const cardGradients = [
  'linear-gradient(135deg,#fbbf24,#fb923c)',
  'linear-gradient(135deg,#2dd4bf,#14b8a6)',
  'linear-gradient(135deg,#a78bfa,#8b5cf6)',
  'linear-gradient(135deg,#f472b6,#ec4899)',
  'linear-gradient(135deg,#60a5fa,#3b82f6)',
]
</script>

<template>
  <div class="p-4 space-y-3.5 relative min-h-screen">
    <!-- 生活金句 -->
    <div class="bg-orange-50 rounded-xl p-2.5 border border-amber-200">
      <div class="flex items-center gap-2.5">
        <span class="text-xl">{{ currentSaying.icon }}</span>
        <div>
          <div class="text-xs text-amber-800 italic">{{ currentSaying.text }}</div>
          <div class="text-[10px] text-orange-700 mt-0.5">{{ currentSaying.sub }}</div>
        </div>
      </div>
    </div>

    <!-- 倒计时 -->
    <div class="flex gap-2">
      <div
        v-for="(item, idx) in taskStore.importantItems.slice(0, 5)"
        :key="item.id"
        class="flex-1 rounded-xl p-3 text-white min-w-0"
        :style="{ background: cardGradients[idx % 5] }"
      >
        <div class="text-[10px] opacity-85">⏰ 倒计时</div>
        <div class="text-sm font-bold mt-1 truncate">{{ item.name }}</div>
        <div class="flex items-baseline gap-0.5 mt-1.5">
          <span class="text-2xl font-bold leading-none">{{ Math.max(0, item.days_remaining) }}</span>
          <span class="text-[10px] opacity-80">天</span>
        </div>
        <div class="text-[10px] opacity-70 mt-0.5">{{ item.task_count }}项待办</div>
      </div>
    </div>
    <div class="flex justify-center gap-1.5 -mt-1 mb-3">
      <div class="w-4 h-0.5 bg-amber-400 rounded-full"></div>
      <div class="w-1.5 h-0.5 bg-gray-300 rounded-full"></div>
      <div class="w-1.5 h-0.5 bg-gray-300 rounded-full"></div>
      <div class="w-1.5 h-0.5 bg-gray-300 rounded-full"></div>
      <div class="w-1.5 h-0.5 bg-gray-300 rounded-full"></div>
    </div>

    <!-- 今日待办 + 家庭计划 -->
    <div class="flex gap-3">
      <div class="flex-1 bg-white rounded-xl p-3 border border-gray-200">
        <div class="flex justify-between items-center mb-2">
          <span class="font-semibold text-sm text-[#57534e]">✅ 今日待办</span>
          <span class="text-xs text-amber-500 font-medium">{{ taskStore.todaySummary.total }}项</span>
        </div>
        <div class="space-y-1.5">
          <div
            v-for="task in taskStore.todaySummary.tasks"
            :key="task.id"
            class="flex items-center gap-1.5 px-2 py-1.5 rounded-md"
            :class="task.is_completed ? 'bg-green-50' : 'border border-amber-200'"
          >
            <div
              class="w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 cursor-pointer"
              :class="task.is_completed ? 'bg-emerald-500 text-white text-[8px]' : 'border-2 border-amber-400'"
              @click="taskStore.toggleInstance(task.id)"
            >{{ task.is_completed ? '✓' : '' }}</div>
            <span class="flex-1 text-sm" :class="task.is_completed ? 'text-emerald-800 line-through' : 'text-[#57534e]'">{{ task.name }}</span>
            <span class="text-[11px] text-gray-400">{{ task.preferred_time }}</span>
          </div>
          <div v-if="taskStore.todaySummary.tasks.length === 0" class="text-xs text-gray-300 text-center py-4 border-dashed border border-gray-200 rounded">
            🌟 今天没有待办任务，轻松一天~
          </div>
        </div>
      </div>

      <div class="flex-1 bg-white rounded-xl p-3 border border-gray-200">
        <div class="flex justify-between items-center mb-2">
          <span class="font-semibold text-sm text-[#57534e]">📋 家庭计划</span>
          <span class="text-xs text-amber-500 font-medium">{{ planStore.plans.length }}个</span>
        </div>
        <div class="space-y-1.5">
          <div
            v-for="plan in planStore.plans.slice(0, 3)"
            :key="plan.id"
            class="p-1.5 rounded-md"
            :class="plan.status === 'in_progress' ? 'bg-amber-50 border-l-3 border-amber-400' : 'bg-emerald-50 border-l-3 border-emerald-400'"
          >
            <div class="text-sm font-medium text-[#57534e]">{{ plan.name }}</div>
            <div class="text-[11px] text-gray-400">
              进度 {{ plan.task_done_count }}/{{ plan.task_count }}
              <template v-if="plan.due_date"> · 截止 {{ plan.due_date }}</template>
            </div>
            <div v-if="plan.task_count > 0" class="h-1 bg-gray-100 rounded-full mt-1 overflow-hidden">
              <div class="h-full bg-amber-400 rounded-full" :style="{ width: `${(plan.task_done_count / plan.task_count) * 100}%` }"></div>
            </div>
          </div>
          <div v-if="planStore.plans.length === 0" class="text-xs text-gray-300 text-center py-4 border-dashed border border-gray-200 rounded">
            🌱 还没有家庭计划，开始规划吧~
          </div>
        </div>
      </div>
    </div>

    <!-- 家庭日历 -->
    <div class="bg-white rounded-xl p-3.5 border border-gray-200">
      <div class="flex justify-between items-center mb-2.5">
        <span class="font-semibold text-sm text-[#57534e]">📅 家庭日历</span>
        <div class="flex bg-gray-100 rounded-md p-0.5 gap-0.5">
          <div class="px-3 py-1 bg-white rounded text-xs font-medium text-[#57534e] shadow-sm cursor-pointer">本周</div>
          <div class="px-3 py-1 rounded text-xs text-gray-400 cursor-pointer">近一月</div>
        </div>
      </div>
      <div class="grid grid-cols-7 gap-1">
        <div v-for="day in 7" :key="day" class="text-center py-2 px-1 rounded-lg border"
          :class="day === 1 ? 'bg-amber-50 border-amber-200' : 'border-gray-200'">
          <div class="text-xs font-semibold" :class="day === 1 ? 'text-amber-800' : 'text-[#57534e]'">
            {{ ['周一','周二','周三','周四','周五','周六','周日'][day-1] }}
          </div>
          <div class="text-[11px] text-gray-400 mt-0.5">{{ day }}日</div>
          <div v-if="day === 1" class="border border-amber-100 rounded px-1 py-0.5 mt-1 text-[11px] text-amber-800 bg-white">🍳 做饭</div>
          <div v-if="day === 3" class="border border-amber-100 rounded px-1 py-0.5 mt-1 text-[11px] text-amber-800 bg-white">🍳 做饭</div>
          <div v-if="day === 3" class="border border-pink-100 rounded px-1 py-0.5 mt-1 text-[11px] text-pink-700 bg-white">🛏️ 换床单</div>
          <div v-if="day === 6" class="border border-amber-100 rounded px-1 py-0.5 mt-1 text-[11px] text-amber-800 bg-white">🍳 做饭</div>
          <div v-if="day === 6" class="border border-green-100 rounded px-1 py-0.5 mt-1 text-[11px] text-green-700 bg-white">🧼 大扫除</div>
        </div>
      </div>
    </div>

    <!-- FAB -->
    <FAB />
  </div>
</template>
```

- [ ] **Step 2: 创建 client/src/components/FAB.vue**

```vue
<script setup lang="ts">
import { ref } from 'vue'
import CreateDrawer from './CreateDrawer.vue'

const showDrawer = ref(false)
</script>

<template>
  <div class="fixed bottom-6 right-6 flex flex-col items-center gap-2 z-20">
    <div class="w-11 h-11 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-md cursor-pointer text-lg">🎤</div>
    <div
      class="w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-400 rounded-full flex items-center justify-center shadow-lg cursor-pointer text-3xl text-white font-light"
      @click="showDrawer = true"
    >+</div>
    <div class="text-[10px] text-gray-400 text-center">创建</div>
  </div>
  <CreateDrawer v-if="showDrawer" @close="showDrawer = false" />
</template>
```

- [ ] **Step 3: 创建 client/src/components/CreateDrawer.vue — 创建待办抽屉**

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useDictStore } from '../stores/dict'
import { useTaskStore } from '../stores/task'

const emit = defineEmits(['close'])
const dictStore = useDictStore()
const taskStore = useTaskStore()

const form = ref({
  name: '',
  description: '',
  assignee: '',
  category: '',
  is_important: false,
  schedule_type: 'daily',
  schedule_config: '{"interval":1}',
  start_date: new Date().toISOString().slice(0, 10),
  preferred_time: '09:00',
  plan_id: null as string | null,
})

const saving = ref(false)

onMounted(async () => {
  await dictStore.loadDicts()
})

function setAssignee(val: string) {
  form.value.assignee = val === form.value.assignee ? '' : val
}

function setCategory(val: string) {
  form.value.category = val === form.value.category ? '' : val
}

function setScheduleType(type: string) {
  form.value.schedule_type = type
  switch (type) {
    case 'daily': form.value.schedule_config = '{"interval":1}'; break
    case 'weekly_n': form.value.schedule_config = '{"interval":2}'; break
    case 'weekly_days': form.value.schedule_config = '{"days":[1,3,5]}'; break
    case 'once': form.value.schedule_config = '{}'; break
    case 'monthly': form.value.schedule_config = '{"day_of_month":1}'; break
  }
}

async function createTask() {
  if (!form.value.name || !form.value.assignee || !form.value.category) return
  saving.value = true
  try {
    await taskStore.createTemplate({
      ...form.value,
      is_important: form.value.is_important ? 1 : 0,
    })
    emit('close')
  } finally {
    saving.value = false
  }
}

function getConfigLabel(): string {
  const config = JSON.parse(form.value.schedule_config || '{}')
  switch (form.value.schedule_type) {
    case 'daily': return `每天重复｜每 ${config.interval || 1} 天`
    case 'weekly_n': return `每 ${config.interval || 2} 周一次`
    case 'weekly_days': {
      const dayNames = ['周一','周二','周三','周四','周五','周六','周日']
      return `每周 ${(config.days || []).map((d: number) => dayNames[d-1]).join('、')}`
    }
    case 'once': return `一次性任务｜${form.value.start_date}`
    case 'monthly': return `每月 ${config.day_of_month || 1} 号`
    default: return ''
  }
}
</script>

<template>
  <div class="fixed inset-0 z-30 flex">
    <div class="flex-1 bg-black/30" @click="emit('close')"></div>
    <div class="w-[340px] bg-white shadow-2xl flex flex-col">
      <!-- 抽屉头 -->
      <div class="px-4 py-4 border-b border-gray-100 flex justify-between items-center">
        <span class="text-sm font-semibold text-[#57534e]">➕ 创建任务</span>
        <div class="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer text-base text-gray-400 border border-gray-200" @click="emit('close')">✕</div>
      </div>

      <!-- 表单内容 -->
      <div class="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">任务说明</div>
          <textarea v-model="form.description" placeholder="输入任务说明（支持多行）" rows="2" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400 resize-none"></textarea>
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">执行人 <span class="text-red-500">*</span></div>
          <div class="flex gap-1 flex-wrap">
            <span
              v-for="a in dictStore.assignees" :key="a.id"
              class="px-2.5 py-1 rounded-md text-xs cursor-pointer"
              :class="form.assignee === a.dict_id ? 'bg-amber-400 text-white font-medium' : 'bg-gray-100 text-gray-400'"
              @click="setAssignee(a.dict_id)"
            >{{ a.dict_name }}</span>
            <span class="px-2.5 py-1 rounded-md text-xs bg-gray-100 text-gray-300 cursor-pointer">➕ 添加</span>
          </div>
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">重要提醒</div>
          <div class="flex items-center gap-2">
            <div
              class="w-10 h-5.5 rounded-full relative cursor-pointer"
              :class="form.is_important ? 'bg-amber-400' : 'bg-gray-300'"
              @click="form.is_important = !form.is_important"
            >
              <div
                class="w-[18px] h-[18px] bg-white rounded-full absolute top-[2px] shadow-sm transition-all"
                :class="form.is_important ? 'right-[2px]' : 'left-[2px]'"
              ></div>
            </div>
            <span class="text-xs" :class="form.is_important ? 'text-amber-700 font-medium' : 'text-gray-400'">{{ form.is_important ? '已开启（首页倒计时展示）' : '关闭（默认）' }}</span>
          </div>
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">分类 <span class="text-red-500">*</span></div>
          <div class="flex gap-1 flex-wrap">
            <span
              v-for="c in dictStore.categories" :key="c.id"
              class="px-2.5 py-1 rounded-md text-xs cursor-pointer"
              :class="form.category === c.dict_id ? 'bg-amber-400 text-white font-medium' : 'bg-gray-100 text-gray-400'"
              @click="setCategory(c.dict_id)"
            >{{ c.dict_name }}</span>
          </div>
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">日期规则 <span class="text-red-500">*</span></div>
          <div class="flex gap-1 flex-wrap mb-1.5">
            <span
              v-for="opt in [{k:'daily',l:'每天'},{k:'weekly_n',l:'每N天'},{k:'weekly_days',l:'每周几天'},{k:'once',l:'一次性'},{k:'monthly',l:'每月'}]"
              :key="opt.k"
              class="px-2.5 py-1 rounded-md text-xs cursor-pointer"
              :class="form.schedule_type === opt.k ? 'bg-amber-400 text-white font-medium' : 'bg-gray-100 text-gray-400'"
              @click="setScheduleType(opt.k)"
            >{{ opt.l }}</span>
          </div>
          <div class="bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2 text-[11px] text-amber-800">{{ getConfigLabel() }}</div>
        </div>
        <div class="flex gap-2.5">
          <div class="flex-1">
            <div class="text-[11px] text-gray-400 font-medium mb-1">起始日期 <span class="text-red-500">*</span></div>
            <input v-model="form.start_date" type="date" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
          <div class="flex-1">
            <div class="text-[11px] text-gray-400 font-medium mb-1">约定时间 <span class="text-red-500">*</span></div>
            <input v-model="form.preferred_time" type="time" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
        </div>
      </div>

      <!-- 底部按钮 -->
      <div class="px-4 py-3 border-t border-gray-100 flex gap-2.5">
        <button
          class="flex-1 py-2 bg-amber-400 rounded-lg text-sm font-medium text-white shadow-md disabled:opacity-50"
          :disabled="saving || !form.name || !form.assignee || !form.category"
          @click="createTask"
        >{{ saving ? '创建中...' : '创建任务' }}</button>
        <button class="flex-1 py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="emit('close')">取消</button>
      </div>
    </div>
  </div>
</template>
```

---

### Task 7: 前端 — 清单打卡页面

**Files:**
- Create: `client/src/views/ChoresChecklist.vue`
- Modify: `client/src/views/ChoresPage.vue` (layout wrapper)

- [ ] **Step 1: 创建 client/src/views/ChoresPage.vue — 家务管理布局壳**

```vue
<script setup lang="ts">
</script>

<template>
  <router-view />
</template>
```

- [ ] **Step 2: 创建 client/src/views/ChoresChecklist.vue — 清单打卡页**

```vue
<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useTaskStore, type DailyInstance } from '../stores/task'
import { useDictStore } from '../stores/dict'

const taskStore = useTaskStore()
const dictStore = useDictStore()
const currentPage = ref(1)
const pageSize = 10
const editingInstance = ref<DailyInstance | null>(null)

const groupedByDate = computed(() => {
  const groups: Record<string, DailyInstance[]> = {}
  for (const inst of taskStore.instances) {
    if (!groups[inst.instance_date]) groups[inst.instance_date] = []
    groups[inst.instance_date].push(inst)
  }
  return groups
})

const dateKeys = computed(() => Object.keys(groupedByDate.value).sort())

function getCategoryLabel(cat: string): string {
  const found = dictStore.categories.find(c => c.dict_id === cat)
  return found ? found.dict_name : cat
}

function getAssigneeLabel(ass: string): string {
  const found = dictStore.assignees.find(a => a.dict_id === ass)
  return found ? found.dict_name : ass
}

const weekDayNames = ['日','一','二','三','四','五','六']

function formatDateDisplay(dateStr: string) {
  const d = new Date(dateStr)
  return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 周${weekDayNames[d.getDay()]}`
}

function getDateProgress(dateStr: string) {
  const items = groupedByDate.value[dateStr] || []
  const total = items.length
  const done = items.filter(i => i.is_completed).length
  return { total, done }
}

async function loadPage(page: number) {
  currentPage.value = page
  await taskStore.loadInstancesPage(page, pageSize)
}

async function toggleComplete(inst: DailyInstance) {
  await taskStore.toggleInstance(inst.id)
  inst.is_completed = inst.is_completed ? 0 : 1
}

onMounted(async () => {
  await dictStore.loadDicts()
  await loadPage(1)
})
</script>

<template>
  <div class="flex flex-col h-full bg-[#f8f4e8]">
    <!-- 顶部日期选择 -->
    <div class="bg-white border-b border-gray-200 px-3.5 py-2.5 flex items-center gap-2.5">
      <div class="flex items-center gap-1.5 bg-gray-100 rounded-lg px-2.5 py-1.5 cursor-pointer">
        <span class="text-sm text-[#57534e] font-medium">📅 日期选择 ▾</span>
      </div>
      <div class="px-3 py-1 bg-amber-400 rounded-md text-xs text-white font-medium cursor-pointer">回到今天</div>
      <div class="ml-auto text-xs text-gray-400">第 {{ currentPage }} 页</div>
    </div>

    <!-- 打卡列表 -->
    <div class="flex-1 overflow-y-auto p-3">
      <div v-for="dateStr in dateKeys" :key="dateStr" class="mb-3.5">
        <div class="text-sm font-semibold text-amber-800 mb-1.5 flex items-center gap-2">
          {{ formatDateDisplay(dateStr) }}
          <span class="text-[10px] text-gray-400 font-normal bg-gray-100 rounded px-1.5 py-0.5">
            完成 {{ getDateProgress(dateStr).done }}/{{ getDateProgress(dateStr).total }}
          </span>
        </div>

        <div v-for="inst in groupedByDate[dateStr]" :key="inst.id" class="rounded-lg p-2.5 mb-1.5 border"
          :class="inst.is_completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'">
          <div class="flex items-start gap-2">
            <div
              class="w-5 h-5 rounded flex items-center justify-center shrink-0 cursor-pointer mt-0.5"
              :class="inst.is_completed ? 'bg-emerald-500 text-white text-[11px]' : 'border-2 border-gray-300'"
              @click="toggleComplete(inst)"
            >{{ inst.is_completed ? '✓' : '' }}</div>
            <div class="flex-1 min-w-0">
              <div class="flex justify-between items-start">
                <div>
                  <div class="text-sm font-medium" :class="inst.is_completed ? 'text-emerald-800 line-through' : 'text-[#57534e]'">{{ inst.name }}</div>
                  <div v-if="inst.description" class="text-[11px] text-gray-400 mt-0.5">{{ inst.description }}</div>
                  <div class="text-[11px] text-gray-400 mt-1 flex gap-2 flex-wrap">
                    <span>{{ getAssigneeLabel(inst.assignee) }}</span>
                    <span>⏰ {{ inst.preferred_time }}</span>
                    <span class="bg-amber-50 rounded px-1.5 py-0.5 text-amber-700">{{ inst.schedule_type === 'daily' ? '每天' : inst.schedule_type }}</span>
                    <span v-if="inst.is_completed && inst.completed_at" class="text-emerald-600">✓ {{ inst.completed_at.slice(11, 16) }} 完成</span>
                  </div>
                </div>
                <div class="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer text-sm shrink-0"
                  :class="inst.is_completed ? 'bg-amber-400 text-white shadow' : 'bg-gray-100 text-gray-400 border border-gray-200'"
                >✎</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div class="bg-white border-t border-gray-200 px-3.5 py-2.5 flex items-center justify-center gap-3">
      <span class="text-xs text-gray-400 cursor-pointer" @click="loadPage(currentPage - 1)">‹ 上一页</span>
      <div class="flex gap-1">
        <span
          v-for="p in 3" :key="p"
          class="w-6.5 h-6.5 rounded flex items-center justify-center text-xs cursor-pointer"
          :class="p === currentPage ? 'bg-amber-400 text-white font-medium' : 'text-[#57534e]'"
          @click="loadPage(p)"
        >{{ p }}</span>
      </div>
      <span class="text-xs text-gray-400 cursor-pointer" @click="loadPage(currentPage + 1)">下一页 ›</span>
    </div>
  </div>
</template>
```

---

### Task 8: 前端 — 排班日历视图

**Files:**
- Create: `client/src/views/ChoresCalendar.vue`

- [ ] **Step 1: 创建 client/src/views/ChoresCalendar.vue**

```vue
<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useTaskStore } from '../stores/task'
import { useDictStore } from '../stores/dict'
import { useRouter } from 'vue-router'

const taskStore = useTaskStore()
const dictStore = useDictStore()
const router = useRouter()

const currentYear = ref(2026)
const currentMonth = ref(6)
const selectedAssignee = ref('all')

const daysInMonth = computed(() => new Date(currentYear.value, currentMonth.value, 0).getDate())
const firstDayOfWeek = computed(() => {
  const day = new Date(currentYear.value, currentMonth.value - 1, 1).getDay()
  return day === 0 ? 6 : day - 1
})

const instancesByDate = computed(() => {
  const map: Record<string, any[]> = {}
  for (const inst of taskStore.calendarData) {
    if (!map[inst.instance_date]) map[inst.instance_date] = []
    map[inst.instance_date].push(inst)
  }
  return map
})

const emptyDayTexts = ['☀️ 清闲日','🌿 休息日','🌸 轻松日','☕ 悠闲日','🎵 自由日','🌻 好日子','🏡 家庭日']

function prevMonth() {
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  } else {
    currentMonth.value--
  }
  loadData()
}

function nextMonth() {
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  } else {
    currentMonth.value++
  }
  loadData()
}

function isToday(day: number) {
  const today = new Date()
  return today.getFullYear() === currentYear.value &&
    today.getMonth() + 1 === currentMonth.value &&
    today.getDate() === day
}

function isWeekend(day: number) {
  const d = new Date(currentYear.value, currentMonth.value - 1, day)
  return d.getDay() === 0 || d.getDay() === 6
}

function getDateStr(day: number) {
  return `${currentYear.value}-${String(currentMonth.value).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function getCategoryLabel(cat: string): string {
  const found = dictStore.categories.find(c => c.dict_id === cat)
  return found ? found.dict_name : cat
}

function clickDate(day: number) {
  router.push(`/chores/checklist?date=${getDateStr(day)}`)
}

async function loadData() {
  await taskStore.loadCalendar(currentYear.value, currentMonth.value, selectedAssignee.value)
}

const categoryTagColors: Record<string, string> = {
  cat_kitchen: 'bg-amber-50 text-amber-700',
  cat_clean: 'bg-pink-50 text-pink-700',
  cat_bedroom: 'bg-green-50 text-green-700',
  cat_laundry: 'bg-blue-50 text-blue-700',
  cat_garden: 'bg-emerald-50 text-emerald-700',
  cat_pet: 'bg-purple-50 text-purple-700',
}

onMounted(async () => {
  await dictStore.loadDicts()
  await loadData()
})
</script>

<template>
  <div class="flex flex-col h-full bg-[#f8f4e8]">
    <!-- 顶栏 -->
    <div class="bg-white border-b border-gray-200 px-3.5 py-2.5 flex items-center gap-3 flex-wrap">
      <div class="flex items-center gap-2">
        <span class="text-xs text-gray-400 cursor-pointer" @click="prevMonth">‹</span>
        <span class="text-sm font-semibold text-[#57534e]">{{ currentYear }}年{{ currentMonth }}月</span>
        <span class="text-xs text-gray-400 cursor-pointer" @click="nextMonth">›</span>
      </div>
      <div class="flex gap-1 items-center">
        <span class="text-[11px] text-gray-400 mr-1">执行人：</span>
        <span
          class="px-2 py-0.5 rounded text-[11px] cursor-pointer"
          :class="selectedAssignee === 'all' ? 'bg-amber-400 text-white font-medium' : 'bg-white border border-gray-200 text-gray-400'"
          @click="selectedAssignee = 'all'; loadData()"
        >全部</span>
        <span
          v-for="a in dictStore.assignees" :key="a.id"
          class="px-2 py-0.5 rounded text-[11px] cursor-pointer"
          :class="selectedAssignee === a.dict_id ? 'bg-amber-400 text-white font-medium' : 'bg-white border border-gray-200 text-gray-400'"
          @click="selectedAssignee = a.dict_id; loadData()"
        >{{ a.dict_name }}</span>
      </div>
      <div class="ml-auto">
        <span class="text-[11px] text-gray-400">🧹 共 {{ taskStore.calendarData.length }} 项任务</span>
      </div>
    </div>

    <!-- 日历网格 -->
    <div class="flex-1 overflow-y-auto p-3">
      <div class="grid grid-cols-7 gap-1 mb-1">
        <div v-for="d in ['一','二','三','四','五','六','日']" :key="d" class="text-center text-[11px] text-gray-400 font-medium py-1">{{ d }}</div>
      </div>
      <div class="grid grid-cols-7 gap-1">
        <!-- 空白占位 -->
        <div v-for="n in firstDayOfWeek" :key="'empty-'+n"></div>
        <!-- 日期卡片 -->
        <div
          v-for="day in daysInMonth" :key="day"
          class="rounded-lg p-1.5 cursor-pointer min-h-[90px] flex flex-col"
          :class="{
            'bg-amber-50 border border-amber-400': isToday(day),
            'bg-green-50 border border-green-200': !isToday(day) && isWeekend(day),
            'bg-white border border-gray-200': !isToday(day) && !isWeekend(day),
            'bg-amber-50/50 border border-amber-200': !isToday(day) && instancesByDate[getDateStr(day)]?.length > 0
          }"
          @click="clickDate(day)"
        >
          <div class="flex justify-between items-center">
            <span class="text-[11px]" :class="isToday(day) ? 'font-bold text-amber-800' : isWeekend(day) ? 'text-green-700 font-medium' : 'text-gray-400'">{{ day }}</span>
            <span v-if="instancesByDate[getDateStr(day)]?.length" class="text-[9px] text-amber-500 font-medium">{{ instancesByDate[getDateStr(day)].length }}项</span>
          </div>
          <div class="flex-1 flex flex-col gap-0.5 mt-1">
            <template v-if="instancesByDate[getDateStr(day)]?.length">
              <div
                v-for="inst in instancesByDate[getDateStr(day)].slice(0, 3)"
                :key="inst.id"
                class="text-[9px] rounded px-1 py-0.5 truncate"
                :class="categoryTagColors[inst.category] || 'bg-gray-50 text-gray-600'"
              >{{ inst.name }}</div>
              <div v-if="instancesByDate[getDateStr(day)].length > 3" class="text-[8px] text-gray-400">+{{ instancesByDate[getDateStr(day)].length - 3 }} 更多</div>
            </template>
            <div v-else class="flex-1 flex flex-col items-center justify-center opacity-35">
              <div class="text-lg leading-none">{{ emptyDayTexts[(day - 1) % emptyDayTexts.length].split(' ')[0] }}</div>
              <div class="text-[8px] text-gray-400 mt-0.5">{{ emptyDayTexts[(day - 1) % emptyDayTexts.length].split(' ')[1] || '' }}</div>
            </div>
          </div>
        </div>
      </div>
      <!-- 图例 -->
      <div class="flex gap-3 mt-2.5 pt-1.5 border-t border-gray-200 flex-wrap">
        <span class="text-[10px] text-gray-400 flex items-center gap-1"><span class="w-2.5 h-2.5 bg-amber-50 border border-amber-200 rounded"></span> 有任务</span>
        <span class="text-[10px] text-gray-400 flex items-center gap-1"><span class="w-2.5 h-2.5 bg-amber-50 border border-amber-400 rounded"></span> 今天</span>
        <span class="text-[10px] text-gray-400 flex items-center gap-1"><span class="w-2.5 h-2.5 bg-green-50 border border-green-200 rounded"></span> 周末</span>
        <span class="text-[10px] text-gray-400 flex items-center gap-1"><span class="w-2.5 h-2.5 bg-white border border-gray-200 rounded"></span> 无任务</span>
        <span class="text-[10px] text-gray-400">💡 点击日期跳转到清单打卡</span>
      </div>
    </div>
  </div>
</template>
```

---

### Task 9: 前端 — 家庭计划列表 & 详情页

**Files:**
- Create: `client/src/views/PlanList.vue`
- Create: `client/src/views/PlanDetail.vue`

- [ ] **Step 1: 创建 client/src/views/PlanList.vue**

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePlanStore } from '../stores/plan'
import { useTaskStore } from '../stores/task'

const router = useRouter()
const planStore = usePlanStore()
const taskStore = useTaskStore()
const showCreateDrawer = ref(false)
const editForm = ref({ name: '', description: '', due_date: '' })
const editingPlanId = ref<string | null>(null)
const deleteConfirm = ref<{ plan: any, show: boolean }>({ plan: null, show: false })

onMounted(async () => {
  await planStore.loadPlans()
})

function viewDetail(id: string) {
  router.push(`/plans/${id}`)
}

function openEdit(plan?: any) {
  editingPlanId.value = plan?.id || null
  editForm.value = {
    name: plan?.name || '',
    description: plan?.description || '',
    due_date: plan?.due_date || '',
  }
  showCreateDrawer.value = true
}

async function savePlan() {
  if (!editForm.value.name) return
  if (editingPlanId.value) {
    await planStore.updatePlan(editingPlanId.value, editForm.value)
  } else {
    await planStore.createPlan(editForm.value)
  }
  showCreateDrawer.value = false
}

function confirmDelete(plan: any) {
  deleteConfirm.value = { plan, show: true }
}

async function doDelete(deleteTasks: boolean) {
  if (!deleteConfirm.value.plan) return
  await planStore.deletePlan(deleteConfirm.value.plan.id, deleteTasks)
  deleteConfirm.value = { plan: null, show: false }
}

function getStatusLabel(status: string) {
  const map: Record<string, string> = { in_progress: '进行中', pending: '待定', completed: '已完成', expired: '已过期' }
  return map[status] || status
}
</script>

<template>
  <div class="flex flex-col h-full bg-[#f8f4e8]">
    <div class="bg-white border-b border-gray-200 px-3.5 py-2.5 flex items-center gap-2.5">
      <span class="text-sm font-semibold text-[#57534e]">📋 家庭计划</span>
      <span class="text-[11px] text-gray-400">共 {{ planStore.plans.length }} 个计划</span>
      <div class="ml-auto px-3.5 py-1.5 bg-amber-400 rounded-lg text-xs text-white font-medium cursor-pointer shadow flex items-center gap-1" @click="openEdit()">➕ 新建计划</div>
    </div>

    <div class="flex-1 overflow-y-auto p-3 space-y-2.5">
      <div v-for="plan in planStore.plans" :key="plan.id" class="bg-white rounded-xl p-3.5 border border-gray-200 shadow-sm">
        <div class="flex justify-between items-start">
          <div class="flex-1">
            <div class="flex items-center gap-2">
              <span class="text-sm font-semibold text-[#57534e]">{{ plan.name }}</span>
              <span class="text-[10px] bg-amber-50 rounded px-1.5 py-0.5 text-amber-700">{{ getStatusLabel(plan.status) }}</span>
            </div>
            <div v-if="plan.description" class="text-xs text-gray-400 mt-1 line-clamp-2">{{ plan.description }}</div>
            <div class="flex items-center gap-3 mt-2 flex-wrap">
              <span v-if="plan.due_date" class="text-[11px] text-orange-500">⏰ 距截止 {{ Math.ceil((new Date(plan.due_date).getTime() - Date.now()) / (86400000)) }} 天</span>
              <span v-if="plan.due_date" class="text-[11px] text-gray-400">📅 截止 {{ plan.due_date }}</span>
              <span class="text-[11px] text-emerald-600">✅ 待办 {{ plan.task_done_count }}/{{ plan.task_count }}</span>
            </div>
            <div v-if="plan.task_count > 0" class="h-1 bg-gray-100 rounded-full mt-2 overflow-hidden">
              <div class="h-full bg-amber-400 rounded-full" :style="{ width: `${plan.task_count > 0 ? (plan.task_done_count / plan.task_count) * 100 : 0}%` }"></div>
            </div>
          </div>
          <div class="flex gap-1 shrink-0 ml-3">
            <div class="w-7.5 h-7.5 bg-gray-100 rounded-md flex items-center justify-center cursor-pointer text-sm text-gray-400 border border-gray-200" @click="viewDetail(plan.id)">👁</div>
            <div class="w-7.5 h-7.5 bg-gray-100 rounded-md flex items-center justify-center cursor-pointer text-sm text-gray-400 border border-gray-200" @click="openEdit(plan)">✎</div>
            <div class="w-7.5 h-7.5 bg-red-50 rounded-md flex items-center justify-center cursor-pointer text-sm text-red-500 border border-red-200" @click="confirmDelete(plan)">🗑</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 新建/编辑抽屉 -->
    <div v-if="showCreateDrawer" class="fixed inset-0 z-30 flex">
      <div class="flex-1 bg-black/30" @click="showCreateDrawer = false"></div>
      <div class="w-[340px] bg-white shadow-2xl flex flex-col">
        <div class="px-4 py-4 border-b border-gray-100 flex justify-between items-center">
          <span class="text-sm font-semibold text-[#57534e]">{{ editingPlanId ? '✎ 编辑计划' : '➕ 新建计划' }}</span>
          <div class="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer text-base text-gray-400 border border-gray-200" @click="showCreateDrawer = false">✕</div>
        </div>
        <div class="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">计划名称 <span class="text-red-500">*</span></div>
            <input v-model="editForm.name" type="text" placeholder="输入计划名称" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">计划说明</div>
            <textarea v-model="editForm.description" placeholder="输入计划说明" rows="3" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400 resize-none"></textarea>
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">截止日期</div>
            <input v-model="editForm.due_date" type="date" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
        </div>
        <div class="px-4 py-3 border-t border-gray-100 flex gap-2.5">
          <button class="flex-1 py-2 bg-amber-400 rounded-lg text-sm font-medium text-white shadow-md" :disabled="!editForm.name" @click="savePlan">{{ editingPlanId ? '保存修改' : '创建计划' }}</button>
          <button class="flex-1 py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="showCreateDrawer = false">取消</button>
        </div>
      </div>
    </div>

    <!-- 删除确认弹窗 -->
    <div v-if="deleteConfirm.show" class="fixed inset-0 z-40 flex items-center justify-center bg-black/30">
      <div class="bg-white rounded-xl p-5 w-80 shadow-xl">
        <template v-if="deleteConfirm.plan?.task_count > 0">
          <div class="text-sm font-medium text-[#57534e] mb-2">计划「{{ deleteConfirm.plan.name }}」下有 {{ deleteConfirm.plan.task_count }} 项待办任务，请选择处理方式：</div>
          <div class="space-y-2">
            <button class="w-full py-2 bg-red-500 rounded-lg text-sm text-white font-medium" @click="doDelete(true)">🗑 删除计划及全部待办</button>
            <button class="w-full py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="doDelete(false)">仅删除计划，保留待办</button>
            <button class="w-full py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="deleteConfirm.show = false">取消</button>
          </div>
        </template>
        <template v-else>
          <div class="text-sm font-medium text-[#57534e] mb-4">确定删除计划「{{ deleteConfirm.plan.name }}」吗？</div>
          <div class="flex gap-2.5">
            <button class="flex-1 py-2 bg-red-500 rounded-lg text-sm text-white font-medium" @click="doDelete(true)">确认删除</button>
            <button class="flex-1 py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="deleteConfirm.show = false">取消</button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
```

- [ ] **Step 2: 创建 client/src/views/PlanDetail.vue**

```vue
<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlanStore } from '../stores/plan'
import { useTaskStore } from '../stores/task'

const route = useRoute()
const router = useRouter()
const planStore = usePlanStore()
const taskStore = useTaskStore()

onMounted(async () => {
  await planStore.loadPlanDetail(route.params.id as string)
})

async function toggleComplete(inst: any) {
  await taskStore.toggleInstance(inst.id)
  inst.is_completed = inst.is_completed ? 0 : 1
}
</script>

<template>
  <div class="p-4" v-if="planStore.currentPlan">
    <!-- 面包屑 -->
    <div class="text-xs text-gray-400 mb-3">
      <span class="cursor-pointer hover:text-amber-500" @click="router.push('/plans')">家庭计划</span>
      <span class="mx-1">›</span>
      <span class="text-[#57534e]">{{ planStore.currentPlan.name }}</span>
    </div>

    <!-- 计划信息头 -->
    <div class="bg-white rounded-xl p-4 border border-gray-200 mb-3">
      <div class="flex items-center gap-2">
        <span class="text-base font-semibold text-[#57534e]">{{ planStore.currentPlan.name }}</span>
        <span class="text-[10px] bg-amber-50 rounded px-1.5 py-0.5 text-amber-700">{{ planStore.currentPlan.status === 'in_progress' ? '进行中' : planStore.currentPlan.status }}</span>
      </div>
      <div v-if="planStore.currentPlan.description" class="text-xs text-gray-400 mt-1">{{ planStore.currentPlan.description }}</div>
      <div class="flex items-center gap-3 mt-2">
        <span v-if="planStore.currentPlan.due_date" class="text-[11px] text-orange-500">⏰ 倒计时 {{ Math.ceil((new Date(planStore.currentPlan.due_date).getTime() - Date.now()) / 86400000) }} 天</span>
        <span class="text-[11px] text-gray-400">📅 {{ planStore.currentPlan.due_date || '待定' }}</span>
      </div>
      <div class="h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
        <div class="h-full bg-amber-400 rounded-full" :style="{ width: `${planStore.currentPlan.task_count > 0 ? (planStore.currentPlan.task_done_count / planStore.currentPlan.task_count) * 100 : 0}%` }"></div>
      </div>
      <div class="text-[11px] text-gray-400 mt-1">进度 {{ planStore.currentPlan.task_done_count }}/{{ planStore.currentPlan.task_count }}</div>
    </div>

    <!-- 关联待办任务列表 -->
    <div class="text-sm font-semibold text-[#57534e] mb-2">📋 关联待办任务</div>
    <div class="space-y-1.5">
      <div v-for="task in planStore.currentPlan.tasks" :key="task.id"
        class="bg-white rounded-lg p-3 border"
        :class="task.done_count > 0 ? 'bg-green-50 border-green-200' : 'border-gray-200'">
        <div class="flex items-start gap-2">
          <div
            class="w-5 h-5 rounded flex items-center justify-center shrink-0 cursor-pointer mt-0.5"
            :class="task.done_count > 0 ? 'bg-emerald-500 text-white text-[11px]' : 'border-2 border-gray-300'"
            @click="toggleComplete(task)"
          >{{ task.done_count > 0 ? '✓' : '' }}</div>
          <div class="flex-1">
            <div class="text-sm font-medium" :class="task.done_count > 0 ? 'text-emerald-800 line-through' : 'text-[#57534e]'">{{ task.name }}</div>
            <div v-if="task.description" class="text-[11px] text-gray-400 mt-0.5">{{ task.description }}</div>
            <div class="text-[11px] text-gray-400 mt-1 flex gap-2">
              <span>{{ task.assignee }}</span>
              <span>⏰ {{ task.preferred_time }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
```

---

### Task 10: 前端 — 字典管理页面

**Files:**
- Create: `client/src/views/DictManage.vue`

- [ ] **Step 1: 创建 client/src/views/DictManage.vue**

```vue
<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useDictStore, type DictItem } from '../stores/dict'

const dictStore = useDictStore()
const activeType = ref('task_category')
const showDrawer = ref(false)
const editForm = ref<Partial<DictItem>>({ dict_type: 'task_category', dict_id: '', dict_name: '', sort_order: 0 })
const editingId = ref<string | null>(null)
const deleteConfirm = ref<DictItem | null>(null)

onMounted(async () => {
  await dictStore.loadDicts()
  await dictStore.loadDictTypes()
})

const filteredDicts = computed(() => {
  return dictStore.allDicts.filter(d => d.dict_type === activeType.value)
})

function openCreate() {
  editingId.value = null
  editForm.value = { dict_type: activeType.value, dict_id: '', dict_name: '', sort_order: 0, is_enabled: 1 }
  showDrawer.value = true
}

function openEdit(item: DictItem) {
  editingId.value = item.id
  editForm.value = { ...item }
  showDrawer.value = true
}

async function saveDict() {
  if (!editForm.value.dict_name) return
  if (editingId.value) {
    await dictStore.updateDict(editingId.value, { dict_name: editForm.value.dict_name, sort_order: editForm.value.sort_order, is_enabled: editForm.value.is_enabled ?? 1 })
  } else {
    await dictStore.createDict(editForm.value)
  }
  showDrawer.value = false
}

function confirmDelete(item: DictItem) {
  deleteConfirm.value = item
}

async function doDelete() {
  if (!deleteConfirm.value) return
  await dictStore.deleteDict(deleteConfirm.value.id)
  deleteConfirm.value = null
}
</script>

<template>
  <div class="flex flex-col h-full bg-[#f8f4e8]">
    <div class="bg-white border-b border-gray-200 px-3.5 py-2.5 flex items-center gap-2 flex-wrap">
      <span class="text-sm font-semibold text-[#57534e]">📖 字典管理</span>
      <div class="flex gap-1 ml-2">
        <span
          v-for="t in dictStore.dictTypes" :key="t"
          class="px-2.5 py-1 rounded-md text-xs cursor-pointer"
          :class="activeType === t ? 'bg-amber-400 text-white font-medium' : 'bg-gray-100 text-gray-400'"
          @click="activeType = t"
        >{{ t === 'task_category' ? '任务分类' : t === 'assignee' ? '执行人' : t }}</span>
        <span class="px-2.5 py-1 rounded-md text-xs bg-gray-100 text-gray-300 cursor-pointer">➕ 新增类型</span>
      </div>
      <div class="ml-auto px-3.5 py-1.5 bg-amber-400 rounded-lg text-xs text-white font-medium cursor-pointer shadow" @click="openCreate()">➕ 新增字典项</div>
    </div>

    <div class="flex-1 overflow-y-auto p-3">
      <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table class="w-full text-xs">
          <thead>
            <tr class="bg-gray-50 text-gray-400">
              <th class="text-left px-3 py-2 font-medium">字典ID</th>
              <th class="text-left px-3 py-2 font-medium">字典名称</th>
              <th class="text-center px-3 py-2 font-medium">排序</th>
              <th class="text-center px-3 py-2 font-medium">状态</th>
              <th class="text-center px-3 py-2 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredDicts" :key="item.id" class="border-t border-gray-100" :class="!item.is_enabled ? 'opacity-50' : ''">
              <td class="px-3 py-2 text-gray-400 font-mono">{{ item.dict_id }}</td>
              <td class="px-3 py-2 text-[#57534e]">{{ item.dict_name }}</td>
              <td class="px-3 py-2 text-center text-gray-400">{{ item.sort_order }}</td>
              <td class="px-3 py-2 text-center">
                <span class="px-2 py-0.5 rounded text-[10px]" :class="item.is_enabled ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'">{{ item.is_enabled ? '启用' : '停用' }}</span>
              </td>
              <td class="px-3 py-2 text-center">
                <span class="text-gray-400 cursor-pointer hover:text-amber-500 mr-2" @click="openEdit(item)">✎</span>
                <span class="text-red-400 cursor-pointer hover:text-red-600" @click="confirmDelete(item)">🗑</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="text-[10px] text-gray-400 mt-2">💡 ID不可修改，名称可修改，业务页面自动同步</div>
    </div>

    <!-- 新增/编辑抽屉 -->
    <div v-if="showDrawer" class="fixed inset-0 z-30 flex">
      <div class="flex-1 bg-black/30" @click="showDrawer = false"></div>
      <div class="w-[340px] bg-white shadow-2xl flex flex-col">
        <div class="px-4 py-4 border-b border-gray-100 flex justify-between items-center">
          <span class="text-sm font-semibold text-[#57534e]">{{ editingId ? '✎ 编辑字典项' : '➕ 新增字典项' }}</span>
          <div class="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer text-base text-gray-400 border border-gray-200" @click="showDrawer = false">✕</div>
        </div>
        <div class="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">字典ID <span class="text-red-500">*</span></div>
            <input v-model="editForm.dict_id" type="text" placeholder="如 cat_kitchen" :disabled="!!editingId"
              class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              :class="editingId ? 'text-gray-300' : 'text-[#57534e] focus:border-amber-400'" />
            <div v-if="editingId" class="text-[10px] text-orange-500 mt-0.5">⚠️ 创建后不可修改</div>
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">字典名称 <span class="text-red-500">*</span></div>
            <input v-model="editForm.dict_name" type="text" placeholder="如 🍳 厨房" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">排序</div>
            <input v-model.number="editForm.sort_order" type="number" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">状态</div>
            <div class="flex items-center gap-2">
              <div
                class="w-10 h-5.5 rounded-full relative cursor-pointer"
                :class="editForm.is_enabled ? 'bg-amber-400' : 'bg-gray-300'"
                @click="editForm.is_enabled = editForm.is_enabled ? 0 : 1"
              >
                <div class="w-[18px] h-[18px] bg-white rounded-full absolute top-[2px] shadow-sm transition-all" :class="editForm.is_enabled ? 'right-[2px]' : 'left-[2px]'"></div>
              </div>
              <span class="text-xs" :class="editForm.is_enabled ? 'text-amber-700 font-medium' : 'text-gray-400'">{{ editForm.is_enabled ? '启用' : '停用' }}</span>
            </div>
          </div>
          <div v-if="!editingId">
            <div class="text-[11px] text-gray-400 font-medium mb-1">字典类型</div>
            <select v-model="editForm.dict_type" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400">
              <option v-for="t in dictStore.dictTypes" :key="t" :value="t">{{ t === 'task_category' ? '任务分类' : t === 'assignee' ? '执行人' : t }}</option>
            </select>
          </div>
        </div>
        <div class="px-4 py-3 border-t border-gray-100 flex gap-2.5">
          <button class="flex-1 py-2 bg-amber-400 rounded-lg text-sm font-medium text-white shadow-md" :disabled="!editForm.dict_name || (!editingId && !editForm.dict_id)" @click="saveDict">{{ editingId ? '保存' : '创建' }}</button>
          <button class="flex-1 py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="showDrawer = false">取消</button>
        </div>
      </div>
    </div>

    <!-- 删除确认 -->
    <div v-if="deleteConfirm" class="fixed inset-0 z-40 flex items-center justify-center bg-black/30">
      <div class="bg-white rounded-xl p-5 w-72 shadow-xl">
        <div class="text-sm font-medium text-[#57534e] mb-4">确定删除字典项「{{ deleteConfirm.dict_name }}」吗？</div>
        <div class="flex gap-2.5">
          <button class="flex-1 py-2 bg-red-500 rounded-lg text-sm text-white font-medium" @click="doDelete()">确认删除</button>
          <button class="flex-1 py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="deleteConfirm = null">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>
```

---

### Task 11: 安装依赖 & 启动验证

- [ ] **Step 1: 安装后端依赖**

```bash
cd /Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server
npm install
```

Expected: dependencies installed successfully

- [ ] **Step 2: 安装前端依赖**

```bash
cd /Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client
npm install
```

Expected: dependencies installed successfully

- [ ] **Step 3: 启动后端服务验证**

```bash
cd /Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/server
node src/index.js
```

Expected: `Server running on http://localhost:3001`

- [ ] **Step 4: 启动前端开发服务器**

```bash
cd /Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/client
npx vite
```

Expected: Vite dev server running on http://localhost:5173

- [ ] **Step 5: 验证 API 接口**

```bash
curl http://localhost:3001/api/dict
```

Expected: JSON with default dictionary items

---

## 自审检查

1. **Spec coverage:**
   - ✅ 首页（生活金句、倒计时、今日待办、家庭计划、家庭日历、FAB）
   - ✅ 🧹 家务管理 → 清单打卡（逐天分页、每日10天、编辑抽屉、删除确认）
   - ✅ 🧹 家务管理 → 排班日历（月视图、缩略标签、缺省态、点击跳到打卡）
   - ✅ 📋 家庭计划（计划卡片列表、详情页、新建/编辑/删除抽屉、关联待办可选删除）
   - ✅ 📅 日历（路由预留，首页已有周/月视图）
   - ✅ ⚙️ 配置 → 字典管理（字典类型切换、CRUD、抽屉编辑、删除确认）
   - ✅ 数据库设计（公共字段、UUID外键、task_template+task_daily_instance主明细、sys_dict、family_plan）
   - ✅ 配色方案（#fbbf24 主色、#f8f4e8 背景、暖棕文字）

2. **Placeholder scan:** 无占位符，所有代码完整。

3. **Type consistency:** 前端接口与后端返回字段一致，`api.ts` 中的泛型与 store 中的接口类型匹配。<｜end▁of▁thinking｜>实施计划已完整生成！让我为您总结计划内容：

---

## 📋 实施计划总览

计划已保存至 [docs/superpowers/plans/2026-06-04-family-butler-implementation.md](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/docs/superpowers/plans/2026-06-04-family-butler-implementation.md)

### 技术栈
- **前端**: Vue 3 + TypeScript + Vite + Tailwind CSS v4 + Pinia + Vue Router
- **后端**: Express.js + better-sqlite3 + UUID
- **数据库**: SQLite（文件型，零配置）

### 共 11 个 Task：

| Task | 内容 | 文件数 |
|:---|:---|:---:|
| **Task 1** | 项目初始化 & 基础结构 | 16 个文件 |
| **Task 2** | 后端 API — 字典管理 | 1 个路由 |
| **Task 3** | 后端 API — 待办任务模板 & 每日实例 | 1 个路由（含日期生成逻辑） |
| **Task 4** | 后端 API — 家庭计划 | 1 个路由 |
| **Task 5** | 前端 API 封装 & 状态管理 | 4 个文件 |
| **Task 6** | 前端首页 + FAB + 创建抽屉 | 3 个组件 |
| **Task 7** | 清单打卡页 | 2 个文件 |
| **Task 8** | 排班日历视图 | 1 个文件 |
| **Task 9** | 家庭计划列表 & 详情页 | 2 个文件 |
| **Task 10** | 字典管理页面 | 1 个文件 |
| **Task 11** | 安装依赖 & 启动验证 | — |

### 执行方式建议

我推荐使用 **subagent-driven-development** 方式执行，我会逐个 Task 调度子 Agent 执行，每个 Task 完成后审查再继续下一步。

**是否开始执行 Task 1（项目初始化）？**-1">任务名称 <span class="text-red-500">*</span></div>
          <input v-model="form.name" type="text" placeholder="输入任务名称" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">任务说明</div>
          <textarea v-model="form.description" placeholder="输入任务说明（支持多行）" rows="2" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400 resize-none"></textarea>
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb