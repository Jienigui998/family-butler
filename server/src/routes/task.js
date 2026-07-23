import { Router } from 'express';
import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import { logOperation } from '../middleware/operation-log.js';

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
  const limit = endDate ? endDate : maxDate;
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
  // 删除未来的未完成实例
  db.prepare('DELETE FROM task_daily_instance WHERE template_id = ? AND instance_date > ? AND is_completed = 0').run(templateId, todayStr);
  // 如果起始日期改晚了，删除起始日期之前的未完成实例
  if (template.start_date > todayStr) {
    db.prepare('DELETE FROM task_daily_instance WHERE template_id = ? AND instance_date < ? AND is_completed = 0').run(templateId, template.start_date);
  }
  if (!template.is_active) return;
  const dates = generateInstanceDates(template);
  const insertInstance = db.prepare('INSERT INTO task_daily_instance (id, template_id, instance_date, created_by_id, created_by_name, updated_by_id, updated_by_name) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const insertMany = db.transaction((items) => {
    for (const date of items) {
      if (date > todayStr) {
        const existing = db.prepare('SELECT id FROM task_daily_instance WHERE template_id = ? AND instance_date = ?').get(templateId, date);
        if (!existing) {
          insertInstance.run(uuidv4(), templateId, date, template.created_by_id, template.created_by_name, template.updated_by_id, template.updated_by_name);
        }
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
    const { name, description, assignee, category, is_important = 0, plan_id, schedule_type = 'daily', schedule_config = '{"interval":1}', start_date, end_date, preferred_time = '09:00', is_active = 1 } = req.body;
    // 布尔值转数字（better-sqlite3 不支持绑定布尔值）
    const imp = Number(is_important);
    const act = Number(is_active);
    if (!name || !assignee || !category || !start_date) return res.status(400).json({ error: '缺少必填字段' });
    const id = uuidv4();
    db.prepare('INSERT INTO task_template (id, name, description, assignee, category, is_important, plan_id, schedule_type, schedule_config, start_date, end_date, preferred_time, is_active, created_by_id, created_by_name, updated_by_id, updated_by_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(id, name, description || '', assignee, category, imp, plan_id || null, schedule_type, typeof schedule_config === 'string' ? schedule_config : JSON.stringify(schedule_config), start_date, end_date || null, preferred_time, act, req.audit.userId, req.audit.userName, req.audit.userId, req.audit.userName);
    const template = db.prepare('SELECT * FROM task_template WHERE id = ?').get(id);
    const dates = generateInstanceDates(template);
    const insertInstance = db.prepare('INSERT INTO task_daily_instance (id, template_id, instance_date, created_by_id, created_by_name, updated_by_id, updated_by_name) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const insertMany = db.transaction((items) => { for (const date of items) { insertInstance.run(uuidv4(), id, date, req.audit.userId, req.audit.userName, req.audit.userId, req.audit.userName); } });
    insertMany(dates);
    logOperation({ operationType: 'create', entityType: 'task_template', entityId: id, summary: `创建任务「${name}」`, detail: { schedule_type, schedule_config, start_date, end_date }, audit: req.audit });
    res.json({ data: { id } });
  } catch (err) {
    console.error('创建任务模板失败:', err);
    res.status(500).json({ error: '创建任务模板失败: ' + err.message });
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
    logOperation({ operationType: 'update', entityType: 'task_template', entityId: req.params.id, summary: `更新任务「${req.body.name || existing.name}」`, detail: req.body, audit: req.audit });
    res.json({ data: { id: req.params.id } });
  } catch (err) {
    console.error('更新任务模板失败:', err);
    res.status(500).json({ error: '更新任务模板失败: ' + err.message });
  }
});

router.delete('/templates/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT id, name FROM task_template WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: '任务不存在' });
    const { keep_history } = req.query;
    const today = todayLocal();
    if (keep_history === 'true') {
      db.prepare('DELETE FROM task_daily_instance WHERE template_id = ? AND instance_date > ? AND is_completed = 0').run(req.params.id, today);
      db.prepare('UPDATE task_template SET is_active = 0 WHERE id = ?').run(req.params.id);
    } else {
      db.prepare('DELETE FROM task_daily_instance WHERE template_id = ?').run(req.params.id);
      db.prepare('DELETE FROM task_template WHERE id = ?').run(req.params.id);
    }
    logOperation({ operationType: 'delete', entityType: 'task_template', entityId: req.params.id, summary: `删除任务「${existing.name}」`, detail: { keep_history }, audit: req.audit });
    res.json({ data: { id: req.params.id } });
  } catch (err) {
    console.error('删除任务模板失败:', err);
    res.status(500).json({ error: '删除任务模板失败' });
  }
});

