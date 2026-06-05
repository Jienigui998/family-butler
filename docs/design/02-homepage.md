> 来源：[docs/superpowers/specs/2026-06-04-family-butler-design.md](file:///Users/dingml/Documents/AI项目文件夹/trae-solo/每天-project/docs/superpowers/specs/2026-06-04-family-butler-design.md)
> 最后更新：2026-06-04 23:55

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
