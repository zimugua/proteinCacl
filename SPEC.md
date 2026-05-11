# 蛋白质测算网站 - ProteinCalc

## 1. Concept & Vision

一款专业且温暖的蛋白质摄入分析助手。用户通过拍照或文字描述记录饮食，AI智能识别食物并计算蛋白质含量，结合个人身体数据（体重、身高、运动目标）给出科学的蛋白质摄入建议。界面如同一本精心设计的健康日志，让健康管理变得直观且有成就感。

## 2. Design Language

### Aesthetic Direction
现代医疗健康风格 —— 清新、专业、可信赖。以白色为主调，配合生机勃勃的绿色强调色，传递健康与活力。

### Color Palette
- Primary: `#10B981` (翡翠绿 - 健康、活力)
- Secondary: `#6366F1` (靛蓝紫 - 智能、科技)
- Accent: `#F59E0B` (琥珀橙 - 警示、重点)
- Background: `#F8FAFC` (浅灰白)
- Surface: `#FFFFFF`
- Text Primary: `#1E293B`
- Text Secondary: `#64748B`
- Success: `#22C55E`
- Warning: `#EAB308`
- Error: `#EF4444`

### Typography
- Headings: "Noto Sans SC", system-ui, sans-serif (500-700 weight)
- Body: "Noto Sans SC", system-ui, sans-serif (400 weight)
- Numbers/Data: "DM Sans", monospace fallback

### Spatial System
- Base unit: 8px
- Section padding: 64px vertical, 24px horizontal
- Card padding: 24px
- Border radius: 12px (cards), 8px (buttons/inputs), 24px (pills)

### Motion Philosophy
- 入场动画: 元素从下方fade-up, staggered 80ms
- 交互反馈: button scale 0.98 on press, 200ms ease-out
- 数据展示: 数字滚动动画, progress bar 流畅过渡
- 页面切换: crossfade 300ms

### Visual Assets
- Icons: Lucide Icons (stroke-width: 1.5)
- 插图: 简约线条风格的食物和运动图标
- 装饰: 渐变blob背景, 微妙的网格纹理

## 3. Layout & Structure

### 页面结构
```
┌─────────────────────────────────────┐
│           Header (固定)              │
│  Logo + 导航 + 立即测算按钮          │
├─────────────────────────────────────┤
│                                     │
│         Hero Section                │
│    "智能蛋白质测算，科学每一天"       │
│                                     │
├─────────────────────────────────────┤
│                                     │
│    User Profile Card (用户信息)      │
│    [头像] 体重 身高 运动目标         │
│                                     │
├─────────────────────────────────────┤
│                                     │
│    Input Section (输入区)            │
│    ┌─────────┬─────────────────┐   │
│    │ 图片上传 │  文字描述输入    │   │
│    │ 拖拽区域 │                  │   │
│    └─────────┴─────────────────┘   │
│                                     │
│    [添加分析] 按钮                   │
│                                     │
├─────────────────────────────────────┤
│                                     │
│    Analysis Results (分析结果)       │
│    ┌─────────────────────────────┐  │
│    │  今日蛋白质摄入: XXg / XXg   │  │
│    │  [████████░░░░░]  70%       │  │
│    └─────────────────────────────┘  │
│                                     │
│    餐次分析卡片 (可滚动)             │
│    [早餐] [午餐] [晚餐] [加餐]       │
│                                     │
│    建议卡片                          │
│    - 缺口分析                        │
│    - 食物推荐                        │
│    - 今日剩余餐次建议                 │
│                                     │
├─────────────────────────────────────┤
│           Footer                    │
└─────────────────────────────────────┘
```

### Responsive Strategy
- Desktop (>1024px): 双栏布局，输入区并排
- Tablet (768-1024px): 单栏，图片和文字垂直堆叠
- Mobile (<768px): 全宽卡片，简化导航

## 4. Features & Interactions

### 核心功能

#### 4.1 用户信息管理
- 输入: 体重(kg)、身高(cm)、年龄、运动目标
- 运动目标选项: 减脂期、增肌期、维持期、日常活动
- 数据本地存储 (localStorage)
- 自动计算BMI和推荐蛋白质摄入量

