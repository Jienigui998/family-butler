# Git 备份记录

> 项目：每天-project（家庭管家系统）
> 仓库路径：`/Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project`
> 维护时间：2026-06-05

---

## 备份记录表

| 日期 | Commit Hash | 分支 | 描述 |
|------|------------|------|------|
| 2026-07-23 | `710c30a` | master | fix: overdue display, plan status auto-complete, homepage plan filter, H5 tab rename |
| 2026-06-05 | `1a57ed1` | master | fix: make disabled badge red and visible |
| 2026-06-05 | `ec09284` | master | feat: schedule type config UI in create task drawer |
| 2026-06-05 | `5bcd216` | master | docs: add project-overview, git-backup-record, update optimization-record |
| 2026-06-05 | `607453e` | master | feat: milestone v0.2 — complete optimization set |
| 2026-06-05 | `89fcd38` | master | fix: timezone bug in date generation and add API tests |
| 2026-06-05 | `42064a5` | master | fix: home calendar real data, task edit, pagination, toggle |
| 2026-06-05 | `dca1932` | master | Merge branch 'feature/family-butler' |
| 2026-06-05 | `d6589ce` | feature/family-butler | feat: add calendar, plan, and dict management views |
| 2026-06-05 | `85b574c` | branch | feat: add chores checklist page with pagination |
| 2026-06-05 | `5c523c7` | branch | feat: add home page, FAB and create task drawer |

---

## 恢复操作指引

```bash
# 查看所有备份版本
git log --oneline

# 恢复到指定版本（保留工作区修改）
git checkout <commit-hash> -- .

# 恢复到指定版本（硬重置，丢失之后所有修改）
git reset --hard <commit-hash>

# 查看某次提交的具体改动
git show <commit-hash> --stat
git show <commit-hash>

# 创建新分支基于某次提交
git checkout -b restore-branch <commit-hash>
```

---

## 标签管理（可选）

如需标记重大版本，可执行：

```bash
git tag v0.1 -m "初始功能版本：首页、清单打卡、日历"
git tag v0.2 -m "完整优化版本：未办告警、分页重构、全家桶功能完善"
git push origin --tags
```
