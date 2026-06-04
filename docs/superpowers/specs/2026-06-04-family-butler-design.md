# 家庭管家 — 产品设计文档

## 一、产品定位

**核心定位：** 🏠 家庭事务管家

一款帮助家庭管理日常事务和计划的工具。从个人使用起步，逐步支持全家人协作。以温暖、温馨的风格呈现，像一个真正关心这个家庭的管家。

## 二、需求来源

- 用户希望记录家庭的日常生活：做饭、打扫、换床单、换被罩等日常或定期任务
- 也需要家庭计划管理，如孩子（6岁）9月开学需要提前准备什么
- 希望这个软件能作为一个家庭的管家或一份子，陪伴家庭每个成员一起成长

## 三、第一版范围

| 维度 | 结论 |
|:---|:---|
| **核心定位** | 🏠 家庭事务管家 |
| **第一版模块** | ① 🧹 家务任务管理 + ② 📋 家庭计划与待办 |
| **协作模式** | 先个人用，后续支持多成员 |
| **产品形态** | 先 Web，后 App，最终两端通用 |
| **家务管理风格** | 清单打卡 + 日历排班 两者都要 |
| **计划功能** | 项目式 checklist + 倒计时 + 购物清单 + 任务分配 |

### 方案选择

采用方案B（推荐方案）：
- ✅ 清单打卡 + 日历排班双模式
- ✅ 周期任务自动生成（每周/每两周/每月）
- ✅ 项目式计划 + 子任务 checklist
- ✅ 倒计时提醒
- ✅ 基础购物清单

## 四、V5 定稿设计

### 4.1 配色方案

| 色名 | 色值 | 用途 |
|:---|:---|:---|
| 主色（淡琥珀） | #fbbf24 | 主品牌色、按钮、高亮 |
| 强调（暖橙） | #fb923c | 渐变、CTA 按钮 |
| 辅助（青绿） | #2dd4bf | 第二主题色 |
| 背景（米白） | #f8f4e8 | 页面背景 |
| 卡片 | #ffffff | 卡片/面板底色 |
| 文字（暖棕） | #57534e | 正文/标题色 |

### 4.2 布局结构

```
┌─────────────────────────────────────────────┐
│  ☰  🏠 家庭管家                  👤 我      │  ← 顶栏
├────┬────────────────────────────────────────┤
│    │  🌻 "家是温暖的港湾..."                  │  ← 生活金句
│ 🏠 │  ┌──┬──┬──┬──┬──┐                      │
│ 🧹 │  │📚│🎂│🏖│🎪│🩺│                      │  ← 倒计时5列
│ 📋 │  │87│41│46│12│23│                      │
│ 📅 │  │天│天│天│天│天│                      │
│    │  └──┴──┴──┴──┴──┘                      │
│ ⚙️ │  ┌──────────┬──────────┐                │
│    │  │ ✅今日待办 │ 📋家庭计划 │              │  ← 2列并排
│    │  │           │           │              │
│    │  └──────────┴──────────┘                │
│    │  ┌──────────────────────────┐           │
│    │  │ 📅 家庭日历 [本周|近一月] │           │  ← 周/月切换
│    │  │ 周一 周二 周三 ... 周日   │           │
│    │  │ 🍳  🍳  🍳   🍳  🍳     │           │
│    │  │        🛏️               │           │
│    │  └──────────────────────────┘           │
│    │                           🎤            │  ← 浮动创建按钮
│    │                           ➕             │
│    └─────────────────────────────────────────┘
```

### 4.3 核心页面

| 导航 | 页面 | 内容 |
|:---|:---|:---|
| 🏠 | 首页 | 今日待办总览 + 倒计时 + 家庭日历 + 家庭计划 |
| 🧹 | 家务管理 | 展开子项：📋清单打卡 / 📅排班视图 |
| 📋 | 家庭计划 | 计划列表/卡片 + 计划详情（含关联待办任务） |
| 📅 | 日历 | 全局日历视图，合并家务排班和计划截止日 |
| ⚙️ | 配置 | 展开子项：📖字典管理（后续可扩展其他配置） |

### 4.4 首页区域详解

#### 区域1：生活金句（顶部）
- 暖橘底色（#fff7ed）卡片
- 显示温暖的积极句子
- 内容不足时自动填充，让页面不显得空

#### 区域2：倒计时（5列轮播）
- 5张渐变卡片并排
- 每张颜色不同（琥珀/青绿/淡紫/粉红/蓝色）
- 显示事项名称 + 剩余天数 + 关联待办数
- 底部轮播指示点，每10秒切换高亮
- **仅展示设置了「重要提醒」的待办任务**，无重要提醒的任务不在此显示

#### 区域3：今日待办 + 家庭计划（2列并排）
- **今日待办：** 已完成（绿色背景）和待完成（黄色边框）区分；内容少时底部虚线占位
- **家庭计划：** 带进度条 + 截止日期 + 左侧颜色标识

#### 区域4：家庭日历（本周/近一月）
- 支持本周 ↔ 近一月切换
- 所有日期卡片统一边框
- 任务标签用不同颜色区分类型（做饭/换床单/大扫除等）

### 4.5 浮动创建按钮 (FAB)
- **主按钮：** 琥珀渐变圆按钮（56px），点击**弹出右侧创建抽屉**（样式同编辑抽屉）
- **语音按钮：** 白色圆按钮（44px），上方悬浮，支持语音录入
- 位置：右下角悬浮，始终可见

#### 创建待办抽屉
- 点击 FAB 的 **+** 按钮，从右侧滑入**创建待办抽屉**（宽度 340px，样式与编辑抽屉一致）
- 抽屉内的表单字段与编辑抽屉相同（字段顺序一致），初始值如下：
  - 任务名称 — 空（必填）
  - 任务说明 — 空（选填）
  - 执行人 — 未选择（必填）
  - 重要提醒 — **默认关闭**
  - 分类 — 未选择（必填）
  - 日期规则 — **默认"每天"**（必填，选规则后显示对应配置明细）
  - 约定时间 — **默认 09:00**（必填）
  - 所属计划 — 空（选填，搜索下拉框）
- 底部固定「创建任务」（琥珀色按钮）和「取消」按钮
- 点击创建后，任务加入清单打卡列表

### 4.6 左侧菜单
- 可收起/展开
- 收起态：只显示图标（48px宽）
- 展开态：图标 + 文字标签
- 内容简单时可全卡片视图
- **支持展开子项：** 当菜单项有子视图时（如 🧹 家务管理），点击可展开显示「📋 清单打卡」「📅 排班视图」等子项
- **配置菜单：** ⚙️ 配置支持展开子项，当前有「📖 字典管理」，后续可扩展
- 所有页面切换均通过**左侧菜单**完成，页面内**不再使用顶部标签栏**作为视图切换

### 4.7 首页 HTML 原型（V5 定稿）

以下是首页的完整 HTML 原型代码。后续 Agent 可参考此代码准确把握布局、配色、尺寸和交互元素。

