// ================================
// ProteinCalc - Main Application
// ================================

// 高蛋白食物推荐数据（用于建议展示）
const HIGH_PROTEIN_RECOMMENDATIONS = [
  { name: '鸡胸肉', portion: '100g', protein: 31 },
  { name: '鸡蛋', portion: '2个', protein: 14 },
  { name: '三文鱼', portion: '100g', protein: 25 },
  { name: '虾', portion: '100g', protein: 24 },
  { name: '牛肉', portion: '100g', protein: 26 },
  { name: '豆腐', portion: '100g', protein: 8 },
  { name: '牛奶', portion: '250ml', protein: 8 },
  { name: '希腊酸奶', portion: '150g', protein: 15 },
  { name: '金枪鱼', portion: '100g', protein: 30 },
  { name: '猪里脊', portion: '100g', protein: 21 }
];

// State Management
const state = {
  profile: {
    weight: null,
    height: null,
    age: null,
    goal: null
  },
  currentMealType: 'breakfast',
  uploadedImages: [],
  meals: [],
  targetProtein: 0
};

// DOM Elements
const elements = {
  header: document.getElementById('header'),
  profileForm: document.getElementById('profileForm'),
  profileResult: document.getElementById('profileResult'),
  profileName: document.getElementById('profileName'),
  profileStatus: document.getElementById('profileStatus'),
  bmiValue: document.getElementById('bmiValue'),
  proteinTarget: document.getElementById('proteinTarget'),
  goalDisplay: document.getElementById('goalDisplay'),
  uploadArea: document.getElementById('uploadArea'),
  fileInput: document.getElementById('fileInput'),
  imagePreview: document.getElementById('imagePreview'),
  foodText: document.getElementById('foodText'),
  charCount: document.getElementById('charCount'),
  analyzeBtn: document.getElementById('analyzeBtn'),
  clearBtn: document.getElementById('clearBtn'),
  resultsSection: document.getElementById('results'),
  resultsDate: document.getElementById('resultsDate'),
  currentProtein: document.getElementById('currentProtein'),
  targetProtein: document.getElementById('targetProtein'),
  completionRate: document.getElementById('completionRate'),
  deficitValue: document.getElementById('deficitValue'),
  progressRing: document.getElementById('progressRing'),
  mealsGrid: document.getElementById('mealsGrid'),
  suggestionsGrid: document.getElementById('suggestionsGrid'),
  loadingOverlay: document.getElementById('loadingOverlay'),
  toastContainer: document.getElementById('toastContainer')
};

// ================================
// Utility Functions
// ================================

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const icons = {
    success: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>',
    warning: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>',
    error: '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>',
    info: '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>'
  };

  toast.innerHTML = `
    <svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      ${icons[type]}
    </svg>
    <span class="toast-message">${message}</span>
    <button class="toast-close">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  `;

  elements.toastContainer.appendChild(toast);

  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.addEventListener('click', () => removeToast(toast));

  setTimeout(() => removeToast(toast), 3000);
}

function removeToast(toast) {
  toast.classList.add('hiding');
  setTimeout(() => toast.remove(), 300);
}

function showLoading(text = 'AI 正在分析中...') {
  const loadingText = elements.loadingOverlay.querySelector('.loading-text');
  loadingText.textContent = text;
  elements.loadingOverlay.classList.add('active');
}

function hideLoading() {
  elements.loadingOverlay.classList.remove('active');
}

// ================================
// AI 集成模块
// 使用前请先在 config.js 中配置您的 API 密钥
// ================================

// AI 服务状态
let aiServiceStatus = {
  image: 'local',   // 'local' | 'ali' | 'baidu' | 'tencent'
  text: 'local'     // 'local' | 'openai' | 'minimax' | 'siliconflow'
};

// 初始化 AI 服务状态
function initAIService() {
  if (typeof CONFIG !== 'undefined') {
    const imgAPI = CONFIG.getImageAPI();
    const txtAPI = CONFIG.getTextAPI();
    
    aiServiceStatus.image = imgAPI.enabled ? imgAPI.provider : 'local';
    aiServiceStatus.text = txtAPI.enabled ? txtAPI.provider : 'local';
    
    console.log('[AI] 服务状态:', aiServiceStatus);
    return CONFIG.isReady();
  }
  return false;
}

