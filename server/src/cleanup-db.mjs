import db from './db.js';
import { initDB } from './db.js';

if (process.env.DB_MODE !== 'test') {
  console.error('❌ 禁止在生产数据库上执行清理脚本！');
  console.error('   请使用 DB_MODE=test 环境变量切换到测试数据库后再执行。');
  process.exit(1);
}

initDB();

console.log('🧪 [测试数据库] 开始清理...');

// 清理所有测试数据
db.prepare('DELETE FROM sys_operation_log').run();
db.prepare('DELETE FROM task_daily_instance').run();
db.prepare('DELETE FROM task_template').run();
db.prepare('DELETE FROM family_plan').run();

console.log('✅ 数据库清理完成');
process.exit(0);