```html
<div style="display:flex;min-height:480px">
  <!-- Sidebar -->
  <div style="width:48px;background:white;border-right:1px solid #e5e7eb;padding:8px 0;flex-shrink:0;display:flex;flex-direction:column;align-items:center;gap:4px">
    <div style="width:36px;height:36px;background:#fef3c7;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px">🏠</div>
    <div style="width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#d4d4d4">🧹</div>
    <div style="width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#d4d4d4">📋</div>
    <div style="width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#d4d4d4">📅</div>
    <div style="margin-top:auto;width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#d4d4d4">⚙️</div>
  </div>

  <!-- Content -->
  <div style="flex:1;padding:16px;background:#f8f4e8">

    <!-- Row 0: Life quote -->
    <div style="margin-bottom:14px;padding:10px 14px;background:#fff7ed;border-radius:10px;border:1px solid #fed7aa">
      <div style="display:flex;align-items:center;gap:10px">
        <span style="font-size:20px">🌻</span>
        <div>
          <div style="font-size:12px;color:#9a3412;font-style:italic">"家是温暖的港湾，日子是细水长流的诗。"</div>
          <div style="font-size:10px;color:#c2410c;margin-top:1px">☀️ 今天也是充满阳光的一天</div>
        </div>
      </div>
    </div>

    <!-- Row 1: Countdown - 5 cards -->
    <div style="display:flex;gap:8px;margin-bottom:14px">
      <div style="flex:1;background:linear-gradient(135deg,#fbbf24,#fb923c);border-radius:10px;padding:12px 10px;color:white;min-width:0">
        <div style="font-size:10px;opacity:0.85">⏰ 倒计时</div>
        <div style="font-size:13px;font-weight:700;margin-top:4px">📚 开学</div>
        <div style="display:flex;align-items:baseline;gap:2px;margin-top:6px">
          <span style="font-size:26px;font-weight:700;line-height:1">87</span>
          <span style="font-size:10px;opacity:0.8">天</span>
        </div>
        <div style="font-size:10px;opacity:0.7;margin-top:3px">5项待办</div>
      </div>
      <div style="flex:1;background:linear-gradient(135deg,#2dd4bf,#14b8a6);border-radius:10px;padding:12px 10px;color:white;min-width:0">
        <div style="font-size:10px;opacity:0.85">⏰ 倒计时</div>
        <div style="font-size:13px;font-weight:700;margin-top:4px">🎂 奶奶生日</div>
        <div style="display:flex;align-items:baseline;gap:2px;margin-top:6px">
          <span style="font-size:26px;font-weight:700;line-height:1">41</span>
          <span style="font-size:10px;opacity:0.8">天</span>
        </div>
        <div style="font-size:10px;opacity:0.7;margin-top:3px">准备礼物</div>
      </div>
      <div style="flex:1;background:linear-gradient(135deg,#a78bfa,#8b5cf6);border-radius:10px;padding:12px 10px;color:white;min-width:0">
        <div style="font-size:10px;opacity:0.85">⏰ 倒计时</div>
        <div style="font-size:13px;font-weight:700;margin-top:4px">🏖️ 出游</div>
        <div style="display:flex;align-items:baseline;gap:2px;margin-top:6px">
          <span style="font-size:26px;font-weight:700;line-height:1">46</span>
          <span style="font-size:10px;opacity:0.8">天</span>
        </div>
        <div style="font-size:10px;opacity:0.7;margin-top:3px">行李清单</div>
      </div>
      <div style="flex:1;background:linear-gradient(135deg,#f472b6,#ec4899);border-radius:10px;padding:12px 10px;color:white;min-width:0">
        <div style="font-size:10px;opacity:0.85">⏰ 倒计时</div>
        <div style="font-size:13px;font-weight:700;margin-top:4px">🎪 动物园</div>
        <div style="display:flex;align-items:baseline;gap:2px;margin-top:6px">
          <span style="font-size:26px;font-weight:700;line-height:1">12</span>
          <span style="font-size:10px;opacity:0.8">天</span>
        </div>
        <div style="font-size:10px;opacity:0.7;margin-top:3px">购票</div>
      </div>
      <div style="flex:1;background:linear-gradient(135deg,#60a5fa,#3b82f6);border-radius:10px;padding:12px 10px;color:white;min-width:0">
        <div style="font-size:10px;opacity:0.85">⏰ 倒计时</div>
        <div style="font-size:13px;font-weight:700;margin-top:4px">🩺 体检</div>
        <div style="display:flex;align-items:baseline;gap:2px;margin-top:6px">
          <span style="font-size:26px;font-weight:700;line-height:1">23</span>
          <span style="font-size:10px;opacity:0.8">天</span>
        </div>
        <div style="font-size:10px;opacity:0.7;margin-top:3px">预约</div>
      </div>
    </div>
    <div style="display:flex;justify-content:center;gap:6px;margin-top:-8px;margin-bottom:14px">
      <div style="width:16px;height:3px;background:#fbbf24;border-radius:2px"></div>
      <div style="width:6px;height:3px;background:#d4d4d4;border-radius:2px"></div>
      <div style="width:6px;height:3px;background:#d4d4d4;border-radius:2px"></div>
      <div style="width:6px;height:3px;background:#d4d4d4;border-radius:2px"></div>
      <div style="width:6px;height:3px;background:#d4d4d4;border-radius:2px"></div>
      <span style="font-size:9px;color:#a8a29e;margin-left:4px">每 10 秒轮播 · 共5项</span>
    </div>

    <!-- Row 2: Tasks & Plans -->
    <div style="display:flex;gap:12px;margin-bottom:14px">
      <div style="flex:1;background:white;border-radius:10px;padding:12px;border:1px solid #e5e7eb">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span style="font-weight:600;font-size:14px;color:#57534e">✅ 今日待办</span>
          <span style="font-size:11px;color:#f59e0b;font-weight:500">3项</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px">
          <div style="display:flex;align-items:center;gap:6px;padding:6px 8px;background:#f0fdf4;border-radius:5px">
            <div style="width:14px;height:14px;background:#10b981;border-radius:3px;display:flex;align-items:center;justify-content:center;color:white;font-size:8px">✓</div>
            <span style="flex:1;color:#065f46;font-size:13px">洗衣服</span>
            <span style="color:#a8a29e;font-size:11px">10:00</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:5px;border:1px solid #fde68a">
            <div style="width:14px;height:14px;border:2px solid #f59e0b;border-radius:3px"></div>
            <span style="flex:1;color:#57534e;font-size:13px">拖地</span>
            <span style="color:#f97316;font-size:11px">下午</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:5px;border:1px solid #e5e7eb">
            <div style="width:14px;height:14px;border:2px solid #d4d4d4;border-radius:3px"></div>
            <span style="flex:1;color:#57534e;font-size:13px">买菜</span>
            <span style="color:#a8a29e;font-size:11px">下午</span>
          </div>
        </div>
      </div>
      <div style="flex:1;background:white;border-radius:10px;padding:12px;border:1px solid #e5e7eb">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span style="font-weight:600;font-size:14px;color:#57534e">📋 家庭计划</span>
          <span style="font-size:11px;color:#f59e0b;font-weight:500">2个</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          <div style="padding:7px 10px;background:#fffbeb;border-radius:6px;border-left:3px solid #fbbf24">
            <div style="font-size:13px;font-weight:500;color:#57534e">📚 开学准备</div>
            <div style="font-size:11px;color:#a8a29e">进度 3/8 · 截止 8/31</div>
            <div style="height:4px;background:#f5f5f4;border-radius:2px;margin-top:5px;overflow:hidden">
              <div style="width:37%;height:100%;background:#fbbf24;border-radius:2px"></div>
            </div>
          </div>
          <div style="padding:7px 10px;background:#f0fdfa;border-radius:6px;border-left:3px solid #2dd4bf">
            <div style="font-size:13px;font-weight:500;color:#57534e">🏖️ 暑假出游</div>
            <div style="font-size:11px;color:#a8a29e">进度 1/5 · 待定</div>
            <div style="height:4px;background:#f5f5f4;border-radius:2px;margin-top:5px;overflow:hidden">
              <div style="width:20%;height:100%;background:#2dd4bf;border-radius:2px"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Row 3: 家庭日历 -->
    <div style="background:white;border-radius:10px;padding:14px;border:1px solid #e5e7eb">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <span style="font-weight:600;font-size:15px;color:#57534e">📅 家庭日历</span>
        <div style="display:flex;background:#f5f5f4;border-radius:6px;padding:3px;gap:3px">
          <div style="padding:4px 12px;background:white;border-radius:4px;font-size:12px;font-weight:500;color:#57534e;box-shadow:0 1px 2px rgba(0,0,0,0.04)">本周</div>
          <div style="padding:4px 12px;border-radius:4px;font-size:12px;color:#a8a29e;cursor:pointer">近一月</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">
        <div style="text-align:center;padding:8px 4px;background:#fffbeb;border-radius:8px;border:1px solid #fde68a">
          <div style="color:#92400e;font-size:12px;font-weight:600">周一</div>
          <div style="color:#a8a29e;font-size:11px;margin-top:1px">1日</div>
          <div style="border:1px solid #fef3c7;border-radius:4px;padding:3px 4px;margin-top:4px;font-size:11px;color:#92400e;background:white">🍳 做饭</div>
        </div>
        <div style="text-align:center;padding:8px 4px;border-radius:8px;border:1px solid #e5e7eb">
          <div style="color:#57534e;font-size:12px;font-weight:600">周二</div>
          <div style="color:#a8a29e;font-size:11px;margin-top:1px">2日</div>
          <div style="border:1px solid #fef3c7;border-radius:4px;padding:3px 4px;margin-top:4px;font-size:11px;color:#92400e;background:white">🍳 做饭</div>
        </div>
        <div style="text-align:center;padding:8px 4px;border-radius:8px;border:1px solid #a7f3d0">
          <div style="color:#57534e;font-size:12px;font-weight:600">周三</div>
          <div style="color:#a8a29e;font-size:11px;margin-top:1px">3日</div>
          <div style="border:1px solid #fef3c7;border-radius:4px;padding:3px 4px;margin-top:4px;font-size:11px;color:#92400e;background:white">🍳 做饭</div>
          <div style="border:1px solid #fce7f3;border-radius:4px;padding:3px 4px;margin-top:3px;font-size:11px;color:#be185d;background:white">🛏️ 换床单</div>
        </div>
        <div style="text-align:center;padding:8px 4px;border-radius:8px;border:1px solid #e5e7eb">
          <div style="color:#57534e;font-size:12px;font-weight:600">周四</div>
          <div style="color:#a8a29e;font-size:11px;margin-top:1px">4日</div>
          <div style="border:1px solid #fef3c7;border-radius:4px;padding:3px 4px;margin-top:4px;font-size:11px;color:#92400e;background:white">🍳 做饭</div>
        </div>
        <div style="text-align:center;padding:8px 4px;border-radius:8px;border:1px solid #e5e7eb">
          <div style="color:#57534e;font-size:12px;font-weight:600">周五</div>
          <div style="color:#a8a29e;font-size:11px;margin-top:1px">5日</div>
          <div style="border:1px solid #fef3c7;border-radius:4px;padding:3px 4px;margin-top:4px;font-size:11px;color:#92400e;background:white">🍳 做饭</div>
        </div>
        <div style="text-align:center;padding:8px 4px;border-radius:8px;border:1px solid #e5e7eb">
          <div style="color:#57534e;font-size:12px;font-weight:600">周六</div>
          <div style="color:#a8a29e;font-size:11px;margin-top:1px">6日</div>
          <div style="border:1px solid #fef3c7;border-radius:4px;padding:3px 4px;margin-top:4px;font-size:11px;color:#92400e;background:white">🍳 做饭</div>
          <div style="border:1px solid #dcfce7;border-radius:4px;padding:3px 4px;margin-top:3px;font-size:11px;color:#166534;background:white">🧼 大扫除</div>
        </div>
        <div style="text-align:center;padding:8px 4px;border-radius:8px;border:1px solid #e5e7eb">
          <div style="color:#57534e;font-size:12px;font-weight:600">周日</div>
          <div style="color:#a8a29e;font-size:11px;margin-top:1px">7日</div>
          <div style="border:1px solid #fef3c7;border-radius:4px;padding:3px 4px;margin-top:4px;font-size:11px;color:#92400e;background:white">🍳 做饭</div>
        </div>
      </div>
    </div>

  </div>
</div>

<!-- FAB: Floating Create Button -->
<div style="position:absolute;bottom:24px;right:24px;display:flex;flex-direction:column;align-items:center;gap:8px">
  <div style="width:44px;height:44px;background:white;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1px solid #e5e7eb;box-shadow:0 2px 8px rgba(0,0,0,0.08);cursor:pointer;font-size:18px">🎤</div>
  <div style="width:56px;height:56px;background:linear-gradient(135deg,#fbbf24,#fb923c);border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(251,191,36,0.4);cursor:pointer;font-size:28px;color:white;font-weight:300">+</div>
  <div style="font-size:10px;color:#a8a29e;text-align:center">创建</div>
</div>
```

