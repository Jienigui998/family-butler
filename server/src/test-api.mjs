import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:3001/api';
let server;

function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

async function api(path, options = {}) {
  const url = `${BASE}${path}`;
  const headers = { 'Content-Type': 'application/json', 'X-User-Id': 'test', 'X-User-Name': 'tester', ...options.headers };
  const res = await fetch(url, { headers, ...options });
  const body = await res.json();
  return { status: res.status, body };
}

describe('API 测试', () => {
  before(async () => {
    const dbName = process.env.DB_MODE === 'test' ? 'test-family-butler.db' : 'family-butler.db';
    const dbPath = path.join(__dirname, '../data', dbName);
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    try { fs.unlinkSync(dbPath); } catch {}

    return new Promise((resolve) => {
      server = spawn('node', ['src/index.js'], {
        cwd: path.join(__dirname, '..'),
        stdio: 'pipe',
        env: { ...process.env, DB_MODE: 'test' },
      });
      setTimeout(resolve, 2000);
    });
  });

  after(() => {
    if (server) server.kill();
  });

  it('GET /api/dict/types — 返回字典类型列表', async () => {
    const { status, body } = await api('/dict/types');
    assert.equal(status, 200);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.includes('task_category'));
  });

  it('GET /api/dict — 返回所有字典项（含默认数据）', async () => {
    const { status, body } = await api('/dict');
    assert.equal(status, 200);
    assert.ok(body.data.length >= 6);
  });

  it('GET /api/dict/task_category — 返回任务分类的字典项', async () => {
    const { status, body } = await api('/dict/task_category');
    assert.equal(status, 200);
    assert.ok(body.data.every(d => d.dict_type === 'task_category'));
    assert.ok(body.data.some(d => d.dict_id === 'cat_kitchen'));
  });

  it('POST /api/dict — 创建字典项', async () => {
    const { status, body } = await api('/dict', {
      method: 'POST',
      body: JSON.stringify({ dict_type: 'task_category', dict_id: 'cat_test', dict_name: '🧪 测试' }),
    });
    assert.equal(status, 200);
    assert.ok(body.data.id);
  });

  it('POST /api/dict — 缺少必填字段返回400', async () => {
    const { status, body } = await api('/dict', {
      method: 'POST',
      body: JSON.stringify({ dict_type: 'task_category' }),
    });
    assert.equal(status, 400);
    assert.ok(body.error);
  });

  it('POST /api/tasks/templates — 创建每日任务并生成本日实例', async () => {
    const { status, body } = await api('/tasks/templates', {
      method: 'POST',
      body: JSON.stringify({
        name: '拖地',
        assignee: 'person_mom',
        category: 'cat_clean',
        schedule_type: 'daily',
        schedule_config: { interval: 1 },
        start_date: todayLocal(),
        preferred_time: '10:00',
      }),
    });
    assert.equal(status, 200);
    assert.ok(body.data.id);
  });

  it('GET /api/tasks/today-summary — 返回今日待办', async () => {
    const { status, body } = await api('/tasks/today-summary');
    assert.equal(status, 200);
    assert.ok(body.data.tasks.length >= 1);
    assert.equal(typeof body.data.total, 'number');
  });

  it('POST /api/tasks/templates — 创建重要提醒任务', async () => {
    const { status, body } = await api('/tasks/templates', {
      method: 'POST',
      body: JSON.stringify({
        name: '开学准备',
        assignee: 'person_dad',
        category: 'cat_bedroom',
        is_important: 1,
        schedule_type: 'weekly_days',
        schedule_config: { days: [1, 3, 5] },
        start_date: '2026-09-01',
        preferred_time: '08:00',
      }),
    });
    assert.equal(status, 200);
    assert.ok(body.data.id);
  });

  it('GET /api/tasks/important — 返回重要提醒（含倒计时）', async () => {
    const { status, body } = await api('/tasks/important');
    assert.equal(status, 200);
    assert.ok(body.data.length >= 1);
    assert.ok(body.data[0].days_remaining !== undefined);
  });

  it('GET /api/tasks/templates — 返回模板列表', async () => {
    const { status, body } = await api('/tasks/templates');
    assert.equal(status, 200);
    assert.ok(body.data.length >= 2);
  });

  it('GET /api/tasks/instances — 返回实例（带分页）', async () => {
    const { status, body } = await api(`/tasks/instances?start_date=${todayLocal()}&end_date=${todayLocal()}`);
    assert.equal(status, 200);
    assert.ok(body.data.length >= 1);
  });

  it('PATCH /api/tasks/instances/:id/toggle — 切换打卡状态', async () => {
    const { body: summary } = await api('/tasks/today-summary');
    const task = summary.data.tasks[0];
    const { status, body } = await api(`/tasks/instances/${task.id}/toggle`, { method: 'PATCH' });
    assert.equal(status, 200);
    assert.equal(body.data.is_completed, 1);
  });

  it('PATCH /api/tasks/instances/:id/toggle — 取消打卡', async () => {
    const { body: summary } = await api('/tasks/today-summary');
    const doneTask = summary.data.tasks.find(t => t.is_completed);
    if (doneTask) {
      const { status, body } = await api(`/tasks/instances/${doneTask.id}/toggle`, { method: 'PATCH' });
      assert.equal(status, 200);
      assert.equal(body.data.is_completed, 0);
    }
  });

  it('GET /api/tasks/calendar — 按月查询日历数据', async () => {
    const now = new Date();
    const { status, body } = await api(`/tasks/calendar?year=${now.getFullYear()}&month=${now.getMonth() + 1}`);
    assert.equal(status, 200);
    assert.ok(Array.isArray(body.data));
  });

  it('POST /api/plans — 创建家庭计划', async () => {
    const { status, body } = await api('/plans', {
      method: 'POST',
      body: JSON.stringify({ name: '📚 开学准备', description: '孩子6岁准备上小学', due_date: '2026-08-31' }),
    });
    assert.equal(status, 200);
    assert.ok(body.data.id);
  });

  it('GET /api/plans — 返回计划列表（含任务统计）', async () => {
    const { status, body } = await api('/plans');
    assert.equal(status, 200);
    assert.ok(body.data.length >= 1);
  });

  it('GET /api/plans/:id — 返回计划详情', async () => {
    const { body: list } = await api('/plans');
    const planId = list.data[0].id;
    const { status, body } = await api(`/plans/${planId}`);
    assert.equal(status, 200);
    assert.equal(body.data.id, planId);
    assert.ok(Array.isArray(body.data.tasks));
  });

  it('PUT /api/plans/:id — 更新计划', async () => {
    const { body: list } = await api('/plans');
    const planId = list.data[0].id;
    const { status, body } = await api(`/plans/${planId}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'completed' }),
    });
    assert.equal(status, 200);
  });

  it('POST /api/tasks/templates — 缺少必填字段返回400', async () => {
    const { status, body } = await api('/tasks/templates', {
      method: 'POST',
      body: JSON.stringify({ name: '无执行人任务' }),
    });
    assert.equal(status, 400);
    assert.ok(body.error);
  });
});