router.get('/instances', (req, res) => {
  try {
    const { page = 1, page_size = 100, date, status = 'pending', direction } = req.query;
    const todayStr = todayLocal();

    if (date) {
      let activeFilter = status === 'all' ? '' : " AND t.is_active = 1";
      let q = "SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.schedule_type, t.schedule_config, t.is_important, t.plan_id, t.is_active FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date = ?" + activeFilter;
      if (status === 'pending') q += " AND i.is_completed = 0";
      q += " ORDER BY t.preferred_time";
      const instances = db.prepare(q).all(date);
      let statsActiveFilter = status === 'all' ? '' : " AND t.is_active = 1";
      const stats = db.prepare("SELECT COUNT(*) as total, SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) as done FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date = ?" + statsActiveFilter).get(date);
      return res.json({ data: instances, date_mode: true, date, date_stats: { [date]: { total: stats.total, done: stats.done || 0 } } });
    }

    const offset = (Number(page) - 1) * Number(page_size);
    let whereExtra = status === 'pending' ? ' AND i.is_completed = 0' : '';
    let activeFilter = status === 'all' ? '' : ' AND t.is_active = 1';

    // direction=past 时查当天+过去的待办（首页未办告警概览用），默认查当天+未来的
    const dateOp = direction === 'past' ? '<=' : '>=';

    let countSql = "SELECT COUNT(*) as total FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date " + dateOp + " ?" + activeFilter + whereExtra;
    const { total } = db.prepare(countSql).get(todayStr);
    let dataSql = "SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.schedule_type, t.schedule_config, t.is_important, t.plan_id, t.is_active FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date " + dateOp + " ?" + activeFilter + whereExtra + " ORDER BY i.instance_date, t.preferred_time LIMIT ? OFFSET ?";
    const instances = db.prepare(dataSql).all(todayStr, Number(page_size), Number(offset));

    // 查询每日期真实的完成统计
    let statActiveFilter = status === 'all' ? '' : ' AND t.is_active = 1';
    let minDate = todayStr;
    let maxDate = todayStr;
    if (instances.length > 0) {
      minDate = instances[0].instance_date;
      maxDate = instances[instances.length - 1].instance_date;
    }
    const statsRows = db.prepare("SELECT instance_date, COUNT(*) as total, SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) as done FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date BETWEEN ? AND ?" + statActiveFilter + " GROUP BY i.instance_date").all(minDate, maxDate);
    const date_stats = {};
    for (const row of statsRows) {
      date_stats[row.instance_date] = { total: row.total, done: row.done || 0 };
    }

    res.json({ data: instances, total, page: Number(page), page_size: Number(page_size), has_more: (offset + instances.length) < total, date_stats });
  } catch (err) {
    res.status(500).json({ error: '查询每日实例失败' });
  }
});

router.get('/overdue', (req, res) => {
  try {
    const { page = 1, page_size = 10, date } = req.query;
    const todayStr = todayLocal();

    if (date) {
      const instances = db.prepare("SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.schedule_type, t.schedule_config, t.is_important, t.plan_id FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date = ? AND t.is_active = 1 ORDER BY t.preferred_time").all(date);
      return res.json({ data: instances, date_mode: true, date });
    }

    const offset = (Number(page) - 1) * Number(page_size);

    // 全部日期的总天数（给首页摘要用）
    const allTotalResult = db.prepare("SELECT COUNT(DISTINCT i.instance_date) as total FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date < ? AND t.is_active = 1 AND i.is_completed = 0").get(todayStr);
    const allTotal = allTotalResult.total;

    // 获取当前页的未办日期列表（基于实际数据分页，不基于固定日期范围）
    const overdueDates = db.prepare("SELECT DISTINCT i.instance_date FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date < ? AND t.is_active = 1 AND i.is_completed = 0 ORDER BY i.instance_date DESC LIMIT ? OFFSET ?").all(todayStr, Number(page_size), offset);

    let instances = [];
    if (overdueDates.length > 0) {
      const dateList = overdueDates.map(r => r.instance_date);
      const placeholders = dateList.map(() => '?').join(',');
      instances = db.prepare(`SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.schedule_type, t.schedule_config, t.is_important, t.plan_id FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date IN (${placeholders}) AND t.is_active = 1 ORDER BY i.instance_date DESC, t.preferred_time`).all(...dateList);
    }

    // 计算总页数：有多少个有未办任务的日期
    const { total } = allTotalResult;

    // 检查是否还有更多页
    const nextOffset = offset + Number(page_size);
    const hasMoreResult = db.prepare("SELECT COUNT(DISTINCT i.instance_date) as c FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date < ? AND t.is_active = 1 AND i.is_completed = 0").get(todayStr);
    const hasMore = hasMoreResult.c > nextOffset;

    res.json({ data: instances, total, all_total: allTotal, has_more: hasMore });
  } catch (err) {
    console.error('查询未办告警失败:', err);
    res.status(500).json({ error: '查询未办告警失败' });
  }
});

