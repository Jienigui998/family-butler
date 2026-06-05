import db from './db.js';
import { initDB } from './db.js';
import { v4 as uuidv4 } from 'uuid';

if (process.env.DB_MODE !== 'test') {
  console.error('❌ 禁止在生产数据库上执行种子数据脚本！');
  console.error('   请使用 DB_MODE=test 环境变量切换到测试数据库后再执行。');
  console.error('   命令: DB_MODE=test node src/seed-data.mjs');
  process.exit(1);
}

// 先建表（测试库可能是新的）
initDB();

console.log('🌱 [测试数据库] 开始生成测试数据...\n');

// 先清理旧数据
db.prepare('DELETE FROM task_daily_instance').run();
db.prepare('DELETE FROM task_template').run();
db.prepare('DELETE FROM family_plan').run();

function toDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const uuid = () => uuidv4();
const userId = 'user-001';
const userName = 'tester';

// ========== 1. 创建任务模板 ==========
const templates = [
  { name: '打扫客厅', assignee: 'person_mom', category: 'cat_clean', schedule_type: 'daily', schedule_config: '{"interval":1}', start_date: '2026-05-01', preferred_time: '09:00', is_important: 0 },
  { name: '拖厨房地板', assignee: 'person_dad', category: 'cat_kitchen', schedule_type: 'daily', schedule_config: '{"interval":1}', start_date: '2026-05-01', preferred_time: '10:00', is_important: 0 },
  { name: '洗衣服', assignee: 'person_mom', category: 'cat_laundry', schedule_type: 'weekly_days', schedule_config: '{"days":[1,3,5]}', start_date: '2026-05-01', preferred_time: '08:00', is_important: 0 },
  { name: '给花浇水', assignee: 'person_daughter', category: 'cat_garden', schedule_type: 'daily', schedule_config: '{"interval":2}', start_date: '2026-05-01', preferred_time: '18:00', is_important: 0 },
  { name: '遛狗', assignee: 'person_daughter', category: 'cat_pet', schedule_type: 'daily', schedule_config: '{"interval":1}', start_date: '2026-05-01', end_date: '2026-06-10', preferred_time: '07:00', is_important: 0 },
  { name: '整理卧室', assignee: 'person_dad', category: 'cat_bedroom', schedule_type: 'weekly_days', schedule_config: '{"days":[2,4,6]}', start_date: '2026-05-01', preferred_time: '20:00', is_important: 0 },
  { name: '大扫除', assignee: 'person_mom', category: 'cat_clean', schedule_type: 'weekly_n', schedule_config: '{"interval":2}', start_date: '2026-05-04', preferred_time: '14:00', is_important: 1 },
  { name: '去超市采购', assignee: 'person_dad', category: 'cat_kitchen', schedule_type: 'weekly_days', schedule_config: '{"days":[6]}', start_date: '2026-05-02', preferred_time: '10:00', is_important: 0 },
  { name: '检查作业', assignee: 'person_mom', category: 'cat_bedroom', schedule_type: 'daily', schedule_config: '{"interval":1}', start_date: '2026-06-01', preferred_time: '19:00', is_important: 1 },
  { name: '家庭会议', assignee: 'person_dad', category: 'cat_kitchen', schedule_type: 'once', schedule_config: '{}', start_date: '2026-06-15', preferred_time: '20:00', is_important: 1 },
  { name: '洗车', assignee: 'person_dad', category: 'cat_clean', schedule_type: 'monthly', schedule_config: '{"day_of_month":1}', start_date: '2026-05-01', preferred_time: '09:00', is_important: 0 },
  { name: '垃圾分类', assignee: 'person_daughter', category: 'cat_clean', schedule_type: 'daily', schedule_config: '{"interval":1}', start_date: '2026-05-15', preferred_time: '07:30', is_important: 0 },
];