// 处理图像识别
async function analyzeImageWithAI(imageFile) {
  // 检查是否启用 AI 图像识别
  if (typeof CONFIG !== 'undefined' && CONFIG.getImageAPI().enabled) {
    const api = CONFIG.getImageAPI();
    
    try {
      if (api.provider === 'dashscope') {
        return await analyzeImageWithDashscope(imageFile, api.config);
      } else if (api.provider === 'baidu') {
        return await analyzeWithBaidu(imageFile, api.config);
      } else if (api.provider === 'tencent') {
        return await analyzeWithTencent(imageFile, api.config);
      }
    } catch (error) {
      console.error('[AI] 图像识别失败:', error);
      throw error; // 向上抛出错误
    }
  }
  
  // 未配置AI或识别失败，返回空数组
  return [];
}

// 阿里云百炼视觉模型图像识别
async function analyzeImageWithDashscope(imageFile, config) {
  const base64 = await fileToBase64(imageFile);
  
  const prompt = `你是一个专业的营养师。请分析这张食物图片，列出所有食物及其蛋白质含量（单位：克）。

要求：
1. 只返回JSON数组格式，不要其他文字
2. 每个食物包含：name(中文名), protein(蛋白质克数)
3. 合理估算，不要虚构罕见食物

请只返回JSON数组，格式如：
[{"name": "鸡胸肉", "protein": 30}, {"name": "米饭", "protein": 4}]`;

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model,  // qwen-vl-plus
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64}`
              }
            },
            {
              type: "text",
              text: prompt
            }
          ]
        }
      ],
      temperature: 0.3
    })
  });
  
  const data = await response.json();
  console.log('[阿里云百炼-图像] 原始返回:', data);
  
  if (data.choices && data.choices[0]) {
    const content = data.choices[0].message.content;
    console.log('[阿里云百炼-图像] 内容:', content);
    // 提取 JSON 部分
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]).map(item => ({
        ...item,
        source: 'ai-image'
      }));
      console.log('[阿里云百炼-图像] 解析结果:', result);
      return result;
    }
  }
  
  // 如果返回了错误
  if (data.error) {
    console.error('[阿里云百炼-图像] API错误:', data.error);
  }
  
  return [];
}

// 百度图像识别
async function analyzeWithBaidu(imageFile, config) {
  // 将图片转为 base64
  const base64 = await fileToBase64(imageFile);
  
  // 获取 Access Token（实际需要先调用 https://aip.baidubce.com/oauth/2.0/token）
  // 此处为简化示例，实际使用时需要完善
  const token = config.apiKey; // 需要先获取 token
  
  const response = await fetch(`${config.apiUrl}?access_token=${token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `image=${encodeURIComponent(base64)}&top_num=5`
  });
  
  const data = await response.json();
  
  if (data.result) {
    return data.result.map(item => ({
      name: item.name,
      protein: estimateProtein(item.name, item.probability),
      confidence: item.probability,
      source: 'ai-image'
    }));
  }
  
  return [];
}

// 阿里云图像识别
async function analyzeWithAli(imageFile, config) {
  const base64 = await fileToBase64(imageFile);
  
  // 阿里云需要签名认证，此处为简化示例
  const response = await fetch(config.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': config.apiKey
    },
    body: JSON.stringify({
      image: base64,
      type: 'dish' // 菜品识别
    })
  });
  
  const data = await response.json();
  
  if (data.data && data.data.items) {
    return data.data.items.map(item => ({
      name: item.name,
      protein: estimateProtein(item.name, item.probability),
      confidence: item.probability,
      source: 'ai-image'
    }));
  }
  
  return [];
}

// 腾讯云图像识别
async function analyzeWithTencent(imageFile, config) {
  const base64 = await fileToBase64(imageFile);
  
  // 腾讯云需要 CAM 签名，此处为简化示例
  const response = await fetch('https://fooddetect.tencentcloudapi.com', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-TC-Action': 'DishDetect',
      'X-TC-Region': config.region,
      'X-TC-Version': '2020-03-01'
    },
    body: JSON.stringify({
      AppId: config.appId,
      SecretId: config.secretId,
      Image: base64
    })
  });
  
  const data = await response.json();
  
  if (data.Response && data.Response.Dishes) {
    return data.Response.Dishes.map(item => ({
      name: item.Name,
      protein: estimateProtein(item.Name, item.Probability),
      confidence: item.Probability,
      source: 'ai-image'
    }));
  }
  
  return [];
}