#### 4.2 饮食输入
- **图片上传**:
  - 拖拽上传或点击选择
  - 支持多图上传
  - 图片预览（可删除）
  - AI 图像识别（如无法识别，提示输入文字）
  
- **文字描述**:
  - 多行文本输入
  - 占位符提示常见食物描述示例
  - 实时字数统计

#### 4.3 蛋白质分析
- AI 分析过程（加载动画）
- 识别食物并计算蛋白质含量
- 按餐次分类（早餐/午餐/晚餐/加餐）
- 时间戳记录

#### 4.4 结果展示
- 环形进度图显示摄入比例
- 蛋白质缺口/超量提示
- 详细餐次分解
- 颜色编码: 不足(橙) / 达标(绿) / 超量(红)

#### 4.5 智能建议
- 基于缺口的食物推荐
- 今日剩余餐次建议
- 多餐综合分析

### 交互细节
- 图片上传: 拖入时边框变为主色虚线，scale 1.02
- 添加分析: 加载时按钮显示spinner + "分析中..."
- 结果卡片: hover时轻微上浮 + 阴影加深
- 删除图片: 点击X按钮，scale到0滑出
- 表单验证: 失焦时检查，错误时输入框变红+抖动

### 边界条件
- 未输入用户信息时: 提示"请先完善您的信息"
- 图片上传失败: Toast提示"图片上传失败，请重试"
- 空输入提交: 输入框边框变红抖动
- 蛋白质严重不足/超量: 显示警告提示

## 5. Component Inventory

### Header
- Logo (图标+文字)
- 导航链接 (首页/使用说明)
- CTA按钮
- 滚动后添加背景模糊

### UserProfileCard
- 头像占位符（可点击更换）
- 表单字段: 体重、身高、运动目标
- 保存按钮
- 编辑/完成状态切换

### ImageUploader
- 拖拽区域
- 点击触发文件选择
- 图片预览网格
- 删除按钮（悬浮显示）

### TextInput
- 标签
- 多行文本框
- 字数统计
- 验证状态

### AnalyzeButton
- 主色调
- 加载状态
- 禁用状态

### ProteinProgressRing
- SVG环形图
- 中心数字
- 颜色动态变化

### MealCard
- 餐次标签 (早餐/午餐/晚餐/加餐)
- 食物列表
- 蛋白质小计
- 时间戳

### SuggestionCard
- 图标
- 标题
- 建议内容
- 类型标识 (补充/警告/推荐)

### Toast
- 成功/警告/错误三种类型
- 自动消失 (3秒)
- 可手动关闭

## 6. Technical Approach

### 技术栈
- 纯 HTML5 + CSS3 + Vanilla JavaScript
- 单页应用架构
- LocalStorage 数据持久化

### 数据模型
```javascript
// 用户信息
UserProfile {
  weight: number,      // kg
  height: number,      // cm
  age: number,
  goal: 'cutting' | 'bulking' | 'maintain' | 'daily'
}

// 单餐记录
Meal {
  id: string,
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack',
  timestamp: Date,
  items: FoodItem[],
  totalProtein: number
}

// 食物项目
FoodItem {
  name: string,
  protein: number,     // g
  source: 'image' | 'text'
}

// 分析结果
AnalysisResult {
  meals: Meal[],
  totalProtein: number,
  targetProtein: number,
  deficit: number,
  suggestions: Suggestion[]
}
```

### 蛋白质计算公式
- 基础需求: 体重(kg) × 1.2g
- 减脂期: 体重(kg) × 1.8-2.2g
- 增肌期: 体重(kg) × 1.8-2.2g
- 维持期: 体重(kg) × 1.2-1.5g
- 日常活动: 体重(kg) × 0.8-1.0g

### 模拟AI食物识别
内置常见食物蛋白质数据库，根据描述/图片名匹配返回估算值。

### 项目结构
```
protein-detection/
├── index.html
├── styles.css
├── app.js
├── config.js              (API 配置文件)
└── README.md
```
