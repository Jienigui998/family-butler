import { Router } from 'express';
import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

router.get('/', (req, res) => {
  try {
    const plans = db.prepare("SELECT p.*, (SELECT COUNT(*) FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE t.plan_id = p.id AND t.is_active = 1) as task_count, (SELECT COUNT(*) FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE t.plan_id = p.id AND t.is_active = 1 AND i.is_completed = 1) as task_done_count FROM family_plan p ORDER BY p.created_at DESC").all();
    // 动态计算状态：所有任务完成时标记为 completed
    for (const plan of plans) {
      if (plan.task_count > 0 && plan.task_done_count >= plan.task_count) {
        plan.status = 'completed';
      }
    }
    res.json({ data: plans });
  } catch (err) {
    res.status(500).json({ error: '查询计划列表失败' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const plan = db.prepare('SELECT * FROM family_plan WHERE id = ?').get(req.params.id);
    if (!plan) return res.status(404).json({ error: '计划不存在' });
    const planWithCounts = db.prepare("SELECT p.*, (SELECT COUNT(*) FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE t.plan_id = p.id AND t.is_active = 1) as task_count, (SELECT COUNT(*) FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE t.plan_id = p.id AND t.is_active = 1 AND i.is_completed = 1) as task_done_count FROM family_plan p WHERE p.id = ?").get(req.params.id);
    // 动态计算状态
    if (planWithCounts.task_count > 0 && planWithCounts.task_done_count >= planWithCounts.task_count) {
      planWithCounts.status = 'completed';
    }
    const tasks = db.prepare("SELECT t.*, (SELECT COUNT(*) FROM task_daily_instance i WHERE i.template_id = t.id AND i.is_completed = 1) as done_count, (SELECT COUNT(*) FROM task_daily_instance i WHERE i.template_id = t.id) as total_count FROM task_template t WHERE t.plan_id = ? ORDER BY t.created_at").all(req.params.id);
    res.json({ data: { ...planWithCounts, tasks } });
  } catch (err) {
    res.status(500).json({ error: '查询计划详情失败' });
  }
});

router.get('/:id/instances', (req, res) => {
  try {
    const { page = 1, page_size = 50 } = req.query;
    const offset = (page - 1) * page_size;
    const plan = db.prepare('SELECT * FROM family_plan WHERE id = ?').get(req.params.id);
    if (!plan) return res.status(404).json({ error: '计划不存在' });
    const countResult = db.prepare("SELECT COUNT(*) as total FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id WHERE t.plan_id = ?").get(req.params.id);
    const total = countResult.total;
    const instances = db.prepare("SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.schedule_type, t.is_important, d.dict_name as assignee_name FROM task_daily_instance i JOIN task_template t ON i.template_id = t.id LEFT JOIN sys_dict d ON d.dict_type = 'assignee' AND d.dict_id = t.assignee WHERE t.plan_id = ? ORDER BY i.instance_date DESC, t.preferred_time LIMIT ? OFFSET ?").all(req.params.id, Number(page_size), Number(offset));
    res.json({ data: { instances, total, page: Number(page), page_size: Number(page_size) } });
  } catch (err) {
    res.status(500).json({ error: '查询计划实例失败' });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, description, due_date } = req.body;
    if (!name) return res.status(400).json({ error: '计划名称必填' });
    const id = uuidv4();
    db.prepare('INSERT INTO family_plan (id, name, description, due_date, status, created_by_id, created_by_name, updated_by_id, updated_by_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(id, name, description || '', due_date || null, due_date ? 'in_progress' : 'pending', req.audit.userId, req.audit.userName, req.audit.userId, req.audit.userName);
    res.json({ data: { id } });
  } catch (err) {
    res.status(500).json({ error: '创建计划失败' });
  }
});

router.put('/:id', (req, res) => {
  try {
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
      updates.push("updated_at = datetime('now','localtime')");
      values.push(req.audit.userId, req.audit.userName, req.params.id);
      const result = db.prepare('UPDATE family_plan SET ' + updates.join(', ') + ' WHERE id = ?').run(...values);
      if (result.changes === 0) return res.status(404).json({ error: '计划不存在' });
    }
    res.json({ data: { id: req.params.id } });
  } catch (err) {
    res.status(500).json({ error: '更新计划失败' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const { delete_tasks } = req.query;
    if (delete_tasks === 'true') {
      db.prepare('DELETE FROM task_template WHERE plan_id = ?').run(req.params.id);
    } else {
      db.prepare('UPDATE task_template SET plan_id = NULL WHERE plan_id = ?').run(req.params.id);
    }
    const result = db.prepare('DELETE FROM family_plan WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: '计划不存在' });
    res.json({ data: { id: req.params.id } });
  } catch (err) {
    res.status(500).json({ error: '删除计划失败' });
  }
});

export default router;