> **HTML 原型说明：** 以上代码展示首页内容区域（不含顶栏和页面 wrapper）。配色、间距、圆角、渐变、字体大小等均按 V5 定稿设计。浮动创建按钮（FAB）置于右下角。后续实现 Agent 应以这段 HTML 为参考，确保视觉还原度。

### 4.8 🧹 家务管理页设计

#### 导航方式
- 通过左侧菜单展开 🧹 家务管理 → 选择「📋 清单打卡」或「📅 排班视图」
- 页面内**不再使用顶部标签栏**切换视图

#### 打卡任务数据模型

每个打卡任务包含以下字段：

| 字段 | 类型 | 必填 | 默认值 | 说明 | 示例 |
|:---|:---|:---:|:---|:---|:---|
| 任务名称 | string | ✅ | - | 打卡任务的标题 | "拖地" |
| 任务说明 | string | 选填 | - | 任务的详细描述或备注 | "先扫后拖，用地板清洁液" |
| 任务执行人 | string | ✅ | - | 负责该任务的家庭成员（存储字典ID） | "person_mom" |
| 重要提醒 | boolean | 选填 | false | 是否在首页倒计时展示 | true / false |
| 所属计划 | string | 选填 | - | 关联的家庭计划ID | "plan_uuid" |
| 任务日期规则 | enum | ✅ | daily | 任务的执行周期类型 | 见下方日期规则表 |
| 日期配置 | json | ✅ | - | 周期参数（如间隔天数） | `{"interval":1}` |
| 起始日期 | date | ✅ | 创建当天 | 任务生效起始日期 | 2026-06-04 |
| 约定时间 | time | ✅ | 09:00 | 约定的执行时间点 | "17:00" |
| 是否启用 | boolean | 选填 | true | 暂停周期任务用 | true / false |
| 任务分类 | string | ✅ | - | 所属分类（存储字典ID） | "cat_kitchen" |

**任务日期规则（task_schedule_type）：**

| 类型 | 说明 | 示例 |
|:---|:---|:---|
| once | 一次性任务，指定具体日期 | 2026-06-10 大扫除 |
| daily | 每天执行 | 每天做饭 |
| weekly_n | N周一次 | 每2周换床单 |
| weekly_days | 每周指定几天 | 每周一、三、五洗衣服 |
| monthly | 每月一次 | 每月1号交水电费 |

#### 数据库设计规范（全局要求）

本项目所有数据库表必须遵守以下规范：

1. **公共字段**：每张表都必须包含以下 6 个公共字段：

   | 字段 | 类型 | 说明 |
   |:---|:---|:---|
   | created_by_id | UUID | 创建人ID |
   | created_by_name | string | 创建人姓名 |
   | created_at | datetime | 创建时间（自动填充） |
   | updated_by_id | UUID | 最后更新人ID |
   | updated_by_name | string | 最后更新人姓名 |
   | updated_at | datetime | 最后更新时间（自动填充） |

2. **数据关联**：所有表之间的关联必须使用 **表 ID（UUID）** 进行外键关联，不得使用业务字段（如名称、编码等）关联。这样做可以避免业务数据修改后导致关联关系混乱。

3. **主键**：所有表的主键统一使用 `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`。

> 以下两个表的字段定义中，上述公共字段已省略，实现时自动追加。

#### 数据库表设计

采用**主表 + 明细表**模式（Master-Detail），支持周期任务的创建、编辑、删除和日历展示。

##### 表1：待办任务表（task_template）

存储任务的"定义"信息，用户创建/编辑/删除都在此表操作。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|:---|:---|:---:|:---|:---|
| id | UUID | ✅ | 自动生成 | 主键 |
| name | string | ✅ | - | 任务名称 |
| description | text | 选填 | - | 任务说明 |
| assignee | string | ✅ | - | 执行人（存储字典ID，如 `person_mom`，后续可用用户账号替代） |
| category | string | ✅ | - | 分类（**存储字典ID，如 `cat_kitchen`**，通过字典表映射名称） |
| is_important | boolean | 选填 | false | 重要提醒，开启后在首页倒计时展示 |
| plan_id | UUID | 选填 | null | 所属计划ID（关联家庭计划表） |
| schedule_type | enum | ✅ | daily | 日期规则类型：once/daily/weekly_n/weekly_days/monthly |
| schedule_config | json | ✅ | - | 规则配置明细，见下方说明 |
| start_date | date | ✅ | 创建当天 | 生效起始日期 |
| end_date | date | 选填 | null | 失效日期（可选） |
| preferred_time | time | ✅ | 09:00 | 约定时间 |
| is_active | boolean | 选填 | true | 是否启用，暂停周期任务时设为false |
| _公共字段_ | — | — | — | 见「数据库设计规范」，含创建/更新人信息及时间 |

