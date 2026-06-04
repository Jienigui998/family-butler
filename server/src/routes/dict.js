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
