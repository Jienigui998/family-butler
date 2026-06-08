import { Router } from 'express';
import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

router.get('/types', (req, res) => {
  try {
    const types = db.prepare('SELECT DISTINCT dict_type FROM sys_dict ORDER BY dict_type').all();
    res.json({ data: types.map(t => t.dict_type) });
  } catch (err) {
    res.status(500).json({ error: '查询字典类型失败' });
  }
});

router.get('/:type', (req, res) => {
  try {
    const items = db.prepare('SELECT * FROM sys_dict WHERE dict_type = ? AND is_enabled = 1 ORDER BY sort_order').all(req.params.type);
    res.json({ data: items });
  } catch (err) {
    res.status(500).json({ error: '查询字典项失败' });
  }
});

router.get('/', (req, res) => {
  try {
    const items = db.prepare('SELECT * FROM sys_dict ORDER BY dict_type, sort_order').all();
    res.json({ data: items });
  } catch (err) {
    res.status(500).json({ error: '查询字典项失败' });
  }
});

router.post('/', (req, res) => {
  try {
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
  } catch (err) {
    console.error('创建字典项失败:', err.message);
    res.status(500).json({ error: '创建字典项失败: ' + err.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { dict_name, sort_order, is_enabled } = req.body;
    if (!dict_name) {
      return res.status(400).json({ error: 'dict_name 不能为空' });
    }
    const result = db.prepare(`
      UPDATE sys_dict SET dict_name = ?, sort_order = ?, is_enabled = ?,
        updated_by_id = ?, updated_by_name = ?, updated_at = datetime('now','localtime')
      WHERE id = ?
    `).run(dict_name, sort_order, is_enabled ?? 1, req.audit.userId, req.audit.userName, req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: '字典项不存在' });
    }
    res.json({ data: { id: req.params.id } });
  } catch (err) {
    res.status(500).json({ error: '更新字典项失败' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM sys_dict WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: '字典项不存在' });
    }
    res.json({ data: { id: req.params.id } });
  } catch (err) {
    res.status(500).json({ error: '删除字典项失败' });
  }
});

export default router;