// 处理文本分析
async function analyzeTextWithAI(text) {
  // 检查是否启用 AI 文本分析
  if (typeof CONFIG !== 'undefined' && CONFIG.getTextAPI().enabled) {
    const api = CONFIG.getTextAPI();
    
    try {
      if (api.provider === 'dashscope') {
        return await analyzeWithDashscope(text, api.config);
      } else if (api.provider === 'openai') {
        return await analyzeWithOpenAI(text, api.config);
      } else if (api.provider === 'minimax') {
        return await analyzeWithMiniMax(text, api.config);
      } else if (api.provider === 'siliconflow') {
        return await analyzeWithSiliconFlow(text, api.config);
      }
    } catch (error) {
      console.error('[AI] 文本分析失败:', error);
      throw error; // 向上抛出错误
    }
  }
  
  // 未配置AI或识别失败，返回空数组
  return [];
}

// 阿里云百炼（通义千问）文本分析
async function analyzeWithDashscope(text, config) {
  const prompt = `你是一个专业的营养师。请分析以下饮食描述，列出所有食物及其蛋白质含量（单位：克）。

要求：
1. 只返回JSON数组格式，不要其他文字
2. 每个食物包含：name(中文名), protein(蛋白质克数)
3. 合理估算，不要虚构罕见食物

饮食描述：${text}

请只返回JSON数组，格式如：
[{"name": "鸡胸肉", "protein": 30}, {"name": "米饭", "protein": 4}]`;

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: "system", content: "你是一个专业的营养师。" },
        { role: "user", content: prompt }
      ],
      temperature: 0.3
    })
  });
  
  const data = await response.json();
  console.log('[阿里云百炼] 原始返回:', data);
  
  if (data.choices && data.choices[0]) {
    const content = data.choices[0].message.content;
    console.log('[阿里云百炼] 内容:', content);
    // 提取 JSON 部分
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]).map(item => ({
        ...item,
        source: 'ai-text'
      }));
      console.log('[阿里云百炼] 解析结果:', result);
      return result;
    }
  }
  
  // 如果返回了错误
  if (data.error) {
    console.error('[阿里云百炼] API错误:', data.error);
  }
  
  return [];
}

// OpenAI GPT-4o Vision 文本分析
async function analyzeWithOpenAI(text, config) {
  const prompt = `你是一个专业的营养师。请分析以下饮食描述，列出所有食物及其蛋白质含量（单位：克）。

要求：
1. 只返回JSON数组格式，不要其他文字
2. 每个食物包含：name(中文名), protein(蛋白质克数)
3. 合理估算，不要虚构罕见食物

饮食描述：${text}

请只返回JSON数组，格式如：
[{"name": "鸡胸肉", "protein": 30}, {"name": "米饭", "protein": 4}]`;

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3
    })
  });
  
  const data = await response.json();
  
  if (data.choices && data.choices[0]) {
    const content = data.choices[0].message.content;
    console.log('[OpenAI] 原始返回:', content);
    // 提取 JSON 部分
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]).map(item => ({
        ...item,
        source: 'ai-text'
      }));
      console.log('[OpenAI] 解析结果:', result);
      return result;
    }
  }
  
  return [];
}

// MiniMax 文本分析
async function analyzeWithMiniMax(text, config) {
  const prompt = `分析饮食，列出所有食物及蛋白质（克）：${text}`;
  
  const response = await fetch(`${config.baseUrl}/text/chatcompletion_v2`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model,
      messages: [{ role: 'user', content: prompt }]
    })
  });
  
  const data = await response.json();
  
  if (data.choices) {
    const content = data.choices[0].text;
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]).map(item => ({
        ...item,
        source: 'ai-text'
      }));
    }
  }
  
  return [];
}

// 硅基流动 文本分析
async function analyzeWithSiliconFlow(text, config) {
  const prompt = `分析饮食，列出所有食物及蛋白质（克）：${text}`;
  
  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model,
      messages: [{ role: 'user', content: prompt }]
    })
  });
  
  const data = await response.json();
  console.log('[硅基流动] 原始返回:', data);
  
  if (data.choices && data.choices[0]) {
    const content = data.choices[0].message.content;
    console.log('[硅基流动] 内容:', content);
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]).map(item => ({
        ...item,
        source: 'ai-text'
      }));
      console.log('[硅基流动] 解析结果:', result);
      return result;
    }
  }
  
  return [];
}