**schedule_config JSON 格式：**

| schedule_type | config 示例 | 说明 |
|:---|:---|:---|
| once | `{}` | 一次性任务，日期由 start_date 决定 |
| daily | `{"interval": 1}` | 每 N 天 |
| weekly_n | `{"interval": 2}` | 每 N 周一次 |
| weekly_days | `{"days": [1,3,5]}` | 每周指定几天（1=周一 ... 7=周日） |
| monthly | `{"day_of_month": 1}` | 每月几号 |

##### 表2：每日待办明细表（task_daily_instance）

存储"某一天的具体任务实例"，日历视图和清单打卡视图都查此表。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|:---|:---|:---:|:---|:---|
| id | UUID | ✅ | 自动生成 | 主键 |
| template_id | UUID | ✅ | - | **关联 task_template.id**（外键） |
| instance_date | date | ✅ | - | 具体日期，如 2026-06-08 |
| is_completed | boolean | 选填 | false | 当天是否已完成 |
| completed_at | datetime | 选填 | null | 完成时间 |
| skipped | boolean | 选填 | false | 是否跳过此实例 |
| _公共字段_ | — | — | — | 见「数据库设计规范」，含创建/更新人信息及时间 |

##### 数据流程

**1. 创建周期任务：**
```
用户创建："每周一拖地"
         ↓
task_template 写入记录（schedule_type=weekly_days, config={"days":[1]}, start_date=2026-06-04）
         ↓
系统按规则计算未来日期，批量生成 task_daily_instance：
  - template_id=X, instance_date=2026-06-08（下周一）
  - template_id=X, instance_date=2026-06-15
  - template_id=X, instance_date=2026-06-22
  ...
```

**2. 编辑模板 → 更新未来实例：**
```
用户修改：改为"每2天"
         ↓
task_template 更新 schedule_config={"interval":2}
         ↓
系统处理：
  1. 删除原模板生成的**所有未来实例**（instance_date > 今天）
  2. 保留历史实例（instance_date ≤ 今天）不变
  3. 按新规则重新生成未来实例
```

**3. 删除模板 → 级联删除实例：**
```
用户删除：拖地
         ↓
task_template 删除（逻辑删除或物理删除）
         ↓
选项A（推荐）：删除所有未来实例，保留历史已完成实例
选项B：删除全部关联实例
```

**4. 日历视图查询：**
```sql
SELECT i.*, t.name, t.description, t.assignee, t.category
FROM task_daily_instance i
JOIN task_template t ON i.template_id = t.id
WHERE i.instance_date BETWEEN '2026-06-01' AND '2026-06-30'
ORDER BY i.instance_date
```

**5. 清单打卡视图查询：**
```sql
SELECT i.*, t.name, t.description, t.assignee, t.category, t.preferred_time
FROM task_daily_instance i
JOIN task_template t ON i.template_id = t.id
WHERE i.instance_date >= '2026-06-04'
ORDER BY i.instance_date
LIMIT 10  -- 每页10天
```

##### 任务状态说明

- **完成状态（is_completed）** 放在**明细表**而非模板表
- 原因是"完成"是按天算的——今天做了不代表明天不用做
- 模板表用 **is_active**（是否启用）来控制周期任务的暂停/恢复，而非任务的完成状态

**展示方式：**
- 页面纵向分页展示，**从当前日期开始逐天往后显示**
- **每页默认显示 10 天**，底部有分页插件（页码+上一页/下一页）
- 顶部提供**日期选择器**（快捷日历控件），点击后跳转到对应日期的打卡内容

**单日打卡卡片结构：**
```
┌───────────────────────────────────────────┐
│  2026年6月4日 周四          完成 1/3       │ ← 日期标题 + 进度
│  ┌─────────────────────────────────┐ ✎ ─┐ │
│  │ ✓ 拖地                          │   │ │ ← ✎编辑按钮
│  │   先扫后拖，用地板清洁液          │   │ │
│  │   🧹 妈妈 · 下午 · 每2天        │   │ │
│  └─────────────────────────────────┘ ──┘ │
│  ┌─────────────────────────────────┐ ✎ ─┐ │
│  │ ☐ 做晚饭                        │   │ │
│  │   三菜一汤，注意少油              │   │ │
│  │   🍳 妈妈 · 17:00 · 每天        │   │ │
│  └─────────────────────────────────┘ ──┘ │
│                                           │
│   ← 上一页    第1/3页    下一页 →         │ ← 分页插件
└───────────────────────────────────────────┘
```

**编辑功能（右侧抽屉）：**
- 每个任务卡片右上角有 **✎ 编辑按钮**（点击时琥珀色高亮）
- **未完成任务的卡片右下角显示 🗑 删除按钮**（灰色），点击弹出二次确认弹窗
- **已完成任务的卡片不显示 🗑 删除按钮**，已完成任务不可删除
- 点击 ✎ 后从右侧滑入 **抽屉面板**（宽度 340px），同时主页面半透明遮罩
- 抽屉内容可纵向滚动，字段从上到下排列：

  | 字段 | 控件 | 说明 | 必填 |
  |:---|:---|:---|:---:|
  | 任务名称 | 文本输入框 | 单行 | ✅ |
  | 任务说明 | 多行文本区域 | 支持换行，右下角提示"支持多行输入" | — |
  | 执行人 | 标签组 | 妈妈/爸爸/女儿 + 添加按钮，点击选中（琥珀色高亮） | ✅ |
  | 重要提醒 | 开关 | 默认关闭，开启后在首页倒计时展示 | — |
  | 分类 | 标签组 | 厨房/清洁/卧室/洗衣/花园/宠物/其他，可随需求增多 | ✅ |
  | 日期规则 | 标签组 + 动态配置 | 默认"每天"，选中不同规则下方显示对应配置明细 | ✅ |
  | 起始日期 | 日期选择器 | 默认创建当天 | ✅ |
  | 约定时间 | 时间输入 | 默认 09:00 | ✅ |
  | 是否启用 | 开关 | 默认开启，关闭可暂停周期任务 | — |
  | 所属计划 | 带搜索的下拉框 | 选填，输入关键词实时搜索过滤，选择后显示计划名称 | — |

- 底部固定「保存修改」和「取消」按钮
- 点击 ✕ 或「取消」关闭抽屉

**日期规则联动配置明细：**

| 选中规则 | 下方显示配置 |
|:---|:---|
| 每天 | 间隔天数输入（如：每 1 天） |
| 每N天 | 间隔天数输入（如：每 2 天） |
| 每周几天 | 星期勾选（一/二/三/四/五/六/日，琥珀色为选中） |
| 一次性 | 日期选择器（如：2026-06-10） |
| 每月 | 日期数字输入（如：每月 1 号） |

**日期选择器：**
- 小型日历浮层，点击日期快速跳转
- 有任务的日期显示小圆点标记
- 支持"回到今天"快捷按钮

> **参考原型：** 家务管理页完整 HTML 原型详见下文「附录：确认的参考页面代码」

#### 排班日历视图（定稿）

**展示方式：**
- 完整月视图，可切换上下月（‹ 2026年6月 ›）
- 卡片高度 min-height: 90px（V2 从60px加大）
- **有任务卡片：** 右上角显示任务数量（"1项""2项"），日期加粗，内部显示缩略任务名称标签（**顶部对齐**），标签颜色按任务类型区分（🍳黄色/🧹粉色/🛏️绿色/🧺蓝色等）
- **无任务卡片（缺省态）：** 居中显示小图标 + 温暖文字（如 ☀️清闲日 / 🌿休息日 / 🌸轻松日 / ☕悠闲日 / 🎵自由日 / 🌻好日子 / 🏡家庭日），半透明展示
- 当天高亮边框（琥珀色 #fbbf24）
- 周末浅绿色背景区分
- 底部有图例说明

**执行人筛选：**
- 顶栏有"全部 / 👩妈妈 / 👨爸爸 / 👧女儿" 快速筛选按钮
- 选中后只显示对应执行人的任务
- 琥珀色高亮为选中态

**交互：点击日期 → 跳转清单打卡**
- 点击月视图中的某一天，自动切换到"清单打卡"视图
- 并跳转到对应日期（如点击6月10日，清单打卡定位到6月10日的数据页）

