/**
 * ============================================
 * API 配置文件 - 请在此处设置您的 API 密钥
 * ============================================
 * 
 * 安全提示：
 * 1. 此文件仅供本地开发使用
 * 2. 上线前请将密钥移至服务器端环境变量
 * 3. 切勿将此文件提交到公开的代码仓库
 */

// ============================================
// 图像识别 API 配置（使用阿里云百炼视觉模型）
// ============================================
const IMAGE_API = {
  // 启用/禁用图像识别
  enabled: true,
  
  // 选择服务商：'dashscope'
  provider: 'dashscope',
  
  // 阿里云百炼视觉模型配置
  // 文档: https://help.aliyun.com/zh/model-studio/getting-started/models
  dashscope: {
    apiKey: '',                                   // 阿里云百炼 API Key（必填）
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen3.6-35b-a3b'                         // 视觉模型，用于图片分析
  }
};

// ============================================
// GPT 视觉 API 配置（用于食物描述分析）
// ============================================
// 推荐服务：OpenAI GPT-4o、MiniMax、硅基流动等
const TEXT_ANALYSIS_API = {
  // 启用/禁用文本分析
  enabled: true,
  
  // 选择服务商：'openai' | 'minimax' | 'siliconflow'
  provider: 'openai',
  
  // OpenAI GPT-4o Vision
  // 文档: https://platform.openai.com/docs/guides/vision
  openai: {
    apiKey: '',            // OpenAI API Key
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-chat'        // 或 'gpt-4o-mini' 更便宜
  },
  
  // MiniMax（国内可用）
  // 文档: https://www.minimaxi.com/document
  minimax: {
    apiKey: '',            // MiniMax API Key
    baseUrl: 'https://api.minimax.chat/v1',
    model: 'abab6.5s-chat'
  },
  
  // 硅基流动（国内可用，有免费额度）
  // 文档: https://docs.siliconflow.cn/
  siliconflow: {
    apiKey: '',             // 硅基流动 API Key
    baseUrl: 'https://api.siliconflow.cn/v1',
    model: 'Qwen/Qwen2-VL-72B-Instruct'  // 免费模型
  }
};

// ============================================
// 当前使用的配置（自动读取上面设置）
// ============================================
const CONFIG = {
  getImageAPI() {
    return {
      enabled: IMAGE_API.enabled,
      provider: IMAGE_API.provider,
      config: IMAGE_API[IMAGE_API.provider]
    };
  },
  
  getTextAPI() {
    return {
      enabled: TEXT_ANALYSIS_API.enabled,
      provider: TEXT_ANALYSIS_API.provider,
      config: TEXT_ANALYSIS_API[TEXT_ANALYSIS_API.provider]
    };
  },
  
  // 检查是否配置完成
  isReady() {
    const img = this.getImageAPI();
    const txt = this.getTextAPI();
    return img.enabled || txt.enabled;
  },
  
  // 获取当前AI状态描述
  getStatus() {
    const img = this.getImageAPI();
    const txt = this.getTextAPI();
    
    if (!img.enabled && !txt.enabled) {
      return { enabled: false, message: 'AI 未启用（使用本地数据库）' };
    }
    
    const parts = [];
    if (img.enabled) parts.push('图像识别');
    if (txt.enabled) parts.push('文本分析');
    
    return { 
      enabled: true, 
      message: `AI 已启用: ${parts.join(' + ')}`,
      provider: {
        image: img.provider,
        text: txt.provider
      }
    };
  }
};

// 导出供其他模块使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CONFIG, IMAGE_API, TEXT_ANALYSIS_API };
}