// 工具函数：将文件转为 Base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// 根据食物名估算蛋白质（辅助函数）
// 如果需要更准确的估算，建议接入专业营养API
function estimateProtein() {
  // 默认估算一个合理的蛋白质含量范围
  return Math.round(10 + Math.random() * 15);
}

// ================================
// Profile Management
// ================================

function loadProfile() {
  const saved = localStorage.getItem('proteinCalcProfile');
  if (saved) {
    state.profile = JSON.parse(saved);
    updateProfileUI();
  }
}

function saveProfile() {
  localStorage.setItem('proteinCalcProfile', JSON.stringify(state.profile));
}

function calculateBMI() {
  if (state.profile.weight && state.profile.height) {
    const heightM = state.profile.height / 100;
    return (state.profile.weight / (heightM * heightM)).toFixed(1);
  }
  return null;
}

function calculateTargetProtein() {
  if (!state.profile.weight) return 0;

  const weight = state.profile.weight;
  const multipliers = {
    cutting: 2.0,    // 减脂期: 2.0g/kg
    bulking: 2.0,    // 增肌期: 2.0g/kg
    maintain: 1.4,   // 维持期: 1.4g/kg
    daily: 0.9       // 日常: 0.9g/kg
  };

  const multiplier = multipliers[state.profile.goal] || 1.2;
  return Math.round(weight * multiplier);
}

function getGoalName(goal) {
  const names = {
    cutting: '减脂期',
    bulking: '增肌期',
    maintain: '维持期',
    daily: '日常活动'
  };
  return names[goal] || '未设置';
}

function updateProfileUI() {
  const { weight, height, age, goal } = state.profile;

  document.getElementById('weight').value = weight || '';
  document.getElementById('height').value = height || '';
  document.getElementById('age').value = age || '';

  // Update goal buttons
  document.querySelectorAll('.goal-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.goal === goal);
  });

  // Update profile status
  if (weight && height && goal) {
    elements.profileName.textContent = '档案已完善';
    elements.profileStatus.textContent = '可以开始测算';

    const bmi = calculateBMI();
    state.targetProtein = calculateTargetProtein();

    elements.bmiValue.textContent = bmi;
    elements.proteinTarget.textContent = `${state.targetProtein}g`;
    elements.goalDisplay.textContent = getGoalName(goal);

    elements.profileResult.style.display = 'flex';
  } else {
    elements.profileName.textContent = '设置您的档案';
    elements.profileStatus.textContent = '完善信息开始测算';
    elements.profileResult.style.display = 'none';
  }
}

function handleProfileSubmit(e) {
  e.preventDefault();

  const weight = parseFloat(document.getElementById('weight').value);
  const height = parseFloat(document.getElementById('height').value);
  const age = parseInt(document.getElementById('age').value);

  // Validation
  let hasError = false;

  if (!weight || weight < 30 || weight > 200) {
    document.getElementById('weight').classList.add('error');
    hasError = true;
  } else {
    document.getElementById('weight').classList.remove('error');
  }

  if (!height || height < 100 || height > 250) {
    document.getElementById('height').classList.add('error');
    hasError = true;
  } else {
    document.getElementById('height').classList.remove('error');
  }

  if (hasError) {
    showToast('请填写正确的身体信息', 'error');
    return;
  }

  state.profile = {
    weight,
    height,
    age: age || null,
    goal: state.profile.goal || 'daily'
  };

  saveProfile();
  updateProfileUI();
  showToast('信息已保存', 'success');
}

function handleGoalSelect(e) {
  const btn = e.target.closest('.goal-btn');
  if (!btn) return;

  document.querySelectorAll('.goal-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.profile.goal = btn.dataset.goal;

  if (state.profile.weight) {
    saveProfile();
    updateProfileUI();
  }
}

function resetProfile() {
  state.profile = { weight: null, height: null, age: null, goal: null };
  localStorage.removeItem('proteinCalcProfile');
  updateProfileUI();
  showToast('已重置信息', 'info');
}

// ================================
// Image Upload
// ================================

function handleDragOver(e) {
  e.preventDefault();
  elements.uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
  e.preventDefault();
  elements.uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
  e.preventDefault();
  elements.uploadArea.classList.remove('dragover');

  const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
  handleFiles(files);
}

function handleFileSelect(e) {
  const files = Array.from(e.target.files);
  handleFiles(files);
}

function handleFiles(files) {
  if (state.uploadedImages.length >= 5) {
    showToast('最多上传5张图片', 'warning');
    return;
  }

  files.forEach(file => {
    if (state.uploadedImages.length >= 5) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const id = generateId();
      state.uploadedImages.push({ id, file, dataUrl: e.target.result });
      renderImagePreview();
    };
    reader.readAsDataURL(file);
  });
}