router.patch('/instances/:id/toggle', (req, res) => {
  try {
    const inst = db.prepare('SELECT * FROM task_daily_instance WHERE id = ?').get(req.params.id);
    if (!inst) return res.status(404).json({ error: '实例不存在' });
    const newCompleted = inst.is_completed ? 0 : 1;
    const completedAt = newCompleted ? new Date().toISOString() : null;
    db.prepare('UPDATE task_daily_instance SET is_completed = ?, completed_at = ?, updated_by_id = ?, updated_by_name = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ?').run(newCompleted, completedAt, req.audit.userId, req.audit.userName, req.params.id);
    logOperation({ operationType: 'update', entityType: 'task_daily_instance', entityId: req.params.id, summary: `${newCompleted ? '完成' : '取消完成'}实例「${inst.id}」`, detail: { template_id: inst.template_id, instance_date: inst.instance_date, new_completed: newCompleted }, audit: req.audit });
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
    let query = 'SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.schedule_type, t.schedule_config, t.is_important, t.plan_id FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date BETWEEN ? AND ? AND t.is_active = 1';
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
    const tasks = db.prepare("SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.schedule_type, t.schedule_config, t.is_important, t.plan_id, t.is_active FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE i.instance_date = ? ORDER BY t.preferred_time").all(todayStr);
    const total = tasks.length;
    const done = tasks.filter(t => t.is_completed).length;
    res.json({ data: { tasks, total, done } });
  } catch (err) {
    res.status(500).json({ error: '查询今日概览失败' });
  }
});

router.get('/important', (req, res) => {
  try {
    const todayStr = todayLocal();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const templates = db.prepare('SELECT * FROM task_template WHERE is_important = 1 AND is_active = 1').all();

    const importantItems = templates.map(t => {
      const start = new Date(t.start_date + 'T00:00:00');
      const diffDays = Math.ceil((start - today) / (24 * 60 * 60 * 1000));
      const taskCount = db.prepare('SELECT COUNT(*) as count FROM task_daily_instance WHERE template_id = ? AND instance_date >= ?').get(t.id, t.start_date);
      // 今天之前（不含今天）的未完成实例数 = 真正过期
      const { before_today } = db.prepare("SELECT COUNT(*) as before_today FROM task_daily_instance WHERE template_id = ? AND instance_date < ? AND is_completed = 0").get(t.id, todayStr);
      // 今天当天的未完成实例数 = 今日待办
      const { today_pending } = db.prepare("SELECT COUNT(*) as today_pending FROM task_daily_instance WHERE template_id = ? AND instance_date = ? AND is_completed = 0").get(t.id, todayStr);
      // 今天的实例总数（含已完成的）
      const { today_total } = db.prepare("SELECT COUNT(*) as today_total FROM task_daily_instance WHERE template_id = ? AND instance_date = ?").get(t.id, todayStr);
      // 最近的一个待办实例日期
      const nextRow = db.prepare("SELECT MIN(instance_date) as next_date FROM task_daily_instance WHERE template_id = ? AND is_completed = 0").get(t.id);
      const next_pending_date = nextRow?.next_date || null;
      return { ...t, days_remaining: diffDays, task_count: taskCount.count, pending_before_today: before_today, pending_today: today_pending, today_total, next_pending_date };
    });

    // 过滤：已过期且今天也没有待办、未来也没有待办的，排除掉
    const filtered = importantItems.filter(t => {
      if (t.days_remaining > 0) return true; // 未来的全部保留
      // 已过期的：有历史未办 或 今天有待办 才保留（未来有实例但无待办不保留）
      return t.pending_before_today > 0 || t.pending_today > 0;
    });

    filtered.sort((a, b) => {
      // 有历史过期未办的最紧急
      const aOverdue = a.pending_before_today > 0 ? 0 : 1;
      const bOverdue = b.pending_before_today > 0 ? 0 : 1;
      if (aOverdue !== bOverdue) return aOverdue - bOverdue;
      // 都有历史过期，按过期天数倒序
      if (a.pending_before_today > 0 && b.pending_before_today > 0) return a.days_remaining - b.days_remaining;
      // 都未来按日期升序
      return a.start_date.localeCompare(b.start_date);
    });

    res.json({ data: filtered });
  } catch (err) {
    console.error('查询重要提醒失败:', err);
    res.status(500).json({ error: '查询重要提醒失败' });
  }
});

export default router;
