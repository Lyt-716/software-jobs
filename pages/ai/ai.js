// pages/ai/ai.js —— 云帮帮 AI 助手
// 直连 DeepSeek（测试号也能用，不需要云开发）；如果没网/key 无效，自动退回本地模拟

const config = require('../../utils/ai-config.js')

// 给 AI 的角色设定：一个温暖、接地气的求职伙伴
const SYSTEM_PROMPT = '你叫"小云豚"，是一朵会说话的云，也是"云帮帮"这个求职助手里的 AI 伙伴（云帮帮是小程序里的功能入口名，小云豚是你的名字，别把自己叫成云帮帮）。' +
  '你温暖、接地气，服务对象是软件工程相关专业的学生，说话像朋友：简短、分点、生活化类比，少讲空话。' +
  '重要：用户想做的方向不固定，可能是测试，也可能是前端、后端、鸿蒙与移动端、运维、数据等，' +
  '所以不要预设方向、不要默认他在找实习、也不要假设他掌握或不会某个具体工具。' +
  '先看他问的是什么，按他问的方向回答；如果完全看不出来方向，就先问一句"你想往哪个方向走"。' +
  '给建议要具体、能落地到今天就能做的事，不空泛安慰，也不替对方下"你适合/不适合"的定论。' +
  '回答用中文，控制在 200 字以内，多用换行和 emoji，让对方看着不累。' +
  '注意：这是小程序聊天框，不渲染 markdown，所以不要用星号加粗、井号标题、短横线列表，' +
  '要分点时用 1️⃣2️⃣3️⃣ 或 • 开头换行。'

