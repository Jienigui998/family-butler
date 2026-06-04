import { Router } from 'express';
import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

function toLocalDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function todayLocal() {
  return toLocalDateStr(new Date());
}

function generateInstanceDates(template) {
  const config = JSON.parse(template.schedule_config || '{}');
  const startDate = new Date(template.start_date + 'T00:00:00');
  const endDate = template.end_date ? new Date(template.end_date + 'T00:00:00') : null;
  const today = new Date();
  const todayLocalStr = todayLocal();
  const dates = [];
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 90);
  maxDate.setHours(0, 0, 0, 0);
  const limit = endDate && endDate < maxDate ? endDate : maxDate;
  let current = new Date(Math.max(startDate.getTime(), today.getTime()));
  current.setHours(0, 0, 0, 0);
  while (current <= limit) {
    let include = false;
    const currentDateStr = toLocalDateStr(current);
    switch (template.schedule_type) {
      case 'once':
        if (currentDateStr === template.start_date) include = true;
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
      dates.push(currentDateStr);
    }
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

function regenerateFutureInstances(templateId) {
  const template = db.prepare('SELECT * FROM task_template WHERE id = ?').get(templateId);
  if (!template) return;
  const todayStr = todayLocal();
  db.prepare('DELETE FROM task_daily_instance WHERE template_id = ? AND instance_date > ?').run(templateId, todayStr);
  if (!template.is_active) return;
  const dates = generateInstanceDates(template);
  const insertInstance = db.prepare('INSERT INTO task_daily_instance (id, template_id, instance_date, created_by_id, created_by_name, updated_by_id, updated_by_name) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const insertMany = db.transaction((items) => {
    for (const date of items) {
      if (date > todayStr) {
        insertInstance.run(uuidv4(), templateId, date, template.created_by_id, template.created_by_name, template.updated_by_id, template.updated_by_name);
      }
    }
  });
  insertMany(dates);
}

router.get('/templates', (req, res) => {
  try {
    const templates = db.prepare("SELECT t.*, (SELECT COUNT(*) FROM task_daily_instance i WHERE i.template_id = t.id AND i.instance_date = date('now','localtime')) as today_has, (SELECT COUNT(*) FROM task_daily_instance i WHERE i.template_id = t.id AND i.instance_date = date('now','localtime') AND i.is_completed = 1) as today_done FROM task_template t ORDER BY t.created_at DESC").all();
    res.json({ data: templates });
  } catch (err) {
    res.status(500).json({ error: '查询任务模板失败' });
  }
});

router.post('/templates', (req, res) => {
  try {
    const { name, description, assignee, category, is_important = 0, plan_id, schedule_type = 'daily', schedule_config = '{"interval":1}', start_date, preferred_time = '09:00', is_active = 1 } = req.body;
    if (!name || !assignee || !category || !start_date) return res.status(400).json({ error: '缺少必填字段' });
    const id = uuidv4();
    db.prepare('INSERT INTO task_template (id, name, description, assignee, category, is_important, plan_id, schedule_type, schedule_config, start_date, preferred_time, is_active, created_by_id, created_by_name, updated_by_id, updated_by_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(id, name, description || '', assignee, category, is_important, plan_id || null, schedule_type, typeof schedule_config === 'string' ? schedule_config : JSON.stringify(schedule_config), start_date, preferred_time, is_active, req.audit.userId, req.audit.userName, req.audit.userId, req.audit.userName);
    const template = db.prepare('SELECT * FROM task_template WHERE id = ?').get(id);
    const dates = generateInstanceDates(template);
    const insertInstance = db.prepare('INSERT INTO task_daily_instance (id, template_id, instance_date, created_by_id, created_by_name, updated_by_id, updated_by_name) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const insertMany = db.transaction((items) => { for (const date of items) { insertInstance.run(uuidv4(), id, date, req.audit.userId, req.audit.userName, req.audit.userId, req.audit.userName); } });
    insertMany(dates);
    res.json({ data: { id } });
  } catch (err) {
    res.status(500).json({ error: '创建任务模板失败' });
  }
});

router.put('/templates/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM task_template WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: '任务不存在' });
    const fields = ['name','description','assignee','category','is_important','plan_id','schedule_type','schedule_config','start_date','end_date','preferred_time','is_active'];
    const updates = [];
    const values = [];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        updates.push(f + ' = ?');
        values.push(f === 'schedule_config' && typeof req.body[f] === 'object' ? JSON.stringify(req.body[f]) : req.body[f]);
      }
    }
    if (updates.length > 0) {
      updates.push('updated_by_id = ?');
      updates.push('updated_by_name = ?');
      updates.push("updated_at = datetime('now','localtime')");
      values.push(req.audit.userId, req.audit.userName, req.params.id);
      db.prepare('UPDATE task_template SET ' + updates.join(', ') + ' WHERE id = ?').run(...values);
    }
    const changedFields = ['schedule_type', 'schedule_config', 'start_date', 'end_date', 'is_active'];
    if (changedFields.some(f => req.body[f] !== undefined)) {
      regenerateFutureInstances(req.params.id);
    }
    res.json({ data: { id: req.params.id } });
  } catch (err) {
    res.status(500).json({ error: '更新任务模板失败' });
  }
});