**数据模型（与清单打卡共用）：**
- 排班视图的数据源与清单打卡完全一致
- 根据任务的日期规则（daily/weekly_n/weekly_days/once/monthly）自动计算出每月的排期

> **参考原型：** 排班日历视图完整 HTML 原型详见下文「附录：确认的参考页面代码」

### 4.9 📋 家庭计划页设计

#### 导航方式
- 点击左侧菜单「📋 家庭计划」进入计划列表页

#### 计划数据模型

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|:---|:---|:---:|:---|:---|
| 计划名称 | string | ✅ | - | 计划的标题 |
| 计划说明 | string | 选填 | - | 多行文本，计划详细描述 |
| 截止日期 | date/null | 选填 | - | 可设为「待定」或选择具体日期 |
| 状态 | enum | - | 进行中 | 进行中/待定/已完成/已过期 |
| _公共字段_ | — | — | — | 见「数据库设计规范」，含创建/更新人信息及时间 |

#### 计划列表页
- 顶部：标题「📋 家庭计划」+ 计划总数 + 「➕ 新建计划」按钮
- 列表展示为**卡片形式**，每张卡片包含：
  - 计划名称（加粗）+ 状态标签（进行中/待定/即将到期）
  - 计划说明（灰色小字，1-2行）
  - 截止日期 + 剩余天数/待定标识
  - 待办任务进度（如"3/8"）
  - 进度条（百分比）
  - 右侧三个操作按钮：👁查看详情 / ✎编辑 / 🗑删除
- 点击「➕ 新建计划」或 ✎，滑入右侧抽屉编辑

#### 计划详情页
- 页面顶部面包屑导航：家庭计划 › 计划名称
- 计划信息头：名称+说明+截止日期+倒计时+进度条
- 下方**关联待办任务列表**：
  - 显示该计划下所有待办任务（通过编辑任务时的"所属计划"关联）
  - 每条待办展示：勾选框、任务名称、任务说明、执行人、约定时间、完成状态
  - 已完成任务绿色背景+删除线
  - 可在此页面直接勾选完成/取消完成

#### 新建/编辑计划抽屉
- 点击「新建计划」或 ✎ 按钮，右侧滑入抽屉（宽度 340px）
- 字段：
  - 计划名称（文本输入，必填）
  - 计划说明（多行文本区域，选填）
  - 截止日期（标签组：「待定」/「选择日期」；选日期时弹出日期选择器）
- 底部「创建计划」/「保存修改」琥珀色按钮 + 「取消」按钮

#### 删除计划
- 点击 🗑 按钮，弹出确认弹窗，弹窗内容根据当前计划是否有关联待办任务而不同：

  **情况一：无关联待办任务**
  - 弹窗提示："确定删除计划「计划名称」吗？"
  - 按钮：「确认删除」（红色） / 「取消」

  **情况二：有关联待办任务**
  - 弹窗提示：「计划「计划名称」下有 X 项待办任务，请选择处理方式：」
  - 两个选项按钮：
    - **「删除计划及全部待办」**（红色） — 删除计划同时删除其下所有关联的待办任务
    - **「仅删除计划，保留待办」**（灰色） — 仅删除计划，关联待办的"所属计划"字段清空
    - **「取消」** — 不执行任何操作

#### 待办任务删除规则
- **未完成的待办任务**：可删除，需二次确认弹窗："确定删除任务「任务名称」吗？"（红色确认按钮）
- **已完成的待办任务**：**不可删除**，🗑 按钮置灰或隐藏，鼠标悬浮提示"已完成任务不可删除"

### 4.10 ⚙️ 配置管理·字典管理页设计

#### 导航方式
- 左侧菜单新增「⚙️ 配置」菜单，可展开子项
- 当前子项：📖字典管理
- 后续可根据需求增加其他配置子项

#### 字典数据表（sys_dict）

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|:---|:---|:---:|:---|:---|
| id | UUID | ✅ | 自动生成 | 主键 |
| dict_type | string | ✅ | - | 字典类型编码，如 `task_category`, `assignee` |
| dict_id | string | ✅ | - | 字典项ID，如 `cat_kitchen`，**创建后不可修改** |
| dict_name | string | ✅ | - | 字典项名称，如"🍳 厨房"，**可随时修改** |
| sort_order | int | 选填 | 0 | 排序号 |
| is_enabled | boolean | 选填 | true | 是否启用，停用的项在业务选择中不显示 |
| _公共字段_ | — | — | — | 见「数据库设计规范」，含创建/更新人信息及时间 |

> **关联说明**：业务表（如 task_template 的 category 字段）存储的是 `dict_id`，而非 `dict_name`。这样可以保证字典名称修改后，所有引用处自动同步更新。

#### 页面设计

**字典列表页：**
- 顶部：标题「📖 字典管理」+ 字典类型切换标签（任务分类/执行人/➕新增字典类型）+ 「➕ 新增字典项」按钮
- 表格列表展示：字典ID（灰色等宽字体）| 字典名称 | 排序 | 状态（启用/停用）| 操作（✎编辑/🗑删除）
- 停用的字典项半透明显示
- 已关联业务数据的字典项删除时弹出提示
- 底部提示：💡 ID不可修改，名称可修改，业务页面自动同步

**新增/编辑字典项抽屉：**
- 字典ID：创建时输入，编辑时只读灰色显示（⚠️ 创建后不可修改）
- 字典名称：必填，可随时修改
- 排序：数字输入
- 状态：启用/停用切换
- 字典类型：创建时选择，编辑时固定显示（不可修改）
- 底部「保存」+「取消」按钮

#### 后续扩展
- 执行人目前先用字典维护，后续可改成从用户账号选择
- 配置菜单后续可扩展其他管理功能

## 五、后续阶段规划

### 阶段2 功能扩展
- 家庭日历增加更丰富的月视图
- 任务分配支持（标注责任人）
- 家庭账本模块
- 成长记录模块

### 阶段3 多成员协作
- 家庭成员账号体系
- 任务认领和分配
- 团队日历共享

### 阶段4 App 化
- 移动端 App 开发
- 两端数据同步
- 推送通知

## 附录：确认的参考页面代码

### A. 首页原型（V5 定稿）

```html
<!-- ===== 首页内容区 ===== -->
<!-- 左侧菜单（收起态 - 仅图标） -->
<div style="width:48px;background:white;border-right:1px solid #e5e7eb;padding:8px 0;flex-shrink:0;display:flex;flex-direction:column;align-items:center;gap:4px">
  <div style="width:36px;height:36px;background:#fef3c7;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px">🏠</div>
  <div style="width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#d4d4d4">🧹</div>
  <div style="width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#d4d4d4">📋</div>
  <div style="width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#d4d4d4">📅</div>
  <div style="margin-top:auto;width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#d4d4d4">⚙️</div>
</div>

<!-- 内容区 -->
<div style="flex:1;padding:16px;background:#f8f4e8">
  <!-- 生活金句 -->
  <div style="margin-bottom:14px;padding:10px 14px;background:#fff7ed;border-radius:10px;border:1px solid #fed7aa">
    <div style="display:flex;align-items:center;gap:10px">
      <span style="font-size:20px">🌻</span>
      <div>
        <div style="font-size:12px;color:#9a3412;font-style:italic">"家是温暖的港湾，日子是细水长流的诗。"</div>
        <div style="font-size:10px;color:#c2410c;margin-top:1px">☀️ 今天也是充满阳光的一天</div>
      </div>
    </div>
  </div>
  <!-- 倒计时5列 -->
  <div style="display:flex;gap:8px;margin-bottom:14px">
    <div style="flex:1;background:linear-gradient(135deg,#fbbf24,#fb923c);border-radius:10px;padding:12px 10px;color:white;min-width:0">
      <div style="font-size:10px;opacity:0.85">⏰ 倒计时</div>
      <div style="font-size:13px;font-weight:700;margin-top:4px">📚 开学</div>
      <div style="display:flex;align-items:baseline;gap:2px;margin-top:6px">
        <span style="font-size:26px;font-weight:700;line-height:1">87</span>
        <span style="font-size:10px;opacity:0.8">天</span>
      </div>
      <div style="font-size:10px;opacity:0.7;margin-top:3px">5项待办</div>
    </div>
    <div style="flex:1;background:linear-gradient(135deg,#2dd4bf,#14b8a6);border-radius:10px;padding:12px 10px;color:white;min-width:0">
      <div style="font-size:10px;opacity:0.85">⏰ 倒计时</div>
      <div style="font-size:13px;font-weight:700;margin-top:4px">🎂 奶奶生日</div>
      <div style="display:flex;align-items:baseline;gap:2px;margin-top:6px">
        <span style="font-size:26px;font-weight:700;line-height:1">41</span>
        <span style="font-size:10px;opacity:0.8">天</span>
      </div>
      <div style="font-size:10px;opacity:0.7;margin-top:3px">准备礼物</div>
    </div>
    <!-- ... 其余3张卡片 略 ... -->
  </div>
  <!-- 今日待办 + 家庭计划 -->
  <div style="display:flex;gap:12px;margin-bottom:14px">
    <div style="flex:1;background:white;border-radius:10px;padding:12px;border:1px solid #e5e7eb">...</div>
    <div style="flex:1;background:white;border-radius:10px;padding:12px;border:1px solid #e5e7eb">...</div>
  </div>
  <!-- 家庭日历 -->
  <div style="background:white;border-radius:10px;padding:14px;border:1px solid #e5e7eb">...</div>
</div>
<!-- FAB -->
<div style="position:absolute;bottom:24px;right:24px;display:flex;flex-direction:column;align-items:center;gap:8px">
  <div style="width:44px;height:44px;background:white;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1px solid #e5e7eb;box-shadow:0 2px 8px rgba(0,0,0,0.08);cursor:pointer;font-size:18px">🎤</div>
  <div style="width:56px;height:56px;background:linear-gradient(135deg,#fbbf24,#fb923c);border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(251,191,36,0.4);cursor:pointer;font-size:28px;color:white;font-weight:300">+</div>
  <div style="font-size:10px;color:#a8a29e;text-align:center">创建</div>
</div>
```