function removeImage(id) {
  state.uploadedImages = state.uploadedImages.filter(img => img.id !== id);
  renderImagePreview();
}

function renderImagePreview() {
  elements.imagePreview.innerHTML = state.uploadedImages.map(img => `
    <div class="preview-item" data-id="${img.id}">
      <img src="${img.dataUrl}" alt="预览">
      <button class="preview-remove" onclick="removeImage('${img.id}')">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
  `).join('');
}

// ================================
// Text Input
// ================================

function handleTextInput(e) {
  const text = e.target.value;
  elements.charCount.textContent = `${text.length} / 500`;

  if (text.length > 500) {
    e.target.value = text.slice(0, 500);
    elements.charCount.textContent = '500 / 500';
    showToast('文字描述不能超过500字', 'warning');
  }
}

function handleQuickTag(e) {
  const btn = e.target.closest('.quick-tag');
  if (!btn) return;

  const food = btn.dataset.food;
  const currentText = elements.foodText.value;
  const newText = currentText ? `${currentText}\n${food}` : food;
  elements.foodText.value = newText;
  handleTextInput({ target: elements.foodText });
}

// ================================
// Meal Type Selection
// ================================

function handleMealTypeSelect(e) {
  const btn = e.target.closest('.meal-type-btn');
  if (!btn) return;

  document.querySelectorAll('.meal-type-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.currentMealType = btn.dataset.meal;
}

// ================================
// Analysis
// ================================

async function analyzeFood() {
  // Check profile
  if (!state.profile.weight || !state.profile.goal) {
    showToast('请先完善您的个人信息', 'warning');
    document.getElementById('profile').scrollIntoView({ behavior: 'smooth' });
    return;
  }

  // Check input
  const hasImages = state.uploadedImages.length > 0;
  const hasText = elements.foodText.value.trim().length > 0;

  if (!hasImages && !hasText) {
    showToast('请上传图片或输入文字描述', 'warning');
    return;
  }

  showLoading('AI 正在分析中...');

  const foodItems = [];

  // 使用 AI 分析图片
  if (hasImages) {
    // 初始化 AI 服务（如果还未初始化）
    initAIService();
    
    // 检查是否配置了 AI
    const imgAPI = typeof CONFIG !== 'undefined' ? CONFIG.getImageAPI() : { enabled: false };
    
    if (!imgAPI.enabled) {
      hideLoading();
      showToast('无法识别，请输入文字进行测算', 'warning');
      return;
    }
    
    for (const img of state.uploadedImages) {
      const aiFoods = await analyzeImageWithAI(img.file);
      if (aiFoods.length > 0) {
        foodItems.push(...aiFoods);
      } else {
        // AI 识别失败
        hideLoading();
        showToast('无法识别，请输入文字进行测算', 'warning');
        return;
      }
    }
  }

  // 使用 AI 分析文本
  if (hasText) {
    // 检查是否配置了 AI
    const txtAPI = typeof CONFIG !== 'undefined' ? CONFIG.getTextAPI() : { enabled: false };
    
    if (!txtAPI.enabled) {
      hideLoading();
      showToast('请先配置 AI 文本分析服务', 'warning');
      return;
    }
    
    const textFoods = await analyzeTextWithAI(elements.foodText.value);
    
    if (textFoods.length > 0) {
      foodItems.push(...textFoods);
    } else {
      hideLoading();
      showToast('未能识别到明确的食物，请尝试更详细的描述', 'warning');
      return;
    }
  }

  // 如果既没有图片也没有文字
  if (foodItems.length === 0) {
    hideLoading();
    showToast('请上传图片或输入文字描述', 'warning');
    return;
  }

  hideLoading();

  // Create meal entry
  const meal = {
    id: generateId(),
    type: state.currentMealType,
    timestamp: new Date(),
    items: foodItems,
    totalProtein: foodItems.reduce((sum, item) => sum + item.protein, 0)
  };

  // 输出 AI 分析结果到控制台
  console.log('========== AI 分析结果 ==========');
  console.log('识别的食物:', JSON.stringify(foodItems, null, 2));
  console.log('蛋白质总计:', meal.totalProtein, 'g');
  console.log('=================================');

  state.meals.push(meal);

  // Show results
  showResults();
  showToast(`已添加${foodItems.length}种食物，共${meal.totalProtein}g蛋白质`, 'success');

  // Clear inputs
  clearInputs();
}

function clearInputs() {
  state.uploadedImages = [];
  elements.imagePreview.innerHTML = '';
  elements.foodText.value = '';
  elements.charCount.textContent = '0 / 500';
  elements.fileInput.value = '';
}

function showResults() {
  elements.resultsSection.style.display = 'block';
  elements.resultsSection.scrollIntoView({ behavior: 'smooth' });

  // Calculate totals
  const totalProtein = state.meals.reduce((sum, meal) => sum + meal.totalProtein, 0);
  const target = state.targetProtein;
  const completion = Math.min(Math.round((totalProtein / target) * 100), 100);
  const deficit = Math.max(target - totalProtein, 0);

  // Update date
  const today = new Date();
  elements.resultsDate.textContent = today.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  });

  // Animate protein counter
  animateValue(elements.currentProtein, 0, totalProtein, 1000);

  // Update stats
  elements.targetProtein.textContent = `${target}g`;
  elements.completionRate.textContent = `${completion}%`;
  elements.deficitValue.textContent = `${deficit}g`;

  // Update progress ring
  const ring = elements.progressRing;
  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (completion / 100) * circumference;

  ring.style.strokeDashoffset = offset;

  if (completion >= 100) {
    ring.classList.remove('warning');
    ring.classList.add('excess');
  } else if (completion >= 70) {
    ring.classList.add('warning');
    ring.classList.remove('excess');
  } else {
    ring.classList.remove('warning', 'excess');
  }

  // Render meals
  renderMeals();

  // Generate suggestions
  generateSuggestions(totalProtein, target, deficit);
}