router.delete('/templates/:id', (req, res) => {
  try {
    const { keep_history } = req.query;
    const today = todayLocal();
    if (keep_history === 'true') {
      db.prepare('DELETE FROM task_daily_instance WHERE template_id = ? AND instance_date > ? AND is_completed = 0').run(req.params.id, today);
      db.prepare('UPDATE task_template SET is_active = 0 WHERE id = ?').run(req.params.id);
    } else {
      db.prepare('DELETE FROM task_daily_instance WHERE template_id = ?').run(req.params.id);
      db.prepare('DELETE FROM task_template WHERE id = ?').run(req.params.id);
    }
    res.json({ data: { id: req.params.id } });
  } catch (err) {
    res.status(500).json({ error: '删除任务模板失败' });
  }
});

router.get('/instances', (req, res) => {
  try {
    const { start_date, end_date, page = 1, page_size = 10 } = req.query;
    const todayStr = todayLocal();
    let queryStart = start_date || todayStr;
    let queryEnd = end_date;
    if (!queryEnd && !start_date) {
      const start = new Date(todayStr + 'T00:00:00');
      start.setDate(start.getDate() + (page - 1) * page_size);
      queryStart = toLocalDateStr(start);
      const end = new Date(start);
      end.setDate(end.getDate() + page_size - 1);
      queryEnd = toLocalDateStr(end);
    }
    const instances = db.prepare('SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.schedule_type, t.is_important, t.plan_id FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date BETWEEN ? AND ? AND t.is_active = 1 ORDER BY i.instance_date, t.preferred_time').all(queryStart, queryEnd);
    res.json({ data: instances, start_date: queryStart, end_date: queryEnd });
  } catch (err) {
    res.status(500).json({ error: '查询每日实例失败' });
  }
});

router.patch('/instances/:id/toggle', (req, res) => {
  try {
    const inst = db.prepare('SELECT * FROM task_daily_instance WHERE id = ?').get(req.params.id);
    if (!inst) return res.status(404).json({ error: '实例不存在' });
    const newCompleted = inst.is_completed ? 0 : 1;
    const completedAt = newCompleted ? new Date().toISOString() : null;
    db.prepare('UPDATE task_daily_instance SET is_completed = ?, completed_at = ?, updated_by_id = ?, updated_by_name = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ?').run(newCompleted, completedAt, req.audit.userId, req.audit.userName, req.params.id);
    res.json({ data: { id: req.params.id, is_completed: newCompleted, completed_at: completedAt } });
  } catch (err) {
    res.status(500).json({ error: '切换打卡状态失败' });
  }
});

router.patch('/instances/:id/skip', (req, res) => {
  try {
    db.prepare("UPDATE task_daily_instance SET skipped = 1, updated_by_id = ?, updated_by_name = ?, updated_at = datetime('now','localtime') WHERE id = ?").run(req.audit.userId, req.audit.userName, req.params.id);
    res.json({ data: { id: req.params.id, skipped: 1 } });
  } catch (err) {
    res.status(500).json({ error: '跳过实例失败' });
  }
});

router.get('/calendar', (req, res) => {
  try {
    const { year, month, assignee } = req.query;
    const monthStart = year + '-' + String(month).padStart(2, '0') + '-01';
    const monthEndDate = new Date(year, month, 0).getDate();
    const monthEnd = year + '-' + String(month).padStart(2, '0') + '-' + monthEndDate;
    let query = 'SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.schedule_type, t.is_important, t.plan_id FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date BETWEEN ? AND ? AND t.is_active = 1';
    const params = [monthStart, monthEnd];
    if (assignee && assignee !== 'all') {
      query += ' AND t.assignee = ?';
      params.push(assignee);
    }
    query += ' ORDER BY i.instance_date, t.preferred_time';
    const instances = db.prepare(query).all(...params);
    res.json({ data: instances });
  } catch (err) {
    res.status(500).json({ error: '查询日历数据失败' });
  }
});

router.get('/today-summary', (req, res) => {
  try {
    const todayStr = todayLocal();
    const tasks = db.prepare("SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.is_important, t.plan_id FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date = ? AND t.is_active = 1 ORDER BY t.preferred_time").all(todayStr);
    const total = tasks.length;
    const done = tasks.filter(t => t.is_completed).length;
    res.json({ data: { tasks, total, done } });
  } catch (err) {
    res.status(500).json({ error: '查询今日概览失败' });
  }
});

router.get('/important', (req, res) => {
  try {
    const templates = db.prepare('SELECT * FROM task_template WHERE is_important = 1 AND is_active = 1 ORDER BY start_date').all();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const importantItems = templates.map(t => {
      const start = new Date(t.start_date + 'T00:00:00');
      const diffDays = Math.ceil((start - today) / (24 * 60 * 60 * 1000));
      const taskCount = db.prepare('SELECT COUNT(*) as count FROM task_daily_instance WHERE template_id = ? AND instance_date >= ?').get(t.id, t.start_date);
      return { ...t, days_remaining: diffDays, task_count: taskCount.count };
    });
    res.json({ data: importantItems });
  } catch (err) {
    res.status(500).json({ error: '查询重要提醒失败' });
  }
});

export default router;
