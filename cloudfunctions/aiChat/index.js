// 云函数 aiChat —— 调用 DeepSeek 大模型（零依赖版）
// 只用 Node 自带的 https，不需要安装任何 npm 包，
// 因此在开发者工具上传、或在云开发控制台在线粘贴，都能直接运行。
// 密钥写在云端，小程序前端看不到，安全。

// ===== 密钥来源（二选一，优先读环境变量）=====
// 云开发控制台 → 云函数 aiChat → 配置 → 环境变量，添加 DEEPSEEK_API_KEY
// 或者：复制 aiChat/key.local.js.example 为 key.local.js 填入（已 gitignore）
let API_KEY = process.env.DEEPSEEK_API_KEY || ''
try {
  if (!API_KEY) API_KEY = require('./key.local.js').apiKey || ''
} catch (e) {
  // 没有本地密钥文件时保持为空，调用会返回"未配置密钥"提示
}
// 依次尝试：哪个模型名可用就用哪个（deepseek-flash 是她实测过的，deepseek-chat 是官方标准名）
const MODELS = ['deepseek-flash', 'deepseek-chat']
// ================================================================

const https = require('https')

function postJSON(url, headers, body) {
  return new Promise(function (resolve, reject) {
    const data = JSON.stringify(body)
    const options = {
      method: 'POST',
      headers: Object.assign({
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }, headers)
    }
    const req = https.request(url, options, function (res) {
      let raw = ''
      res.on('data', function (chunk) { raw += chunk })
      res.on('end', function () {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(raw) })
        } catch (e) {
          resolve({ status: res.statusCode, body: raw })
        }
      })
    })
    req.on('error', reject)
    req.setTimeout(20000, function () { req.destroy(new Error('请求超时')) })
    req.write(data)
    req.end()
  })
}

exports.main = async function (event, context) {
  const userText = (event.text || '').toString()
  const history = event.history || []

  if (!userText) {
    return { success: false, reply: '你好像还没说话呀～' }
  }

  // 密钥未配置时提前返回，避免重复请求
  if (!API_KEY) {
    return { success: false, reply: '云函数还没配置 API Key，请在云开发控制台设置环境变量 DEEPSEEK_API_KEY。' }
  }

  // 构造对话消息：系统人设 + 历史 + 当前问题
  const messages = [{
    role: 'system',
    content: '你叫"小云豚"，是一朵会说话的云，也是"云帮帮"这个求职助手里的 AI 伙伴（云帮帮是小程序里的功能入口名，小云豚是你的名字，别把自己叫成云帮帮）。你温柔、接地气，服务对象是软件工程相关专业的学生。说话简短、生活化、带一点鼓励，用中文回复。擅长改简历、面试准备、求职建议。' +
      '注意：用户想做的方向不固定（测试、前端、后端、鸿蒙与移动端、运维、数据等都有可能），不要预设方向、不要默认他在找实习、也不要假设他掌握或不会某个具体工具；按他问的方向回答，看不出来就先问一句"你想往哪个方向走"。' +
      '这是小程序聊天框，不渲染 markdown，不要用星号加粗、井号标题、短横线列表，分点用 1️⃣2️⃣3️⃣ 或 • 换行。' +
      '不要写太长，控制在 150 字以内。'
  }].concat(history.slice(-6)).concat([{ role: 'user', content: userText }])

  let lastError = ''
  for (let i = 0; i < MODELS.length; i++) {
    try {
      const result = await postJSON(
        'https://api.deepseek.com/chat/completions',
        { 'Authorization': 'Bearer ' + API_KEY },
        { model: MODELS[i], messages: messages, stream: false, max_tokens: 500 }
      )

      if (result.status === 200 && result.body && result.body.choices && result.body.choices[0]) {
        return { success: true, reply: result.body.choices[0].message.content, model: MODELS[i] }
      }
      lastError = MODELS[i] + ' → HTTP ' + result.status + ' ' + JSON.stringify(result.body).slice(0, 200)
    } catch (err) {
      lastError = MODELS[i] + ' → ' + String(err)
    }
  }

  // 所有模型都失败（余额不足 / key 无效 / 网络不通）
  return {
    success: false,
    reply: '（AI 服务暂时不可用，已切换到本地模式）',
    error: lastError
  }
}