### B. 🧹 家务管理·清单打卡页（含右侧抽屉编辑）

```html
<!-- ===== 完整页面布局 ===== -->
<div style="display:flex;min-height:520px;background:#f8f4e8;position:relative">

  <!-- 左侧菜单（展开态） -->
  <div style="width:160px;background:white;border-right:1px solid #e5e7eb;padding:8px;flex-shrink:0">
    <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px;margin-bottom:2px">🏠 首页</div>
    <div style="background:#fef3c7;border-radius:8px;padding:8px 10px;margin-bottom:2px;font-weight:500;font-size:13px;color:#92400e">🧹 家务管理 ▾</div>
    <div style="padding-left:16px;display:flex;flex-direction:column;gap:2px;margin-bottom:4px">
      <div style="padding:6px 10px;background:#fbbf24;border-radius:6px;font-size:12px;font-weight:500;color:white">📋 清单打卡</div>
      <div style="padding:6px 10px;border-radius:6px;font-size:12px;color:#a8a29e">📅 排班视图</div>
    </div>
    <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px;margin-bottom:2px">📋 家庭计划</div>
    <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px;margin-bottom:2px">📅 日历</div>
    <div style="border-top:1px solid #f5f5f4;margin-top:8px;padding-top:8px">
      <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px">⚙️ 设置</div>
    </div>
  </div>

  <!-- 内容区 -->
  <div style="flex:1;display:flex;flex-direction:column;overflow:hidden">
    <!-- 顶部日期选择 -->
    <div style="background:white;border-bottom:1px solid #e5e7eb;padding:10px 14px;display:flex;align-items:center;gap:10px">
      <div style="display:flex;align-items:center;gap:6px;background:#f5f5f4;border-radius:8px;padding:6px 10px;cursor:pointer">
        <span style="font-size:13px;color:#57534e;font-weight:500">📅 2026年6月4日 ▾</span>
      </div>
      <div style="padding:5px 12px;background:#fbbf24;border-radius:6px;font-size:12px;color:white;font-weight:500;cursor:pointer">回到今天</div>
      <div style="margin-left:auto;font-size:12px;color:#a8a29e">6月4日 — 6月13日</div>
    </div>

    <!-- 打卡列表 -->
    <div style="flex:1;overflow-y:auto;padding:12px">
      <!-- 每日区块 -->
      <div style="margin-bottom:14px">
        <div style="font-size:13px;font-weight:600;color:#92400e;margin-bottom:6px;display:flex;align-items:center;gap:8px">
          2026年6月4日 周四
          <span style="font-size:10px;color:#a8a29e;font-weight:400;background:#f5f5f4;border-radius:4px;padding:1px 6px">完成 1/3</span>
        </div>
        <!-- 任务卡片（已完成） -->
        <div style="background:#f0fdf4;border-radius:8px;padding:10px 12px;border:1px solid #bbf7d0;margin-bottom:6px">
          <div style="display:flex;align-items:flex-start;gap:8px">
            <div style="width:20px;height:20px;background:#10b981;border-radius:5px;display:flex;align-items:center;justify-content:center;color:white;font-size:11px;flex-shrink:0">✓</div>
            <div style="flex:1;min-width:0">
              <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div>
                  <div style="font-size:14px;font-weight:500;color:#065f46;text-decoration:line-through">拖地</div>
                  <div style="font-size:11px;color:#a8a29e;margin-top:1px">先扫后拖，用地板清洁液</div>
                  <div style="font-size:11px;color:#a8a29e;margin-top:4px;display:flex;gap:10px">
                    <span>🧹 妈妈</span><span>⏰ 下午</span>
                    <span style="background:#fce7f3;border-radius:4px;padding:1px 6px;color:#be185d">每2天</span>
                    <span style="color:#10b981">✓ 10:30 完成</span>
                  </div>
                </div>
                <div style="width:28px;height:28px;background:#fbbf24;border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:13px;color:white;flex-shrink:0;box-shadow:0 2px 4px rgba(251,191,36,0.3)">✎</div>
              </div>
            </div>
          </div>
        </div>
        <!-- 任务卡片（未完成） -->
        <div style="background:white;border-radius:8px;padding:10px 12px;border:1px solid #e5e7eb;margin-bottom:6px">
          <div style="display:flex;align-items:flex-start;gap:8px">
            <div style="width:20px;height:20px;border:2px solid #d4d4d4;border-radius:5px;flex-shrink:0;cursor:pointer"></div>
            <div style="flex:1;min-width:0">
              <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div>
                  <div style="font-size:14px;font-weight:500;color:#57534e">做晚饭</div>
                  <div style="font-size:11px;color:#a8a29e;margin-top:1px">三菜一汤，注意少油</div>
                  <div style="font-size:11px;color:#a8a29e;margin-top:4px;display:flex;gap:10px">
                    <span>🍳 妈妈</span><span>⏰ 17:00</span>
                    <span style="background:#fef3c7;border-radius:4px;padding:1px 6px;color:#92400e">每天</span>
                  </div>
                </div>
                <div style="width:28px;height:28px;background:#f5f5f4;border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:13px;color:#a8a29e;flex-shrink:0;border:1px solid #e5e7eb">✎</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 分页 -->
    <div style="background:white;border-top:1px solid #e5e7eb;padding:10px 14px;display:flex;align-items:center;justify-content:center;gap:12px">
      <span style="font-size:12px;color:#a8a29e;cursor:pointer">‹ 上一页</span>
      <div style="display:flex;gap:4px">
        <span style="width:26px;height:26px;background:#fbbf24;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:12px;color:white;font-weight:500">1</span>
        <span style="width:26px;height:26px;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:12px;color:#57534e">2</span>
        <span style="width:26px;height:26px;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:12px;color:#57534e">3</span>
      </div>
      <span style="font-size:12px;color:#a8a29e;cursor:pointer">下一页 ›</span>
    </div>
  </div>
</div>

  <!-- 右侧编辑抽屉 -->
<div style="position:absolute;top:0;right:0;width:340px;background:white;box-shadow:-4px 0 20px rgba(0,0,0,0.1);z-index:10;display:flex;flex-direction:column">
  <!-- 抽屉头 -->
  <div style="padding:16px;border-bottom:1px solid #f5f5f4;display:flex;justify-content:space-between;align-items:center">
    <span style="font-size:15px;font-weight:600;color:#57534e">✎ 编辑任务</span>
    <div style="width:28px;height:28px;border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:16px;color:#a8a29e;border:1px solid #e5e7eb">✕</div>
  </div>
  <!-- 抽屉内容 -->
  <div style="flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px">
    <!-- 任务名称 -->
    <div>
      <div style="font-size:11px;color:#a8a29e;font-weight:500;margin-bottom:4px">任务名称 <span style="color:#ef4444">*</span></div>
      <div style="background:#f8f4e8;border:1px solid #e5e7eb;border-radius:8px;padding:8px 12px;font-size:13px;color:#57534e">做晚饭</div>
    </div>
    <!-- 任务说明 -->
    <div>
      <div style="font-size:11px;color:#a8a29e;font-weight:500;margin-bottom:4px">任务说明</div>
      <div style="background:#f8f4e8;border:1px solid #e5e7eb;border-radius:8px;padding:8px 12px;font-size:13px;color:#57534e;min-height:36px">三菜一汤，注意少油</div>
    </div>
    <!-- 执行人 -->
    <div>
      <div style="font-size:11px;color:#a8a29e;font-weight:500;margin-bottom:4px">执行人 <span style="color:#ef4444">*</span></div>
      <div style="display:flex;gap:4px;flex-wrap:wrap">
        <span style="padding:5px 10px;background:#fbbf24;border-radius:6px;font-size:12px;color:white;font-weight:500">👩 妈妈</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">👨 爸爸</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">👧 女儿</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">➕ 添加</span>
      </div>
    </div>
    <!-- 重要提醒 -->
    <div>
      <div style="font-size:11px;color:#a8a29e;font-weight:500;margin-bottom:4px">重要提醒</div>
      <div style="display:flex;align-items:center;gap:8px">
        <div style="width:40px;height:22px;background:#d4d4d4;border-radius:11px;position:relative;cursor:pointer">
          <div style="width:18px;height:18px;background:white;border-radius:50%;position:absolute;top:2px;left:2px;box-shadow:0 1px 3px rgba(0,0,0,0.2)"></div>
        </div>
        <span style="font-size:12px;color:#a8a29e">关闭（默认）</span>
      </div>
    </div>
    <!-- 分类 -->
    <div>
      <div style="font-size:11px;color:#a8a29e;font-weight:500;margin-bottom:4px">分类 <span style="color:#ef4444">*</span></div>
      <div style="display:flex;gap:4px;flex-wrap:wrap">
        <span style="padding:5px 10px;background:#fbbf24;border-radius:6px;font-size:12px;color:white;font-weight:500">🍳 厨房</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">🧹 清洁</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">🛏️ 卧室</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">🧺 洗衣</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">🪴 花园</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">🐾 宠物</span>
      </div>
    </div>
    <!-- 日期规则 -->
    <div>
      <div style="font-size:11px;color:#a8a29e;font-weight:500;margin-bottom:4px">日期规则 <span style="color:#ef4444">*</span></div>
      <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px">
        <span style="padding:5px 10px;background:#fbbf24;border-radius:6px;font-size:12px;color:white;font-weight:500">每天</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">每N天</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">每周几天</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">一次性</span>
        <span style="padding:5px 10px;background:#f5f5f4;border-radius:6px;font-size:12px;color:#a8a29e">每月</span>
      </div>
      <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:8px 10px;font-size:11px;color:#92400e">每天重复｜每 1 天</div>
    </div>
    <!-- 约定时间 -->
     <div style="display:flex;gap:10px">
       <div style="flex:1">
         <div style="font-size:11px;color:#a8a29e;font-weight:500;margin-bottom:4px">约定时间 <span style="color:#ef4444">*</span></div>
         <div style="background:#f8f4e8;border:1px solid #e5e7eb;border-radius:8px;padding:8px 12px;font-size:13px;color:#57534e">17:00</div>
       </div>
       <div style="flex:1">
         <div style="font-size:11px;color:#a8a29e;font-weight:500;margin-bottom:4px">是否启用</div>
         <div style="display:flex;align-items:center;gap:8px">
           <div style="width:40px;height:22px;background:#fbbf24;border-radius:11px;position:relative;cursor:pointer">
             <div style="width:18px;height:18px;background:white;border-radius:50%;position:absolute;top:2px;right:2px;box-shadow:0 1px 3px rgba(0,0,0,0.2)"></div>
           </div>
           <span style="font-size:12px;color:#92400e;font-weight:500">已启用</span>
         </div>
       </div>
     </div>
    <!-- 所属计划（底部） -->
    <div>
      <div style="font-size:11px;color:#a8a29e;font-weight:500;margin-bottom:4px">所属计划</div>
      <div style="background:#f8f4e8;border:1px solid #e5e7eb;border-radius:8px;padding:8px 12px;font-size:13px;color:#a8a29e;display:flex;align-items:center;justify-content:space-between;cursor:pointer">
        <span>🔍 搜索计划...</span>
        <span style="font-size:10px;color:#a8a29e">▾</span>
      </div>
    </div>
  </div>
  <!-- 底部按钮 -->
  <div style="padding:12px 16px;border-top:1px solid #f5f5f4;display:flex;gap:10px">
    <div style="flex:1;padding:9px 0;background:#fbbf24;border-radius:8px;text-align:center;font-size:13px;font-weight:500;color:white;cursor:pointer;box-shadow:0 2px 6px rgba(251,191,36,0.3)">保存修改</div>
    <div style="flex:1;padding:9px 0;border-radius:8px;text-align:center;font-size:13px;color:#a8a29e;cursor:pointer;border:1px solid #e5e7eb">取消</div>
  </div>
</div>
```

