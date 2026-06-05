import db from './db.js';

console.log('开始清理数据库...');

// 清理任务相关数据
db.prepare('DELETE FROM task_daily_instance').run();
db.prepare('DELETE FROM task_template').run();
db.prepare('DELETE FROM family_plan').run();

console.log('✅ 数据库清理完成');
process.exit(0);
