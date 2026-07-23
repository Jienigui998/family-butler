import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 从 .env 文件加载环境变量
const envPath = path.join(__dirname, '../.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx > 0) {
        const key = trimmed.slice(0, eqIdx).trim();
        const val = trimmed.slice(eqIdx + 1).trim();
        if (!process.env[key]) process.env[key] = val;
      }
    }
  }
}

const dbPath = path.join(__dirname, '../../data', 'family-butler.db');

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

function toLocalDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const today = new Date();
const todayStr = toLocalDateStr(today);

const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);
const yesterdayStr = toLocalDateStr(yesterday);

const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
const todayWeekday = weekdays[today.getDay()];
const yesterdayWeekday = weekdays[yesterday.getDay()];

function getAssigneeLabel(assignee) {
  const map = {
    'person_mom': '👩 妈妈',
    'person_dad': '👨 爸爸',
    'person_daughter': '👧 女儿',
  };
  return map[assignee] || assignee;
}

function escMd(s) {
  return String(s).replace(/\*/g, '\\*').replace(/_/g, '\\_').replace(/`/g, '\\`');
}

function buildContent() {
  const todayTasks = db.prepare(`
    SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.is_important
    FROM task_daily_instance i
    JOIN task_template t ON i.template_id = t.id
    WHERE i.instance_date = ?
    ORDER BY t.assignee, t.preferred_time
  `).all(todayStr);

  const yesterdayPending = db.prepare(`
    SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.is_important
    FROM task_daily_instance i
    JOIN task_template t ON i.template_id = t.id
    WHERE i.instance_date = ? AND i.is_completed = 0 AND i.skipped = 0
    ORDER BY t.assignee, t.preferred_time
  `).all(yesterdayStr);

  const olderOverdue = db.prepare(`
    SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time, t.is_important, i.instance_date
    FROM task_daily_instance i
    JOIN task_template t ON i.template_id = t.id
    WHERE i.instance_date < ? AND i.is_completed = 0 AND i.skipped = 0 AND t.is_active = 1
    ORDER BY i.instance_date DESC, t.assignee
  `).all(yesterdayStr);

  const totalToday = todayTasks.length;
  const doneToday = todayTasks.filter(t => t.is_completed).length;
  const totalPending = todayTasks.filter(t => !t.is_completed && !t.skipped).length;
  const totalOverdue = yesterdayPending.length + olderOverdue.length;

  let md = '';

  md += `# 📋 家庭待办 · ${today.getMonth() + 1}月${today.getDate()}日 周${todayWeekday}\n\n`;
  md += `> 今日 **${totalToday}** 项 · 已完成 **${doneToday}** 项\n\n`;

  md += `---\n\n`;

  if (todayTasks.length > 0) {
    md += `## 📌 今日待办\n\n`;

    const assigneeGroups = {};
    for (const t of todayTasks) {
      const key = t.assignee;
      if (!assigneeGroups[key]) assigneeGroups[key] = { pending: [], done: [], skipped: [] };
      if (t.skipped) {
        assigneeGroups[key].skipped.push(t);
      } else if (t.is_completed) {
        assigneeGroups[key].done.push(t);
      } else {
        assigneeGroups[key].pending.push(t);
      }
    }

    for (const [assignee, groups] of Object.entries(assigneeGroups)) {
      md += `**${getAssigneeLabel(assignee)}**\n\n`;

      for (const t of groups.pending) {
        const important = t.is_important ? '🔥 ' : '';
        md += `- ⬜ ${important}**${escMd(t.name)}** \`${t.preferred_time.slice(0, 5)}\`\n`;
      }

      for (const t of groups.done) {
        md += `- ✅ ~~${escMd(t.name)}~~\n`;
      }

      for (const t of groups.skipped) {
        md += `- ⏭️ ~~${escMd(t.name)}（已跳过）~~\n`;
      }

      md += `\n`;
    }

    md += `---\n\n`;
  }

  if (yesterdayPending.length > 0) {
    md += `## ⚠️ 昨日未完成（${yesterdayStr} 周${yesterdayWeekday}）\n\n`;

    const yesterdayGroups = {};
    for (const t of yesterdayPending) {
      const key = t.assignee;
      if (!yesterdayGroups[key]) yesterdayGroups[key] = [];
      yesterdayGroups[key].push(t);
    }

    for (const [assignee, tasks] of Object.entries(yesterdayGroups)) {
      md += `**${getAssigneeLabel(assignee)}**\n`;
      for (const t of tasks) {
        md += `- ❌ ${escMd(t.name)}\n`;
      }
      md += `\n`;
    }

    md += `---\n\n`;
  }

  if (olderOverdue.length > 0) {
    const dateGroups = {};
    for (const t of olderOverdue) {
      const d = t.instance_date;
      if (!dateGroups[d]) dateGroups[d] = [];
      dateGroups[d].push(t);
    }

    const dateEntries = Object.entries(dateGroups).slice(0, 5);

    md += `## 📌 更早逾期任务\n\n`;

    for (const [dateStr, tasks] of dateEntries) {
      const d = new Date(dateStr + 'T00:00:00');
      const wd = weekdays[d.getDay()];
      const daysOverdue = Math.floor((today - d) / (24 * 60 * 60 * 1000));
      md += `**${dateStr} 周${wd}（逾期${daysOverdue}天）**\n`;
      for (const t of tasks) {
        md += `- 🔴 ${getAssigneeLabel(t.assignee)}：${escMd(t.name)}\n`;
      }
      md += `\n`;
    }

    if (Object.keys(dateGroups).length > 5) {
      md += `> 还有更多逾期任务，请打开应用查看\n\n`;
    }

    md += `---\n\n`;
  }

  md += `> 家庭管家 · 每日自动推送  \n`;
  md += `> 打开应用打卡记录完成情况\n`;

  const title = totalPending > 0
    ? `📋 ${today.getMonth() + 1}/${today.getDate()} 还差${totalPending}项待办`
    : `🎉 ${today.getMonth() + 1}/${today.getDate()} 今日待办已全部完成`;

  return { md, title };
}

async function sendServerChan(sendKey, title, content) {
  const res = await fetch(`https://sctapi.ftqq.com/${sendKey}.send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, desp: content }),
  });
  const data = await res.json();
  if (data.code !== 0) {
    throw new Error(`Server酱 发送失败: ${JSON.stringify(data)}`);
  }
  return data;
}

const SEND_KEY = process.env.SERVERCHAN_SENDKEY;

if (!SEND_KEY) {
  console.error('请设置 SERVERCHAN_SENDKEY 环境变量');
  process.exit(1);
}

try {
  const { md, title } = buildContent();
  await sendServerChan(SEND_KEY, title, md);
  console.log('推送成功:', title);
} catch (err) {
  console.error('推送失败:', err.message);
  process.exit(1);
} finally {
  db.close();
}