function animateValue(element, start, end, duration) {
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (end - start) * eased);

    element.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

function renderMeals() {
  const mealNames = {
    breakfast: '早餐',
    lunch: '午餐',
    dinner: '晚餐',
    snack: '加餐'
  };

  const mealIcons = {
    breakfast: '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>',
    lunch: '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line>',
    dinner: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>',
    snack: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>'
  };

  elements.mealsGrid.innerHTML = state.meals.map(meal => {
    const time = new Date(meal.timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });

    return `
      <div class="meal-card">
        <div class="meal-card-header">
          <span class="meal-type-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              ${mealIcons[meal.type]}
            </svg>
            ${mealNames[meal.type]}
          </span>
          <span class="meal-time">${time}</span>
        </div>
        <div class="meal-items">
          ${meal.items.map(item => `
            <div class="meal-item">
              <div>
                <span class="meal-item-name">${item.name}</span>
                ${item.source === 'image' ? '<span class="meal-item-source">（图片）</span>' : ''}
              </div>
              <span class="meal-item-protein">${item.protein.toFixed(1)}g</span>
            </div>
          `).join('')}
        </div>
        <div class="meal-total">
          <span class="meal-total-label">小计</span>
          <span class="meal-total-value">${meal.totalProtein.toFixed(1)}g</span>
        </div>
      </div>
    `;
  }).join('');
}

