import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mode = process.env.DB_MODE === 'test' ? 'test' : 'production';
const dbFileName = mode === 'test' ? 'test-family-butler.db' : 'family-butler.db';
const dbPath = path.join(__dirname, '../../data', dbFileName);

import fs from 'fs';
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export { mode as dbMode };

export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS sys_dict (
      id TEXT PRIMARY KEY,
      dict_type TEXT NOT NULL,
      dict_id TEXT NOT NULL,
      dict_name TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0,
      is_enabled INTEGER DEFAULT 1,
      created_by_id TEXT,
      created_by_name TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_by_id TEXT,
      updated_by_name TEXT,
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      UNIQUE(dict_type, dict_id)
    );

    CREATE TABLE IF NOT EXISTS family_plan (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      due_date TEXT,
      status TEXT DEFAULT 'in_progress',
      created_by_id TEXT,
      created_by_name TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_by_id TEXT,
      updated_by_name TEXT,
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS task_template (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      assignee TEXT NOT NULL,
      category TEXT NOT NULL,
      is_important INTEGER DEFAULT 0,
      plan_id TEXT,
      schedule_type TEXT NOT NULL DEFAULT 'daily',
      schedule_config TEXT NOT NULL DEFAULT '{}',
      start_date TEXT NOT NULL,
      end_date TEXT,
      preferred_time TEXT NOT NULL DEFAULT '09:00',
      is_active INTEGER DEFAULT 1,
      created_by_id TEXT,
      created_by_name TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_by_id TEXT,
      updated_by_name TEXT,
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (plan_id) REFERENCES family_plan(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS task_daily_instance (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL,
      instance_date TEXT NOT NULL,
      is_completed INTEGER DEFAULT 0,
      completed_at TEXT,
      skipped INTEGER DEFAULT 0,
      created_by_id TEXT,
      created_by_name TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_by_id TEXT,
      updated_by_name TEXT,
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (template_id) REFERENCES task_template(id) ON DELETE CASCADE,
      UNIQUE(template_id, instance_date)
    );

    CREATE INDEX IF NOT EXISTS idx_task_instance_date ON task_daily_instance(instance_date);
    CREATE INDEX IF NOT EXISTS idx_task_instance_template ON task_daily_instance(template_id);
    CREATE INDEX IF NOT EXISTS idx_task_template_plan ON task_template(plan_id);
    CREATE INDEX IF NOT EXISTS idx_sys_dict_type ON sys_dict(dict_type);

    CREATE TABLE IF NOT EXISTS sys_operation_log (
      id TEXT PRIMARY KEY,
      operation_type TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      summary TEXT,
      detail TEXT,
      result TEXT DEFAULT 'success',
      user_id TEXT,
      user_name TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );
    CREATE INDEX IF NOT EXISTS idx_oplog_created ON sys_operation_log(created_at);
    CREATE INDEX IF NOT EXISTS idx_oplog_type ON sys_operation_log(operation_type);
    CREATE INDEX IF NOT EXISTS idx_oplog_entity ON sys_operation_log(entity_type, entity_id);
  `);

  const dictCount = db.prepare('SELECT COUNT(*) as count FROM sys_dict').get();
  if (dictCount.count === 0) {
    const insertDict = db.prepare(
      'INSERT INTO sys_dict (id, dict_type, dict_id, dict_name, sort_order) VALUES (?, ?, ?, ?, ?)'
    );
    const dicts = [
      [uuidv4(), 'task_category', 'cat_kitchen', '🍳 厨房', 1],
      [uuidv4(), 'task_category', 'cat_clean', '🧹 清洁', 2],
      [uuidv4(), 'task_category', 'cat_laundry', '🧺 洗衣', 4],
      [uuidv4(), 'task_category', 'cat_pet', '🐾 宠物', 6],
      [uuidv4(), 'task_category', 'sport', '⚽ 运动', 7],
      [uuidv4(), 'task_category', 'learn', '📚 学习', 8],
      [uuidv4(), 'task_category', 'travel', '🏖️ 旅游', 9],
      [uuidv4(), 'task_category', 'game', '🎮 游戏', 10],
      [uuidv4(), 'assignee', 'person_mom', '👩 妈妈', 1],
      [uuidv4(), 'assignee', 'person_dad', '👨 爸爸', 2],
      [uuidv4(), 'assignee', 'person_daughter', '👧 女儿', 3],
      [uuidv4(), 'assignee', 'person_xuanxuan', '👦 轩轩', 4],
      [uuidv4(), 'assignee', 'person_grandma', '👵 奶奶', 5],
      [uuidv4(), 'assignee', 'person_grandpa', '👴 爷爷', 6],
    ];
    const insertMany = db.transaction((items) => {
      for (const item of items) {
        insertDict.run(...item);
      }
    });
    insertMany(dicts);
  }
}

export default db;