### C. 📅 排班日历视图 HTML 原型

```html
<!-- ===== 排班日历视图（V2 定稿） ===== -->
<div style="border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;background:#f8f4e8;display:flex;min-height:480px">

  <!-- 左侧菜单（展开态 - 排班视图选中） -->
  <div style="width:160px;background:white;border-right:1px solid #e5e7eb;padding:8px;flex-shrink:0">
    <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px;margin-bottom:2px">🏠 首页</div>
    <div style="background:#fef3c7;border-radius:8px;padding:8px 10px;margin-bottom:2px;font-weight:500;font-size:13px;color:#92400e">🧹 家务管理 ▾</div>
    <div style="padding-left:16px;display:flex;flex-direction:column;gap:2px;margin-bottom:4px">
      <div style="padding:6px 10px;border-radius:6px;font-size:12px;color:#a8a29e">📋 清单打卡</div>
      <div style="padding:6px 10px;background:#fbbf24;border-radius:6px;font-size:12px;font-weight:500;color:white">📅 排班视图</div>
    </div>
    <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px;margin-bottom:2px">📋 家庭计划</div>
    <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px;margin-bottom:2px">📅 日历</div>
    <div style="border-top:1px solid #f5f5f4;margin-top:8px;padding-top:8px">
      <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px">⚙️ 设置</div>
    </div>
  </div>

  <!-- 内容区 -->
  <div style="flex:1;display:flex;flex-direction:column;overflow:hidden">
    <!-- 顶栏：月份切换 + 执行人筛选 -->
    <div style="background:white;border-bottom:1px solid #e5e7eb;padding:10px 14px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">
      <div style="display:flex;align-items:center;gap:8px">
        <span style="font-size:12px;color:#a8a29e;cursor:pointer">‹</span>
        <span style="font-size:14px;font-weight:600;color:#57534e">2026年6月</span>
        <span style="font-size:12px;color:#a8a29e;cursor:pointer">›</span>
      </div>
      <div style="display:flex;gap:4px;margin-left:12px">
        <span style="font-size:11px;color:#a8a29e;margin-right:4px">执行人：</span>
        <span style="padding:3px 8px;background:#fbbf24;border-radius:4px;font-size:11px;color:white;font-weight:500">全部</span>
        <span style="padding:3px 8px;background:white;border:1px solid #e5e7eb;border-radius:4px;font-size:11px;color:#a8a29e">👩 妈妈</span>
        <span style="padding:3px 8px;background:white;border:1px solid #e5e7eb;border-radius:4px;font-size:11px;color:#a8a29e">👨 爸爸</span>
        <span style="padding:3px 8px;background:white;border:1px solid #e5e7eb;border-radius:4px;font-size:11px;color:#a8a29e">👧 女儿</span>
      </div>
      <div style="margin-left:auto">
        <span style="font-size:11px;color:#a8a29e">🧹 共12项任务</span>
      </div>
    </div>

    <!-- 日历网格 -->
    <div style="flex:1;padding:10px 14px;overflow-y:auto">
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:6px">
        <div style="text-align:center;font-size:11px;color:#a8a29e;font-weight:500;padding:4px 0">一</div>
        <div style="text-align:center;font-size:11px;color:#a8a29e;font-weight:500;padding:4px 0">二</div>
        <div style="text-align:center;font-size:11px;color:#a8a29e;font-weight:500;padding:4px 0">三</div>
        <div style="text-align:center;font-size:11px;color:#a8a29e;font-weight:500;padding:4px 0">四</div>
        <div style="text-align:center;font-size:11px;color:#a8a29e;font-weight:500;padding:4px 0">五</div>
        <div style="text-align:center;font-size:11px;color:#a8a29e;font-weight:500;padding:4px 0">六</div>
        <div style="text-align:center;font-size:11px;color:#a8a29e;font-weight:500;padding:4px 0">日</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px">
        <!-- 无任务：缺省态 -->
        <div style="border-radius:8px;padding:6px;background:white;border:1px solid #e5e7eb;min-height:90px;display:flex;flex-direction:column;align-items:center;cursor:pointer">
          <div style="font-size:11px;color:#a8a29e;font-weight:500">2</div>
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0.35">
            <div style="font-size:18px;line-height:1">☀️</div>
            <div style="font-size:8px;color:#a8a29e;margin-top:2px">清闲日</div>
          </div>
        </div>
        <!-- 有任务：淡黄背景 + 任务数 + 缩略标签 -->
        <div style="border-radius:8px;padding:6px;background:#fffbeb;border:1px solid #fde68a;min-height:90px;display:flex;flex-direction:column;cursor:pointer">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-size:11px;color:#92400e;font-weight:600">3</span>
            <span style="font-size:9px;color:#f59e0b;font-weight:500">1项</span>
          </div>
          <div style="flex:1;display:flex;flex-direction:column;gap:2px;margin-top:4px">
            <div style="font-size:9px;background:#fef3c7;border-radius:3px;padding:2px 4px;color:#92400e">🍳 做饭</div>
          </div>
        </div>
        <!-- 当天：琥珀边框高亮 -->
        <div style="border-radius:8px;padding:6px;background:#fffbeb;border:1px solid #fbbf24;min-height:90px;display:flex;flex-direction:column;cursor:pointer">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-size:11px;font-weight:700;color:#92400e">4</span>
            <span style="font-size:9px;color:#f59e0b;font-weight:600">2项</span>
          </div>
          <div style="flex:1;display:flex;flex-direction:column;gap:2px;margin-top:4px">
            <div style="font-size:9px;background:#fef3c7;border-radius:3px;padding:2px 4px;color:#92400e">🍳 做饭</div>
            <div style="font-size:9px;background:#fce7f3;border-radius:3px;padding:2px 4px;color:#be185d">🧹 拖地</div>
          </div>
        </div>
        <!-- 周末：浅绿背景 -->
        <div style="border-radius:8px;padding:6px;background:#f0fdf4;border:1px solid #bbf7d0;min-height:90px;display:flex;flex-direction:column;align-items:center;cursor:pointer">
          <div style="font-size:11px;color:#166534;font-weight:500">15</div>
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0.35">
            <div style="font-size:18px;line-height:1">🏡</div>
            <div style="font-size:8px;color:#a8a29e;margin-top:2px">家庭日</div>
          </div>
        </div>
      </div>
      <!-- 图例 -->
      <div style="display:flex;gap:12px;margin-top:10px;padding:6px 0;border-top:1px solid #e5e7eb;flex-wrap:wrap">
        <span style="font-size:10px;color:#a8a29e;display:flex;align-items:center;gap:4px">
          <span style="width:10px;height:10px;background:#fffbeb;border:1px solid #fde68a;border-radius:2px"></span> 有任务
        </span>
        <span style="font-size:10px;color:#a8a29e;display:flex;align-items:center;gap:4px">
          <span style="width:10px;height:10px;background:#fffbeb;border:1px solid #fbbf24;border-radius:2px"></span> 今天
        </span>
        <span style="font-size:10px;color:#a8a29e;display:flex;align-items:center;gap:4px">
          <span style="width:10px;height:10px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:2px"></span> 周末
        </span>
        <span style="font-size:10px;color:#a8a29e;display:flex;align-items:center;gap:4px">
          <span style="width:10px;height:10px;background:white;border:1px solid #e5e7eb;border-radius:2px"></span> 无任务
        </span>
        <span style="font-size:10px;color:#a8a29e;display:flex;align-items:center;gap:4px">💡 点击日期跳转到清单打卡</span>
      </div>
    </div>
  </div>
</div>

### D. 📋 家庭计划页 HTML 原型

```html
<!-- ===== 家庭计划列表页 ===== -->
<div style="display:flex;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;background:#f8f4e8;min-height:480px">

  <!-- 左侧菜单 -->
  <div style="width:160px;background:white;border-right:1px solid #e5e7eb;padding:8px;flex-shrink:0">
    <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px;margin-bottom:2px">🏠 首页</div>
    <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px;margin-bottom:2px">🧹 家务管理</div>
    <div style="background:#fef3c7;border-radius:8px;padding:8px 10px;margin-bottom:2px;font-weight:500;font-size:13px;color:#92400e">📋 家庭计划</div>
    <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px;margin-bottom:2px">📅 日历</div>
    <div style="border-top:1px solid #f5f5f4;margin-top:8px;padding-top:8px">
      <div style="padding:8px 10px;color:#a8a29e;border-radius:8px;font-size:13px">⚙️ 设置</div>
    </div>
  </div>

  <!-- 内容区 -->
  <div style="flex:1;display:flex;flex-direction:column;overflow:hidden">
    <!-- 顶部：标题 + 新建按钮 -->
    <div style="background:white;border-bottom:1px solid #e5e7eb;padding:10px 14px;display:flex;align-items:center;gap:10px">
      <span style="font-size:15px;font-weight:600;color:#57534e">📋 家庭计划</span>
      <span style="font-size:11px;color:#a8a29e">共3个计划</span>
      <div style="margin-left:auto;padding:6px 14px;background:#fbbf24;border-radius:8px;font-size:12px;color:white;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:4px;box-shadow:0 2px 4px rgba(251,191,36,0.3)">➕ 新建计划</div>
    </div>

    <!-- 计划卡片列表 -->
    <div style="flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px">
      <!-- 单张计划卡片 -->
      <div style="background:white;border-radius:10px;padding:14px;border:1px solid #e5e7eb;box-shadow:0 1px 3px rgba(0,0,0,0.04)">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div style="flex:1">
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-size:15px;font-weight:600;color:#57534e">📚 开学准备</span>
              <span style="font-size:10px;background:#fef3c7;border-radius:4px;padding:1px 6px;color:#92400e">进行中</span>
            </div>
            <div style="font-size:12px;color:#a8a29e;margin-top:4px;line-height:1.5">孩子6岁9月上小学，需要提前准备书包文具等</div>
            <div style="display:flex;align-items:center;gap:12px;margin-top:8px;flex-wrap:wrap">
              <span style="font-size:11px;color:#f97316">⏰ 距截止 87天</span>
              <span style="font-size:11px;color:#a8a29e">📅 截止 2026-08-31</span>
              <span style="font-size:11px;color:#10b981">✅ 待办 3/8</span>
            </div>
            <div style="height:4px;background:#f5f5f4;border-radius:2px;margin-top:8px;overflow:hidden">
              <div style="width:37%;height:100%;background:#fbbf24;border-radius:2px"></div>
            </div>
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;margin-left:12px">
            <div style="width:30px;height:30px;background:#f5f5f4;border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:13px;color:#a8a29e;border:1px solid #e5e7eb">👁</div>
            <div style="width:30px;height:30px;background:#f5f5f4;border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:13px;color:#a8a29e;border:1px solid #e5e7eb">✎</div>
            <div style="width:30px;height:30px;background:#fef2f2;border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:13px;color:#ef4444;border:1px solid #fecaca">🗑</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