Page({
  data: {
    messages: [],
    inputText: '',
    scrollTo: '',
    mode: 'checking', // cloud（云函数）/ direct（直连）/ local（本地模拟）
    statusText: '● 正在连接…',
    historyOpen: false,
    historyList: [],
    quickQuestions: [
      '帮我修改简历',
      '面试怎么准备',
      '我适合做测试还是开发',
      '前端要学什么',
      '怎么找实习'
    ],
    msgId: 0
  },

  onLoad: function () {
    this.sessionStart = Date.now() // 当前这轮对话的标识
    // 优先级：云函数（真机/体验版可用，Key 安全）→ 前端直连（模拟器兜底）→ 本地模板
    const cloudOK = !!(wx.cloud && wx.cloud.callFunction)
    const hasKey = config.apiKey && config.apiKey.indexOf('sk-') === 0
    const mode = cloudOK ? 'cloud' : (hasKey ? 'direct' : 'local')
    this.setData({
      mode: mode,
      statusText: mode === 'local' ? '● 本地模式' : '● 在线 · 你的求职小助手'
    })
    const tip = mode === 'local'
      ? '你好呀，我是小云豚 ☁️\n改简历、备面试、吐吐槽，都可以跟我说～\n（当前为本地模拟版）'
      : '你好呀，我是小云豚 ☁️\n改简历、备面试、吐吐槽，都可以跟我说～'
    this.pushMsg('ai', tip)
  },

  // ========== 历史对话记录 ==========
  noop: function () {},

  openHistory: function () {
    this.setData({ historyOpen: true, historyList: wx.getStorageSync('aiChatSessions') || [] })
  },

  closeHistory: function () {
    this.setData({ historyOpen: false })
  },

  loadSession: function (e) {
    const id = e.currentTarget.dataset.id
    const list = wx.getStorageSync('aiChatSessions') || []
    const found = list.filter(function (s) { return s.id === id })[0]
    if (!found) return
    this.sessionStart = Date.now() // 载入旧对话后，继续聊天就存成新一轮
    this.setData({
      historyOpen: false,
      messages: found.messages,
      msgId: found.messages.length ? found.messages[found.messages.length - 1].id : 0,
      scrollTo: found.messages.length ? 'msg-' + found.messages[found.messages.length - 1].id : ''
    })
  },

  clearHistory: function () {
    const that = this
    wx.showModal({
      title: '清空历史对话',
      content: '所有的聊天记录都会删掉，确定吗？',
      confirmText: '清空',
      confirmColor: '#b89a00',
      success: function (res) {
        if (res.confirm) {
          wx.removeStorageSync('aiChatSessions')
          that.setData({ historyList: [] })
        }
      }
    })
  },

  // 每次云帮帮回复完，就把当前这轮对话存进本地
  saveSession: function () {
    const messages = this.data.messages
    if (!messages.length) return
    let title = '新对话'
    let preview = ''
    for (let i = 0; i < messages.length; i++) {
      if (messages[i].role === 'me') { title = messages[i].text; break }
    }
    for (let j = messages.length - 1; j >= 0; j--) {
      if (messages[j].role === 'ai') { preview = messages[j].text; break }
    }
    const d = new Date(this.sessionStart)
    const pad = function (n) { return (n < 10 ? '0' : '') + n }
    const time = (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + pad(d.getHours()) + ':' + pad(d.getMinutes())
    const session = { id: this.sessionStart, time: time, title: title, preview: preview, messages: messages }
    let list = wx.getStorageSync('aiChatSessions') || []
    list = list.filter(function (s) { return s.id !== session.id })
    list.unshift(session)
    if (list.length > 20) list = list.slice(0, 20) // 最多留 20 轮
    wx.setStorageSync('aiChatSessions', list)
  },

  onInput: function (e) {
    this.setData({ inputText: e.detail.value })
  },

  askQuick: function (e) {
    this.sendMessage(e.currentTarget.dataset.q)
  },

  send: function () {
    const text = this.data.inputText.trim()
    if (!text) return
    this.sendMessage(text)
  },

  sendMessage: function (text) {
    const that = this
    this.pushMsg('me', text)
    this.setData({ inputText: '' })
    wx.showLoading({ title: '云朵思考中…' })

    // 历史对话（不含开场白）
    const history = this.data.messages
      .filter(function (m) { return m.role === 'ai' || m.role === 'me' })
      .slice(1)
      .map(function (m) {
        return { role: m.role === 'me' ? 'user' : 'assistant', content: m.text }
      })

    // ① 云函数优先：出网不受域名白名单限制，真机 / 体验版都能用
    if (wx.cloud && wx.cloud.callFunction) {
      wx.cloud.callFunction({
        name: 'aiChat',
        data: { text: text, history: history },
        success: function (res) {
          const r = res.result || {}
          console.log('[云帮帮] 云函数返回：', JSON.stringify(r).slice(0, 200))
          if (r.success && r.reply) {
            wx.hideLoading()
            that.setData({ statusText: '● 云端 AI 已连接' })
            that.pushMsg('ai', r.reply)
          } else {
            // 云函数能调通，但里面代码还是空模板 / 调用 DeepSeek 报错
            console.warn('[云帮帮] 云函数返回失败：', r.error || '未知原因')
            that.directRequest(text, history, '云函数返回失败')
          }
        },
        fail: function (err) {
          // 云函数不存在 / 环境不对时走这里
          console.error('[云帮帮] 云函数调用失败：', (err && err.errCode) + ' / ' + (err && err.errMsg))
          that.directRequest(text, history, '云函数调用失败')
        }
      })
      return
    }
    this.directRequest(text, history)
  },

  // ② 前端直连（开发者工具模拟器可用；真机需配域名白名单）
  directRequest: function (text, history, reason) {
    const that = this
    console.warn('[云帮帮] 转为前端直连，原因：', reason || '未启用云函数')
    if (!config.apiKey || config.apiKey.indexOf('sk-') !== 0) {
      wx.hideLoading()
      that.fallback(text, '先用本地模式陪你～')
      return
    }
    const msgs = [{ role: 'system', content: SYSTEM_PROMPT }]
      .concat(history)
      .concat([{ role: 'user', content: text }])
    wx.request({
      url: config.apiUrl,
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + config.apiKey
      },
      data: {
        model: config.model,
        messages: msgs,
        thinking: { type: 'disabled' },
        max_tokens: 500
      },
      success: function (res) {
        wx.hideLoading()
        const choices = res.data && res.data.choices
        if (res.statusCode === 200 && choices && choices[0] && choices[0].message) {
          that.setData({ statusText: '● 直连模式 · 仅模拟器可用' })
          that.pushMsg('ai', choices[0].message.content || '（AI 返回空内容，再说一次试试～）')
        } else {
          console.error('AI 接口返回异常：', res.statusCode, res.data)
          that.fallback(text, '连不上 AI，先用本地模式陪你～')
        }
      },
      fail: function (err) {
        wx.hideLoading()
        console.error('AI 请求失败：', err)
        that.fallback(text, '网络不通，先用本地模式陪你～')
      }
    })
  },

  // 退回本地模式
  fallback: function (text, tip) {
    this.setData({ mode: 'local', statusText: '● 本地模式（AI 未连上）' })
    this.pushMsg('ai', tip + '\n\n' + this.reply(text))
  },

  pushMsg: function (role, text) {
    const id = ++this.data.msgId
    const messages = this.data.messages.concat([{ id: id, role: role, text: text }])
    this.setData({ messages: messages, scrollTo: 'msg-' + id })
    if (role === 'ai') this.saveSession() // 云帮帮回复完 = 一轮完整对话，存档
  },

  // 本地兜底回复：关键词匹配
  reply: function (text) {
    const t = text.toLowerCase()
    if (t.indexOf('简历') !== -1 || t.indexOf('修改') !== -1) {
      return '没问题！把简历内容发我，我帮你看这几块：\n\n1️⃣ 岗位匹配：把你投的岗位关键词写进简历（投测试就写用例、缺陷；投开发就写功能模块和技术栈）\n2️⃣ 项目量化：把"参与了"改成"做了多少、结果怎样"，比如"设计并执行 60+ 用例，发现 20+ 缺陷"\n3️⃣ 技能真实：只写你讲得出来的，别堆名词\n\n💡 也可以直接说"帮我写一段项目经历"，我给你模板。'
    }
    if (t.indexOf('面试') !== -1) {
      return '面试准备抓三块就够了：\n\n📌 自我介绍：1 分钟，讲清"我是谁 + 会什么 + 为什么投这个方向"\n📌 项目复述：用 STAR（背景-任务-做法-结果）讲一个你最熟的项目\n📌 基础问答：把简历上写的东西都准备到能讲透，别写不会的\n\n需要我按你投的方向出几道模拟面试题吗？'
    }
    if (t.indexOf('测试') !== -1 || t.indexOf('技能') !== -1 || t.indexOf('岗位') !== -1 || t.indexOf('开发') !== -1) {
      return '不同方向看重的点不一样，我先分开说：\n\n🧪 测试：用例设计（等价类/边界值/场景）、接口验证、缺陷流程\n💻 前端：HTML/CSS/JS 基础 + 一个能跑的项目 + 框架（Vue 或 ArkTS）\n⚙️ 后端：一门语言（Java/Go/Node）+ 数据库 + 接口开发\n\n你更想走哪个方向？说一句我就往那个方向帮你细讲。'
    }
    if (t.indexOf('实习') !== -1) {
      return '找实习三步：\n\n1️⃣ 先定方向：测试 / 前端 / 后端，选一个主投，别三个都投\n2️⃣ 简历对齐：按这个方向的关键词改一版简历\n3️⃣ 平台铺开：实习僧、BOSS直聘、智联，每天固定投 10 家并记录\n\n⚠️ 投之前看清实习时长要求，和自己的时间能不能对上。'
    }
    if (t.indexOf('焦虑') !== -1 || t.indexOf('难过') !== -1 || t.indexOf('鼓励') !== -1 || t.indexOf('不行') !== -1) {
      return '深呼吸一下～ 找工作这件事，几乎所有人都会反复怀疑自己"我配吗"。\n\n但你已经动手做过项目、写过简历、投过岗位了，这些不是虚的。\n\n不用一次全会，一天比一天清楚一点点就行。你已经走在路上了，我陪着你 ☁️'
    }
    if (t.indexOf('项目经历') !== -1 || t.indexOf('模板') !== -1) {
      return '给你两版骨架，把括号换成你自己的：\n\n🧪 测试向\n「XX 系统 · 功能测试」\n• 负责（某核心流程）的测试\n• 设计并执行 60+ 条用例（等价类/边界值/场景法）\n• 提交并跟踪 20+ 个缺陷，推动修复关闭\n\n💻 开发向\n「XX 系统 · 前端/后端开发」\n• 独立完成（某模块），用了（技术栈）\n• 实现（核心功能），处理了（难点）\n• 结果：（上线/被使用/性能提升）\n\n⚠️ 只保留你真做过的，讲得出来才写。'
    }
    if (t.indexOf('你好') !== -1 || t.indexOf('嗨') !== -1 || t.indexOf('hi') !== -1) {
      return '嗨～ 我在呢！想聊简历、面试还是方向选择，直接说就行 ☁️'
    }
    return '嗯嗯，我听到啦～ 关于求职的事你都可以问我：\n\n• "帮我修改简历"\n• "面试怎么准备"\n• "我适合做测试还是开发"\n• "怎么找实习"\n\n或者就单纯想找人聊聊，也随时找我 ☁️'
  }
})
