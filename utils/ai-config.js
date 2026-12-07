// ============================================
// 云帮帮 · AI 配置
// ============================================
// 说明（重要）：
// 1. 真实密钥不要写在这个文件里！本文件会被上传到 GitHub。
//    真正的 key 放在同目录的 ai-config.local.js（已在 .gitignore 中忽略）。
// 2. 下面的 apiKey 留空时，云帮帮会自动退回本地模拟回复，
//    所以别人 clone 你的项目也能正常跑起来，只是没有真 AI。
// 3. 想启用真 AI：复制 ai-config.local.example.js 为 ai-config.local.js，
//    把 key 填进去即可（该文件不会上传）。
//
let local = {}
try {
  // 本机私有配置（不存在时跳过，不影响运行）
  local = require('./ai-config.local.js')
} catch (e) {
  local = {}
}

module.exports = {
  // DeepSeek API 密钥（sk- 开头）——从本机私有文件读取，仓库里保持为空
  apiKey: local.apiKey || '',

  // 接口地址
  apiUrl: local.apiUrl || 'https://api.deepseek.com/chat/completions',

  // 模型名
  model: local.model || 'deepseek-flash'
}
