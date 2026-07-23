// v1.02 数据库迁移脚本 — 字典数据同步
// 在部署后执行：node server/scripts/migrate-v1.02.mjs
// 或在服务器项目目录执行：node scripts/migrate-v1.02.mjs

import db from '../src/db.js';
import { v4 as uuidv4 } from 'uuid';

console.log('📦 v1.02 数据库迁移开始...\n');

// 1. 新增执行人
const assignees = [
  { dict_id: 'person_xuanxuan', dict_name: '👦 轩轩', sort_order: 4 },
  { dict_id: 'person_grandma', dict_name: '👵 奶奶', sort_order: 5 },
  { dict_id: 'person_grandpa', dict_name: '👴 爷爷', sort_order: 6 },
];

for (const a of assignees) {
  const exist = db.prepare('SELECT id FROM sys_dict WHERE dict_type = ? AND dict_id = ?').get('assignee', a.dict_id);
  if (!exist) {
    db.prepare('INSERT INTO sys_dict (id, dict_type, dict_id, dict_name, sort_order) VALUES (?, ?, ?, ?, ?)')
      .run(uuidv4(), 'assignee', a.dict_id, a.dict_name, a.sort_order);
    console.log(`  ✅ 新增执行人: ${a.dict_name}`);
  } else {
    console.log(`  ⏭️  执行人已存在: ${a.dict_name}`);
  }
}

// 2. 更新运动/学习图标
const updates = [
  { dict_id: 'sport', dict_name: '⚽ 运动' },
  { dict_id: 'learn', dict_name: '📚 学习' },
];
for (const u of updates) {
  const exist = db.prepare('SELECT id FROM sys_dict WHERE dict_type = ? AND dict_id = ?').get('task_category', u.dict_id);
  if (exist) {
    db.prepare('UPDATE sys_dict SET dict_name = ? WHERE dict_type = ? AND dict_id = ?')
      .run(u.dict_name, 'task_category', u.dict_id);
    console.log(`  ✅ 更新分类图标: ${u.dict_name}`);
  }
}

// 3. 新增旅游/游戏
const categories = [
  { dict_id: 'travel', dict_name: '🏖️ 旅游', sort_order: 9 },
  { dict_id: 'game', dict_name: '🎮 游戏', sort_order: 10 },
];
for (const c of categories) {
  const exist = db.prepare('SELECT id FROM sys_dict WHERE dict_type = ? AND dict_id = ?').get('task_category', c.dict_id);
  if (!exist) {
    db.prepare('INSERT INTO sys_dict (id, dict_type, dict_id, dict_name, sort_order) VALUES (?, ?, ?, ?, ?)')
      .run(uuidv4(), 'task_category', c.dict_id, c.dict_name, c.sort_order);
    console.log(`  ✅ 新增分类: ${c.dict_name}`);
  } else {
    console.log(`  ⏭️  分类已存在: ${c.dict_name}`);
  }
}

// 4. 删除卧室/花园
const toDelete = ['cat_bedroom', 'cat_garden'];
for (const id of toDelete) {
  const exist = db.prepare('SELECT id, dict_name FROM sys_dict WHERE dict_type = ? AND dict_id = ?').get('task_category', id);
  if (exist) {
    // 检查是否有任务使用了该分类
    const taskCount = db.prepare('SELECT COUNT(*) as count FROM task_template WHERE category = ?').get(id);
    if (taskCount.count > 0) {
      console.log(`  ⚠️  分类 ${exist.dict_name} 仍被 ${taskCount.count} 个任务使用，跳过删除`);
    } else {
      db.prepare('DELETE FROM sys_dict WHERE dict_type = ? AND dict_id = ?').run('task_category', id);
      console.log(`  ✅ 删除分类: ${exist.dict_name}`);
    }
  } else {
    console.log(`  ⏭️  分类已不存在: ${id}`);
  }
}

console.log('\n✅ v1.02 数据库迁移完成');