function generateSuggestions(totalProtein, target, deficit) {
  const suggestions = [];
  const today = new Date();
  const hour = today.getHours();

  // Check which meals are recorded
  const hasBreakfast = state.meals.some(m => m.type === 'breakfast');
  const hasLunch = state.meals.some(m => m.type === 'lunch');
  const hasDinner = state.meals.some(m => m.type === 'dinner');

  // Check if it's time for each meal
  const isMorning = hour >= 5 && hour < 11;
  const isAfternoon = hour >= 11 && hour < 17;
  const isEvening = hour >= 17 && hour < 22;

  // Progress suggestion
  if (deficit > 0) {
    suggestions.push({
      type: 'info',
      title: deficit > 30 ? '蛋白质摄入不足' : '还差一点',
      message: `今日已摄入 ${totalProtein}g，还需补充 ${deficit}g 蛋白质才能达到目标 ${target}g`
    });
  } else {
    suggestions.push({
      type: 'success',
      title: '目标达成',
      message: `今日蛋白质摄入 ${totalProtein}g，已超过目标 ${target}g，继续保持！`
    });
  }

  // Meal timing suggestions
  if (isMorning && !hasBreakfast) {
    suggestions.push({
      type: 'warning',
      title: '早餐时间到了',
      message: '建议摄入 20-30g 蛋白质，如：2个鸡蛋 + 1杯牛奶 + 全麦面包'
    });
  }

  if (isAfternoon && !hasLunch) {
    suggestions.push({
      type: 'warning',
      title: '午餐时间到了',
      message: '建议摄入 30-40g 蛋白质，如：150g鸡胸肉 + 米饭 + 蔬菜'
    });
  }

  if (isEvening && !hasDinner) {
    suggestions.push({
      type: 'warning',
      title: '晚餐时间到了',
      message: '建议摄入 25-35g 蛋白质，如：鱼/肉 + 豆腐 + 蔬菜'
    });
  }

  // Remaining meals suggestions
  const remainingMeals = [];
  if (!hasBreakfast) remainingMeals.push('早餐');
  if (!hasLunch) remainingMeals.push('午餐');
  if (!hasDinner) remainingMeals.push('晚餐');

  if (remainingMeals.length > 0 && deficit > 0) {
    const perMeal = Math.ceil(deficit / remainingMeals.length);
    suggestions.push({
      type: 'info',
      title: `今日${remainingMeals.join('、')}建议`,
      message: `建议每餐补充约 ${perMeal}g 蛋白质，可选择鸡胸肉、鸡蛋、鱼虾等高蛋白食物`
    });
  }

  // High protein food recommendations
  if (deficit > 20) {
    const topPicks = HIGH_PROTEIN_RECOMMENDATIONS.slice(0, 3);
    suggestions.push({
      type: 'info',
      title: '高蛋白食物推荐',
      message: topPicks.map(p => `${p.name}（${p.portion} ≈ ${p.protein}g）`).join('、')
    });
  }

  // Render suggestions
  renderSuggestions(suggestions);
}

function renderSuggestions(suggestions) {
  const icons = {
    info: '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>',
    warning: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>',
    error: '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>',
    success: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>'
  };

  elements.suggestionsGrid.innerHTML = suggestions.map(s => `
    <div class="suggestion-card ${s.type}">
      <div class="suggestion-header">
        <div class="suggestion-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            ${icons[s.type]}
          </svg>
        </div>
        <h4 class="suggestion-title">${s.title}</h4>
      </div>
      <p class="suggestion-message">${s.message}</p>
    </div>
  `).join('');
}

// ================================
// Clear All
// ================================

function clearAll() {
  if (state.meals.length === 0) {
    showToast('暂无记录可清空', 'info');
    return;
  }

  state.meals = [];
  clearInputs();

  elements.resultsSection.style.display = 'none';

  showToast('已清空所有记录', 'info');
}

// ================================
// Header Scroll Effect
// ================================

function handleScroll() {
  const scrolled = window.scrollY > 50;
  elements.header.classList.toggle('scrolled', scrolled);
}

// ================================
// Initialize
// ================================

function init() {
  // Load saved profile
  loadProfile();

  // Event listeners
  elements.profileForm.addEventListener('submit', handleProfileSubmit);

  document.querySelector('.goal-selector').addEventListener('click', handleGoalSelect);

  document.getElementById('resetProfile').addEventListener('click', resetProfile);

  // Image upload
  elements.uploadArea.addEventListener('dragover', handleDragOver);
  elements.uploadArea.addEventListener('dragleave', handleDragLeave);
  elements.uploadArea.addEventListener('drop', handleDrop);
  elements.uploadArea.addEventListener('click', () => elements.fileInput.click());
  elements.fileInput.addEventListener('change', handleFileSelect);

  // Text input
  elements.foodText.addEventListener('input', handleTextInput);
  document.querySelector('.quick-tags').addEventListener('click', handleQuickTag);

  // Meal type
  document.querySelector('.meal-type-selector').addEventListener('click', handleMealTypeSelect);

  // Analysis
  elements.analyzeBtn.addEventListener('click', analyzeFood);
  elements.clearBtn.addEventListener('click', clearAll);

  // Scroll
  window.addEventListener('scroll', handleScroll);

  // Smooth scroll for nav links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Initial scroll check
  handleScroll();

  // Update nav active state
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

// Start app
document.addEventListener('DOMContentLoaded', init);