const templateIds = [];
const insertTemplate = db.prepare(`
  INSERT INTO task_template (id, name, description, assignee, category, is_important, plan_id, schedule_type, schedule_config, start_date, end_date, preferred_time, is_active, created_by_id, created_by_name, updated_by_id, updated_by_name)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

function generateInstanceDates(tpl) {
  const config = JSON.parse(tpl.schedule_config || '{}');
  const startDate = new Date(tpl.start_date + 'T00:00:00');
  const endDate = tpl.end_date ? new Date(tpl.end_date + 'T00:00:00') : new Date('2026-06-30T00:00:00');
  const dates = [];
  let current = new Date(startDate);
  current.setHours(0, 0, 0, 0);
  while (current <= endDate) {
    let include = false;
    const currentDateStr = toDateStr(current);
    switch (tpl.schedule_type) {
      case 'once':
        if (currentDateStr === tpl.start_date) include = true;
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
    if (include) dates.push(currentDateStr);
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

for (const tpl of templates) {
  const id = uuid();
  templateIds.push(id);
  insertTemplate.run(id, tpl.name, '', tpl.assignee, tpl.category, tpl.is_important, null,
    tpl.schedule_type, tpl.schedule_config, tpl.start_date, tpl.end_date || null,
    tpl.preferred_time, 1, userId, userName, userId, userName);
}

console.log(`✅ 创建了 ${templates.length} 个任务模板`);

// ========== 2. 生成每日实例（5月+6月所有日期）==========
const insertInstance = db.prepare(`
  INSERT INTO task_daily_instance (id, template_id, instance_date, is_completed, completed_at, skipped, created_by_id, created_by_name, updated_by_id, updated_by_name)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

let totalInstances = 0;
let completedInstances = 0;

// 生成每个模板的实例
for (let ti = 0; ti < templates.length; ti++) {
  const tpl = templates[ti];
  const tplId = templateIds[ti];
  const dates = generateInstanceDates(tpl);

  for (const dateStr of dates) {
    const d = new Date(dateStr + 'T00:00:00');
    const now = new Date();

    // 过去的日期（5月及6月初）部分标记为完成
    // 将来的日期（今天以后）全部未完成
    let isCompleted = 0;
    let completedAt = null;
    let skipped = 0;

    if (dateStr < toDateStr(now)) {
      const daysAgo = Math.floor((now - d) / 86400000);
      // 最近3天（包括昨天）保留更多未完成
      let completedChance = 0.6;
      if (daysAgo <= 3) completedChance = 0.25;
      if (daysAgo <= 1) completedChance = 0.1;
      if (Math.random() < completedChance) {
        isCompleted = 1;
        completedAt = `${dateStr}T${String(Math.floor(Math.random() * 8) + 8).padStart(2,'0')}:${String(Math.floor(Math.random() * 60)).padStart(2,'0')}:00.000Z`;
        completedInstances++;
      }
    }

    insertInstance.run(uuid(), tplId, dateStr, isCompleted, completedAt, skipped,
      userId, userName, userId, userName);
    totalInstances++;
  }
}

console.log(`✅ 生成了 ${totalInstances} 条每日实例（已完成 ${completedInstances} 条）`);

// ========== 3. 创建一些家庭计划 ==========
const insertPlan = db.prepare(`
  INSERT INTO family_plan (id, name, description, due_date, status, created_by_id, created_by_name, updated_by_id, updated_by_name)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

insertPlan.run(uuid(), '暑假出行计划', '计划一次家庭出游，包含景点、住宿、交通安排', '2026-07-01', 'in_progress', userId, userName, userId, userName);
insertPlan.run(uuid(), '房屋装修', '客厅和厨房重新装修', '2026-08-15', 'pending', userId, userName, userId, userName);
insertPlan.run(uuid(), '春季大扫除', '已经完成了全屋大扫除', '2026-05-20', 'completed', userId, userName, userId, userName);
insertPlan.run(uuid(), '孩子暑假安排', '报名兴趣班、夏令营等', '2026-06-30', 'in_progress', userId, userName, userId, userName);

// 将某些任务关联到第一个计划
db.prepare("UPDATE task_template SET plan_id = (SELECT id FROM family_plan WHERE name = '暑假出行计划' LIMIT 1) WHERE name IN ('遛狗','去超市采购','家庭会议')").run();

console.log('✅ 创建了 4 个家庭计划');
console.log('\n🎉 测试数据生成完成！');
console.log(`   数据范围: 2026-05-01 ~ 2026-06-30`);
console.log(`   待办模板: ${templates.length} 个`);
console.log(`   每日实例: ${totalInstances} 条 (已完成 ${completedInstances} 条)`);
console.log(`   家庭计划: 4 个`);
process.exit(0);
