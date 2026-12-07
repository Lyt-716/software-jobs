// pages/content/content.js —— 通用内容页逻辑
const data = require('../../utils/data.js')
const cloudDB = require('../../utils/cloud.js')

// 证书默认种子（可增删，存在本地缓存 myCerts）
const DEFAULT_CERTS = [
  { name: '全国计算机二级', status: '已通过' },
  { name: 'HarmonyOS 应用开发者基础认证', status: '已通过（89 分）' },
  { name: '英语四级', status: '备考中' }
]

// 个人介绍默认文案（存 myIntro，招聘者查看简历详情时在最后一栏展示）
const DEFAULT_INTRO = '我是软件工程技术专业 2027 届本科生，方向是功能测试。做事细心耐心，熟悉黑盒用例设计（等价类/边界值/场景法），亲手用 Postman 做过接口验证、用 Navicat 查库核对数据。可实习 4-6 个月，学校支持盖章，期待有机会加入贵司～'

// 取个人介绍：只认 myIntro。myResume 是旧版「我的简历」文本框的遗留缓存，
// 里面可能残留乱码/重复粘贴的内容，不再读取，并顺手清掉
function getIntro() {
  try {
    if (wx.getStorageSync('myResume')) wx.removeStorageSync('myResume')
  } catch (e) {}
  const v = wx.getStorageSync('myIntro')
  if (!v) return DEFAULT_INTRO
  // 异常内容兜底：超长或明显重复（同一句连写多次），回退默认文案
  if (v.length > 1200) return DEFAULT_INTRO
  const half = v.slice(0, Math.floor(v.length / 2) - 1)
  if (half.length > 40 && v.indexOf(half + half) !== -1) return DEFAULT_INTRO
  return v
}

// 完整简历默认数据（存 myResumeFull，「我的简历」页可整体编辑，一键发送就用这份）
const DEFAULT_RESUME_FULL = {
  name: '林晓', age: '22', gender: '女',
  phone: '138****6688', email: 'linxiao@example.com',
  school: '广东工商职业技术大学', major: '软件工程技术', gradYear: '2027 届本科',
  expect: '功能测试 / 测试助理 / 手机测试 · 广州 / 深圳',
  skills: '功能测试 测试用例设计 Postman MySQL Navicat 缺陷管理',
  projects: [
    { name: '校园新闻发布系统 · 功能测试与接口测试', desc: '负责角色权限流程测试；用 Postman 验证登录接口（正确/错密/不存在账号）、无 Token 与越权访问；对分页参数做边界值测试；用 Navicat 对比页面、接口、数据库三方数据一致性。' },
    { name: 'HarmonyOS 应用开发实训', desc: '完成计算器、桌面卡片等多个 ArkTS 实训项目，通过华为官方基础认证，熟悉 DevEco Studio 开发调试流程。' }
  ]
}

// 岗位订阅可选的类目和城市
const SUB_CATS = ['软件测试', '前端开发', '后端开发', '鸿蒙开发', '移动端开发', '嵌入式开发', '数据开发', '实习岗位']
const SUB_CITIES = ['广州', '深圳', '珠海', '佛山', '东莞', '惠州', '中山', '江门', '肇庆']

// 求职意向可选的岗位 / 城市 / 类型
const INT_POSTS = ['功能测试', '测试助理', '测试执行', '手机测试', '前端开发', 'Java 后端', '鸿蒙开发', '嵌入式开发']
const INT_CITIES = ['广州', '深圳', '珠海', '佛山', '东莞', '惠州', '中山', '江门', '肇庆']
const INT_TYPES = ['实习（4-6 个月）', '暑期实习', '毕业后全职']

// 聊天记录缓存 key：按【会话】存
// 会话 ID 必须全局唯一 —— 每个候选人 / 每家公司的对话互不干扰
const CHAT_VER = 'v7'   // v6→v7：清空数据那次没清本机缓存（chatHist_v6_*），升版本让旧 key 全部失效
function chatKey(session) { return 'chatHist_' + CHAT_VER + '_' + session }

// 时间戳 → "HH:mm"
function fmtHM(ts) {
  const d = new Date(ts)
  const p = function (n) { return (n < 10 ? '0' : '') + n }
  return p(d.getHours()) + ':' + p(d.getMinutes())
}

// 随机挑一条
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

// 模拟回复语料池
// 【设计原则】只有「招聘者主动去聊演示人才（陈/李/王）」才用这套。
// 林晓是用户自己在操控的身份 —— 系统绝不能替林晓说话，否则用户没法自己回。
const CAND_REPLIES = {
  interview: ['太好了！我时间很灵活，周内随时可以面试～', '面试时间可以，我这边没课，都能配合～'],
  salary: ['希望薪资在岗位范围内，具体可以面谈～', '薪资按贵司标准就好，我更看重能学到东西～'],
  intern: ['我可以实习 4-6 个月，学校支持盖章，每周 4-5 天到岗～', '时长没问题，导师带教的话我能更快上手～'],
  resume: ['好的HR，我稍后把完整简历发给您！', '简历已经准备好了，需要我现在发一份给您吗？'],
  default: ['好的收到～请问岗位职责和要求可以发我看一下吗？', '嗯嗯，谢谢 HR 回复～我对这个岗位很感兴趣。', '收到～我会保持电话畅通的。']
}

function pickReply(pool, text) {
  if (text.indexOf('面试') !== -1) return pick(pool.interview)
  if (text.indexOf('薪资') !== -1 || text.indexOf('工资') !== -1) return pick(pool.salary)
  if (text.indexOf('实习') !== -1 || text.indexOf('时长') !== -1) return pick(pool.intern)
  if (text.indexOf('简历') !== -1) return pick(pool.resume)
  return pick(pool.default)
}

// 各种入口对应的内容配置
const CONTENT = {
  guide: {
    title: '求职指南', icon: '/images/ic-book.png', subtitle: '软件工程专业的求职小贴士',
    paragraphs: [
      '1️⃣ 明确方向：开发（后端/前端/移动端）、测试、鸿蒙、嵌入式，选 1-2 个主攻方向。',
      '2️⃣ 简历聚焦：把项目经历写成"做了什么 + 用了什么 + 结果如何"，量化会更好。',
      '3️⃣ 技能真实：只写讲得出来的。Postman、Navicat、MySQL 亲手做过就大胆写。',
      '4️⃣ 实习时长：学校要求 4-6 个月盖章，优先投"6个月以上"的岗位，这是你的谈判筹码。',
      '5️⃣ 平台选择：实习僧、BOSS直聘、智联，三平台简历统一成测试方向。'
    ]
  },
  intro: { title: '个人介绍', icon: '/images/ic-doc.png', subtitle: '用几句话介绍自己，招聘者会看到', paragraphs: [] },
  resumeEdit: { title: '我的简历', icon: '/images/ic-doc.png', subtitle: '完整简历 · 全部可修改，一键发送就用这份', paragraphs: [] },
  cert: {
    title: '技能证书', icon: '/images/ic-cert.png', subtitle: '你的能力证明 · 可添加/删除',
    paragraphs: []
  },
  subscribe: {
    title: '岗位订阅', icon: '/images/ic-arrow-up.png', subtitle: '订阅后上新会提醒你',
    paragraphs: []
  },
  intention: {
    title: '求职意向', icon: '/images/ic-target.png', subtitle: '点选后保存，随时可改',
    paragraphs: []
  },
  interview: {
    title: '面试安排', icon: '/images/ic-calendar.png', subtitle: '你的面试日程', list: true,
    paragraphs: []
  },
  help: {
    title: '帮助中心', icon: '/images/ic-help.png', subtitle: '常见问题解答',
    paragraphs: [
      'Q：投递记录保存在哪里？\nA：保存在你的手机本机，刷新不会丢，可在"我的-清空本地记录"删除。',
      'Q：岗位信息是真的吗？\nA：岗位由企业发布，最终以与 HR 沟通的结果为准。',
      'Q：云帮帮是什么？\nA：消息页右下角那个 AI 求职助手，点进去陪你聊天的云朵叫「小云豚」，云帮帮是它的入口名字。'
    ]
  },
  favlist: { title: '我的收藏', icon: '/images/ic-heart.png', subtitle: '你收藏的岗位', paragraphs: [] },
  hire: {
    title: '我要招人', icon: '/images/ic-briefcase.png', subtitle: '企业招聘入口',
    paragraphs: [
      '这里是企业发布岗位的入口。',
      '企业入驻与岗位发布请从「我的 - 切换到招聘者」进入。',
      '如果你是求职者，去首页看看有哪些适合你的岗位吧～'
    ]
  },
  about: {
    title: '关于软工招聘', icon: '/images/ic-info.png', subtitle: '面向软件工程技术专业的招聘小程序',
    paragraphs: [
      '软工招聘 —— 专为软件工程专业同学打造的求职平台。',
      '覆盖开发、测试、鸿蒙、嵌入式等方向。',
      '这是一个练习项目，所有企业和岗位数据均为虚构，仅用于学习演示。'
    ]
  },
  setting: {
    title: '账号设置', icon: '/images/ic-setting.png', subtitle: '账号与隐私设置',
    paragraphs: [
      '当前为游客模式，无需登录。',
      '你的求职记录只保存在本机，不会上传。',
      '你的求职记录只保存在账号下，不会对外公开。',
    ]
  },
  feedback: {
    title: '意见反馈', icon: '/images/ic-edit.png', subtitle: '告诉我们你的建议',
    paragraphs: ['使用中遇到问题或有建议，欢迎反馈。', '我们会尽快查看并跟进处理。']
  },
  chat: { title: '沟通', icon: '/images/ic-chat.png', subtitle: '', paragraphs: [] }
}

Page({
  data: {
    type: '', title: '', icon: '', subtitle: '', paragraphs: [],
    introText: '', rf: {}, rfSkills: '', rfProjects: [],
    chatName: '', chatAvatar: '', chatRole: 'seeker', chatInput: '', chatMsgs: [], scrollInto: '', statusLine: '',
    talent: null,
    listTitle: '', listJobs: [], showStatus: false,
    certs: [], certInput: '',
    cats: [], cities: [], subed: false,
    intPosts: [], intCities: [], intTypes: [], intSaved: false,
    rvAppLines: [], rvIntent: [], rvCerts: [], rvIntro: '',
    rvStatus: '', rvStatusList: ['已投递', '已被查看', '邀约面试', '已录用', '不合适'], rvCanEdit: false,
    companyJobs: [], companyIntro: '', companyLogo: '',
    ivList: [], ivUpcoming: 0, ivPast: 0
  },

  onLoad: function (options) {
    const type = options.type || 'about'
    const conf = CONTENT[type] || { title: '详情', icon: '/images/ic-doc.png', subtitle: '', paragraphs: [] }

    // 列表类
    if (type === 'list') {
      this._listType = options.list
      const names = { applied: '已投递的岗位', faved: '已收藏的岗位', viewed: '浏览过的岗位' }
      this.setData({ type: type, listTitle: names[this._listType] || '记录' })
      this.loadList()
      return
    }

    // 面试安排：从云端投递状态实时算（状态为「邀约面试」的才是面试日程）
    if (type === 'interview') {
      this.setData({ type: type, title: conf.title, icon: conf.icon, subtitle: conf.subtitle })
      this.loadInterviews()
      return
    }

    // 证书页：可编辑（增/删）
    if (type === 'cert') {
      const certs = wx.getStorageSync('myCerts') || DEFAULT_CERTS
      certs.forEach(function (c) {
        c.icon = (c.status || '').indexOf('备考') !== -1 ? '📌' : '✅'
      })
      this.setData({ type: type, title: conf.title, icon: conf.icon, subtitle: conf.subtitle, certs: certs })
      return
    }

    // 岗位订阅页：选类目 + 选城市
    if (type === 'subscribe') {
      const sub = wx.getStorageSync('jobSubscriptions') || { cats: [], cities: [] }
      this.setData({
        type: type, title: conf.title, icon: conf.icon, subtitle: conf.subtitle,
        cats: SUB_CATS.map(function (v) { return { v: v, on: sub.cats.indexOf(v) !== -1 } }),
        cities: SUB_CITIES.map(function (v) { return { v: v, on: sub.cities.indexOf(v) !== -1 } }),
        subed: sub.cats.length > 0 || sub.cities.length > 0
      })
      return
    }

    // 简历详情页（招聘者查看收到的简历）
    if (type === 'resumeView') {
      const app = wx.getStorageSync('viewingApp') || { job: {}, timeStr: '', status: '已投递' }
      const intention = wx.getStorageSync('myIntention') || { posts: [], cities: [], types: [] }
      const certs = (wx.getStorageSync('myCerts') || DEFAULT_CERTS).map(function (c) {
        return (c.icon || '✅') + ' ' + c.name + ' —— ' + c.status
      })
      const intentLines = []
      if (intention.posts && intention.posts.length) intentLines.push('期望岗位：' + intention.posts.join('、'))
      if (intention.cities && intention.cities.length) intentLines.push('期望城市：' + intention.cities.join('、'))
      if (intention.types && intention.types.length) intentLines.push('求职类型：' + intention.types.join('、'))
      const job = app.job || {}
      this._rvApp = app
      this.setData({
        type: type, title: '简历详情', icon: '/images/ic-doc.png', subtitle: '',
        rvStatus: app.status || '已投递',
        rvCanEdit: !!app._id,
        rvAppLines: [
          job.title + (job.salary ? ' · ' + job.salary : ''),
          job.company ? '投递给：' + job.company : '',
          (app.timeStr ? '投递时间：' + app.timeStr : '') + (app.status ? ' · ' + app.status : '')
        ].filter(Boolean),
        rvIntent: intentLines,
        rvCerts: certs,
        rvIntro: getIntro()
      })
      wx.setNavigationBarTitle({ title: '简历详情' })
      return
    }

    // 求职意向页：三组点选 + 保存
    if (type === 'intention') {
      const saved = wx.getStorageSync('myIntention') || { posts: [], cities: [], types: [] }
      const mark = function (list, savedArr) {
        return list.map(function (v) { return { v: v, on: savedArr.indexOf(v) !== -1 } })
      }
      this.setData({
        type: type, title: conf.title, icon: conf.icon, subtitle: conf.subtitle,
        intPosts: mark(INT_POSTS, saved.posts || []),
        intCities: mark(INT_CITIES, saved.cities || []),
        intTypes: mark(INT_TYPES, saved.types || []),
        intSaved: (saved.posts || []).length > 0
      })
      return
    }

    // 公司主页：云优先拉该公司全部在招岗位
    if (type === 'company' && options.name) {
      const name = decodeURIComponent(options.name)
      const that = this
      this.setData({
        type: 'company', title: name,
        companyLogo: data.LOGO_MAP[name] || '/images/ic-briefcase.png',
        companyIntro: data.getCompanyIntro(name) || '专注软件与信息技术的用人企业，欢迎投递在招岗位。',
        companyJobs: []
      })
      wx.setNavigationBarTitle({ title: name })
      cloudDB.fetchJobs(function (all) {
        const jobs = all.filter(function (j) {
          return j.company === name || j.companyFull === name
        })
        that.setData({
          subtitle: jobs.length + ' 个在招岗位',
          companyJobs: jobs.map(function (j) {
            return {
              id: j.id,
              title: j.title,
              salary: j.salary,
              meta: (j.location || j.city || '') + ' · ' + (j.degree || '不限') + ' · ' + (j.category || ''),
              tags: j.tags || []
            }
          })
        })
      })
      return
    }

    // 聊天：微信风格真实聊天界面（会话按 session 区分，消息云端互通）
    if (type === 'chat') {
      const chatName = decodeURIComponent(options.name || (options.role === 'recruiter' ? '求职者' : 'HR'))
      const role = options.role === 'recruiter' ? 'recruiter' : 'seeker'
      // 会话 key：由调用方传入，保证「同一个人 ↔ 同一家公司」在两端是同一个会话
      // 规则（两端必须一模一样）：
      //   求职者 ↔ 某公司        → 'chat-公司名'
      //   招聘者 ↔ 演示人才(陈/李/王) → 'chat-talent-姓名'
      let session = options.session ? decodeURIComponent(options.session) : ''
      if (!session) {
        if (role === 'recruiter') {
          if (options.talent) {
            session = 'chat-talent-' + decodeURIComponent(options.talent)
          } else {
            const app = wx.getStorageSync('viewingApp') || {}
            const company = (options.company && decodeURIComponent(options.company)) ||
              (app.job && app.job.company) ||
              chatName.replace(/（.*$/, '').replace(/\s*·\s*HR$/i, '').trim()
            // 公司名必须兜底，否则会出现「chat-」这种空会话 → 标题「未知公司 · HR」+ 点进去空白
            session = 'chat-' + cloudDB.safeCompany({ company: company })
          }
        } else {
          // 求职者端：chatName 形如「远航网络 · HR」，去掉后缀作为公司会话
          const company = chatName.replace(/\s*·\s*HR$/i, '').replace(/（.*$/, '').trim()
          session = 'chat-' + cloudDB.safeCompany({ company: company })
        }
      }
      this._session = session
      // 对方头像：求职者视角=公司 logo；招聘者视角=对方头像（按名字匹配人才）
      let chatAvatar = role === 'recruiter' ? '/images/avatar-me.png' : '/images/avatar-hr.png'
      if (role === 'recruiter') {
        data.TALENTS.forEach(function (t) {
          if (chatName.indexOf(t.name) !== -1) chatAvatar = t.avatar
        })
      } else {
        Object.keys(data.LOGO_MAP).forEach(function (co) {
          if (chatName.indexOf(co) !== -1) chatAvatar = data.LOGO_MAP[co]
        })
      }
      // 【关键改动】聊天记录一律以「云端为准」，本机缓存只做「首屏占位」，不做权威源。
      // 原因：以前是「本机缓存先渲染 + 云端只做合并（只增不减）」，
      //   所以用户清空云端后，本机缓存里的旧消息照样显示出来 —— 清了个寂寞。
      // 现在的规则：
      //   1) 本机缓存可以立刻显示（避免白屏、避免等网络时页面空着）
      //   2) 但云端一旦返回（即使是空列表），就用云端结果整体覆盖本机缓存
      //   3) 演示人才会话（chat-talent-）例外：那是预置剧本，不外同步
      const key = chatKey(session)
      const isTalentSession = session.indexOf('chat-talent-') === 0
      let msgs = []
      if (isTalentSession) {
        // 演示人才：用预置对话，本机没有就种一份
        const cache = wx.getStorageSync(key)
        const seed = data.DEMO_CHAT_HISTORY[session.replace('chat-talent-', '')] || null
        if (cache && cache.length) {
          msgs = cache
        } else if (seed) {
          msgs = seed.map(function (m, i) {
            return { id: 'seed-' + session + '-' + i, from: m.me ? 'recruiter' : 'seeker', text: m.text, time: fmtHM(m.ts), ts: m.ts }
          })
          wx.setStorageSync(key, msgs)
        }
      } else {
        // 真实会话：本机缓存只当首屏占位，随后会被云端结果覆盖
        const cache = wx.getStorageSync(key)
        msgs = Array.isArray(cache) ? cache : []
      }
      // 统一按「当前身份」渲染气泡方向：from 与我的身份一致 → 显示在右侧
      const myFrom = role === 'recruiter' ? 'recruiter' : 'seeker'
      msgs = msgs.map(function (m) {
        m.me = (m.from || 'seeker') === myFrom
        return m
      })
      this._myFrom = myFrom
      this.setData({
        type: 'chat',
        chatName: chatName,
        chatAvatar: chatAvatar,
        chatRole: role,
        chatMsgs: msgs,
        chatInput: ''
      })
      wx.setNavigationBarTitle({ title: chatName })
      // 进来的瞬间标记这个会话已读
      cloudDB.markSessionRead(session, myFrom)
      // 渲染后滚到最新一条
      const that2 = this
      setTimeout(function () {
        that2.setData({ scrollInto: 'msg-' + (that2.data.chatMsgs.length - 1) })
      }, 300)
      // 云端为准：云端返回后整体覆盖（云端为空就是空，不再和本机缓存求并集）
      cloudDB.fetchChatMsgs(function (list, ok) {
        if (!ok) return
        const cloudMsgs = list.filter(function (d) { return d.session === session }).map(function (d) {
          const m = d.msg || {}
          return {
            id: m.mid || d.mid || ('c' + d.ts), from: d.from, me: d.from === myFrom,
            text: m.text, type: m.type, resume: m.resume, invite: m.invite, time: m.time || fmtHM(d.ts), ts: d.ts
          }
        }).filter(function (m) {
          // 旧版把状态通知写成 type:'system' 塞进聊天流，看起来像有人说话，很不专业
          // 现在统一改为「底部一行小字」，这些历史灰条一律不再显示
          if (m.type === 'system') return false
          return m.text || m.type === 'resume' || m.type === 'invite'
        })
        // 云端为准：直接用云端这一份整体覆盖（之前是 local.concat 求并集，
        // 导致本机残留的旧消息永远删不掉，用户「清空后点进去还在」就是这个原因）
        that2.applyMsgs(cloudMsgs, true)
        // 覆盖后把本机缓存同步成云端的版本，下次冷启动首屏也是干净的
        try { wx.setStorageSync(key, that2.data.chatMsgs) } catch (e) {}
      })
      // 投递后「继续沟通」进来：自动把投递的简历发到会话里（对方也能看到）
      if (options.autoResume === '1') {
        const hasResume = msgs.some(function (m) { return m.type === 'resume' })
        if (!hasResume) {
          const jobTitle = decodeURIComponent(options.job || '岗位')
          setTimeout(function () {
            that2.pushLocalMsg({ text: '您好！我投递了「' + jobTitle + '」的岗位，想跟进一下进度～' })
          }, 500)
          setTimeout(function () {
            that2._doSendResume(true)
          }, 1400)
        }
      }
      // 从人才库直接点「邀约面试」进来：自动弹出邀约确认
      if (options.invite === '1') {
        setTimeout(function () { that2.inviteInterview() }, 400)
      }
      // 投递后自动发简历，但真实对话不代对方回复
      return
    }

    // 人才完整简历页（招聘者查看推荐人才）
    if (type === 'talentResume') {
      const t = data.TALENTS[Number(options.index) || 0] || data.TALENTS[0]
      this.setData({
        type: 'talentResume',
        talent: t
      })
      wx.setNavigationBarTitle({ title: t.name + ' · 简历' })
      return
    }

    // 个人介绍页（原「我的简历」文本页升级而来）
    if (type === 'intro') {
      const saved = getIntro()
      this.setData({ type: type, title: conf.title, icon: conf.icon, subtitle: conf.subtitle, introText: saved })
      return
    }

    // 完整简历编辑页（原「技能证书」升级而来）
    if (type === 'resumeEdit') {
      const f = wx.getStorageSync('myResumeFull') || DEFAULT_RESUME_FULL
      const projects = (f.projects || []).map(function (p, i) {
        return { _k: i, name: p.name, desc: p.desc }
      })
      const certs = (wx.getStorageSync('myCerts') || DEFAULT_CERTS).slice()
      certs.forEach(function (c) {
        c.icon = (c.status || '').indexOf('备考') !== -1 ? '📌' : '✅'
      })
      this.setData({
        type: type, title: conf.title, icon: conf.icon, subtitle: conf.subtitle,
        rf: f, rfSkills: f.skills || '', rfProjects: projects, certs: certs
      })
      return
    }

    this.setData({
      type: type, title: conf.title, icon: conf.icon,
      subtitle: conf.subtitle, paragraphs: conf.paragraphs
    })
  },

  // 从云端拉全量职位，再按收藏/投递的 id 过滤（onShow 也会调用，取消收藏返回后立刻消失）
  loadList: function () {
    const that = this
    const records = wx.getStorageSync('myJobRecords') || {}
    const ids = records[this._listType] || []
    cloudDB.fetchJobs(function (all) {
      let listJobs = ids.map(function (id) {
        return all.filter(function (j) { return String(j.id) === String(id) })[0]
      }).filter(Boolean)
      // 已投递：补上云端实时状态，让招聘者端改的状态这里能立刻看到
      if (that._listType === 'applied') {
        cloudDB.fetchAppliedStatus(ids, function (statusMap, ok) {
          if (ok) {
            listJobs = listJobs.map(function (j) {
              const a = statusMap[String(j.id)]
              j.applyStatus = a ? (a.status || '已投递') : '已投递'
              return j
            })
          }
          that.setData({ listJobs: listJobs, showStatus: that._listType === 'applied' })
        })
      } else {
        that.setData({ listJobs: listJobs, showStatus: false })
      }
    })
  },

  onShow: function () {
    if (this.data.type === 'list') this.loadList()
    if (this.data.type === 'interview') this.loadInterviews()
    if (this.data.type === 'chat') {
      this.syncChat()
      // 停在聊天页也要能实时收到对方消息 → 每 3 秒拉一次
      const that = this
      if (this._chatPoll) clearInterval(this._chatPoll)
      this._chatPoll = setInterval(function () { that.syncChat() }, 3000)
    }
  },

  onHide: function () {
    if (this._chatPoll) { clearInterval(this._chatPoll); this._chatPoll = null }
  },

  onUnload: function () {
    if (this._chatPoll) { clearInterval(this._chatPoll); this._chatPoll = null }
  },

  // 聊天页每次回到前台都拉一次云端，保证对面发来的消息能立刻看到
  syncChat: function () {
    const that = this
    const session = this._session
    if (!session) return
    const myFrom = this.data.chatRole === 'recruiter' ? 'recruiter' : 'seeker'
    cloudDB.fetchChatMsgs(function (list, ok) {
      if (!ok) return
      const cloudMsgs = list.filter(function (d) { return d.session === session }).map(function (d) {
        const m = d.msg || {}
        return {
          id: m.mid || d.mid || ('c' + d.ts), from: d.from, me: d.from === myFrom,
          text: m.text, type: m.type, resume: m.resume, invite: m.invite, time: m.time || fmtHM(d.ts), ts: d.ts
        }
      }).filter(function (m) {
          // 旧版把状态通知写成 type:'system' 塞进聊天流，看起来像有人说话，很不专业
          // 现在统一改为「底部一行小字」，这些历史灰条一律不再显示
          if (m.type === 'system') return false
          return m.text || m.type === 'resume' || m.type === 'invite'
        })
      // 【以云端为准】不再和内存里的旧数据求并集
      // 以前是 chatMsgs.concat(cloudMsgs)，只要本机（或页面内存）里有一条云端没有的旧消息，
      // 它就会永远挂着 —— 用户清空后仍能看到历史，就是这么来的。
      that.applyMsgs(cloudMsgs)
      // 把云端版本回写到本机缓存，保持两处一致
      try { wx.setStorageSync(chatKey(session), that.data.chatMsgs) } catch (e) {}
      // 页面开着就视为已读
      cloudDB.markSessionRead(session, myFrom)
    })
    // 同步「底部状态小字」：只有求职者视角才显示（求职者要知道自己简历到哪一步了）
    this.syncStatusTrail()
  },

  // 聊天框底部那行小字：简历走到哪一步了
  // 设计要求：不要独立气泡、不要灰条，只要底部一行极淡的小字
  syncStatusTrail: function () {
    const that = this
    if (this.data.chatRole === 'recruiter') { this.setData({ statusLine: '' }); return }
    cloudDB.fetchApplications(function (apps, ok) {
      if (!ok || !apps || !apps.length) return
      const session = that._session || ''
      const company = session.replace(/^chat-/, '')
      // 找到这个会话对应的投递（按公司匹配；匹配不到就用最新一条）
      const mine = apps.filter(function (a) { return a.company === company })[0]
      if (!mine) { that.setData({ statusLine: '' }); return }
      const trail = cloudDB.buildStatusTrail(mine)
      if (!trail.length) { that.setData({ statusLine: '' }); return }
      const lastOne = trail[trail.length - 1]
      that.setData({ statusLine: lastOne.text })
    })
  },

  // 【唯一】合并消息入口：按 id 去重（同一条消息本地一份 + 云端一份也只显示一次）
  // 【关键】只有「真的来了新消息」才滚动到底。
  //   以前每次都把 scrollInto 指向最后一条，3 秒轮询一刷新就自动跳到底，
  //   用户往上翻看历史时会被强行拽回来（用户实测：划到上面四五秒就自己掉下去）。
  applyMsgs: function (list, forceScroll) {
    const myFrom = this.data.chatRole === 'recruiter' ? 'recruiter' : 'seeker'
    const map = {}
    const order = []
    list.forEach(function (m) {
      const id = m.id || ('t' + (m.ts || 0) + '_' + (m.text || '').slice(0, 8))
      if (map[id]) return
      // 返回新对象，不修改传入的原对象（避免同一份数据在两个身份视角下互相污染）
      const item = Object.assign({}, m, { id: id, me: (m.from || 'seeker') === myFrom })
      map[id] = item
      order.push(item)
    })
    order.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0) })

    const prevCount = (this.data.chatMsgs || []).length
    const patch = { chatMsgs: order }

    // 判定要不要滚到底：
    //   forceScroll  = 我自己刚发了消息 / 首次进入 → 必须到底
    //   新消息比原来多  = 对面来消息了 → 只有用户本来就贴着底部时才跟随
    //   否则不动（保持用户当前浏览位置）
    // 注意：清空云端后 order 可能变成 0 条，此时不要下发 scrollInto（空列表没有可滚的目标）
    if (order.length && (forceScroll || (prevCount === 0 && order.length > 0))) {
      patch.scrollInto = 'msg-' + (order.length - 1)
    } else if (order.length && order.length > prevCount && this._nearBottom) {
      patch.scrollInto = 'msg-' + (order.length - 1)
    }

    this.setData(patch)
    // scroll-into-view 是「值变了才生效」的指令，用完要清空，
    // 否则下一次同一条消息不会再次触发滚动
    if (patch.scrollInto) {
      const that = this
      setTimeout(function () { that.setData({ scrollInto: '' }) }, 400)
    }
  },

  // 记录用户是否贴着底部（往上翻历史时为 false，避免被轮询拽回底部）
  onChatScroll: function (e) {
    const d = e.detail || {}
    const st = d.scrollTop || 0
    const h = d.scrollHeight || 0
    const t = d.scrollTop + (d.clientHeight || 0)
    this._nearBottom = (h - t) < 120
  },

  // ========== 个人介绍：编辑 / 保存 ==========
  onIntroInput: function (e) {
    this.setData({ introText: e.detail.value })
  },

  saveIntro: function () {
    wx.setStorageSync('myIntro', this.data.introText)
    wx.showToast({ title: '个人介绍已保存', icon: 'success' })
  },

  // ========== 完整简历：字段编辑 / 项目经历增删 / 保存 ==========
  onRfInput: function (e) {
    const rf = this.data.rf
    rf[e.currentTarget.dataset.key] = e.detail.value
    this.setData({ rf: rf })
  },

  onRfSkills: function (e) {
    this.setData({ rfSkills: e.detail.value })
  },

  onProjName: function (e) {
    const i = Number(e.currentTarget.dataset.index)
    const arr = this.data.rfProjects
    arr[i].name = e.detail.value
    this.setData({ rfProjects: arr })
  },

  onProjDesc: function (e) {
    const i = Number(e.currentTarget.dataset.index)
    const arr = this.data.rfProjects
    arr[i].desc = e.detail.value
    this.setData({ rfProjects: arr })
  },

  addProject: function () {
    const arr = this.data.rfProjects
    arr.push({ _k: Date.now(), name: '', desc: '' })
    this.setData({ rfProjects: arr })
  },

  delProject: function (e) {
    const i = Number(e.currentTarget.dataset.index)
    const arr = this.data.rfProjects
    arr.splice(i, 1)
    this.setData({ rfProjects: arr })
  },

  saveResumeFull: function () {
    const rf = this.data.rf
    rf.skills = this.data.rfSkills.trim()
    rf.projects = this.data.rfProjects
      .filter(function (p) { return p.name || p.desc })
      .map(function (p) { return { name: p.name, desc: p.desc } })
    wx.setStorageSync('myResumeFull', rf)
    this.setData({ rf: rf })
    wx.showToast({ title: '简历已保存', icon: 'success' })
  },

  // ========== 面试安排：从云端投递记录算日程 ==========
  // 状态「邀约面试 / 已录用」= 有一条真实面试安排，其余只提示进度
  loadInterviews: function () {
    const that = this
    cloudDB.fetchApplications(function (apps, ok) {
      const invited = (apps || []).filter(function (a) {
        return a.status === '邀约面试' || a.status === '已录用'
      })
      const list = invited.map(function (a, i) {
        // 邀约后次日 10:00 作为面试时间（练习数据：状态时间 + 1 天）
        const base = a.statusTime || a.applyTime || Date.now()
        const t = new Date(base + 24 * 60 * 60 * 1000)
        t.setHours(10, 0, 0, 0)
        const p = function (n) { return (n < 10 ? '0' : '') + n }
        const dateStr = p(t.getMonth() + 1) + ' 月 ' + p(t.getDate()) + ' 日 · 周' + '日一二三四五六'.charAt(t.getDay())
        return {
          id: a._id || i,
          title: a.title || '岗位',
          company: a.company || '招聘企业',
          logo: '/images/ic-briefcase.png',
          date: dateStr,
          time: '10:00',
          status: a.status,
          place: (a.city || '') + ' · ' + (a.company || '') + ' 办公区',
          note: a.status === '已录用' ? '已通过面试，等待入职安排' : '请提前 10 分钟到场面谈，可线上视频'
        }
      })
      that.setData({ ivList: list, ivUpcoming: list.length, ivPast: 0 })
    })
  },

  // ========== 证书：添加 / 删除 ==========
  onCertInput: function (e) {
    this.setData({ certInput: e.detail.value })
  },

  addCert: function () {
    const name = this.data.certInput.trim()
    if (!name) { wx.showToast({ title: '先填证书名称', icon: 'none' }); return }
    const status = name.indexOf('备考') !== -1 ? '备考中' : '已通过'
    const certs = this.data.certs.concat([{ name: name, status: status, icon: status === '备考中' ? '📌' : '✅' }])
    wx.setStorageSync('myCerts', certs)
    this.setData({ certs: certs, certInput: '' })
    wx.showToast({ title: '已添加', icon: 'success' })
  },

  delCert: function (e) {
    const index = e.currentTarget.dataset.index
    const certs = this.data.certs.slice()
    certs.splice(index, 1)
    wx.setStorageSync('myCerts', certs)
    this.setData({ certs: certs })
    wx.showToast({ title: '已删除', icon: 'none' })
  },

  // ========== 岗位订阅：选类目 / 选城市 / 保存 ==========
  toggleCat: function (e) {
    const v = e.currentTarget.dataset.v
    this.setData({ cats: this.data.cats.map(function (c) { if (c.v === v) c.on = !c.on; return c }) })
  },

  toggleCity: function (e) {
    const v = e.currentTarget.dataset.v
    this.setData({ cities: this.data.cities.map(function (c) { if (c.v === v) c.on = !c.on; return c }) })
  },

  saveSubscribe: function () {
    const cats = this.data.cats.filter(function (c) { return c.on }).map(function (c) { return c.v })
    const cities = this.data.cities.filter(function (c) { return c.on }).map(function (c) { return c.v })
    if (!cats.length && !cities.length) {
      wx.showToast({ title: '至少选一个方向或城市', icon: 'none' })
      return
    }
    wx.setStorageSync('jobSubscriptions', { cats: cats, cities: cities })
    this.setData({ subed: true })
    wx.showToast({ title: '订阅成功', icon: 'success' })
  },

  // ========== 求职意向：点选 / 保存 ==========
  toggleIntPost: function (e) {
    const v = e.currentTarget.dataset.v
    this.setData({ intPosts: this.data.intPosts.map(function (c) { if (c.v === v) c.on = !c.on; return c }) })
  },

  toggleIntCity: function (e) {
    const v = e.currentTarget.dataset.v
    this.setData({ intCities: this.data.intCities.map(function (c) { if (c.v === v) c.on = !c.on; return c }) })
  },

  toggleIntType: function (e) {
    const v = e.currentTarget.dataset.v
    this.setData({ intTypes: this.data.intTypes.map(function (c) { if (c.v === v) c.on = !c.on; return c }) })
  },

  saveIntention: function () {
    const posts = this.data.intPosts.filter(function (c) { return c.on }).map(function (c) { return c.v })
    const cities = this.data.intCities.filter(function (c) { return c.on }).map(function (c) { return c.v })
    const types = this.data.intTypes.filter(function (c) { return c.on }).map(function (c) { return c.v })
    if (!posts.length) {
      wx.showToast({ title: '至少选一个期望岗位', icon: 'none' })
      return
    }
    wx.setStorageSync('myIntention', { posts: posts, cities: cities, types: types })
    this.setData({ intSaved: true })
    wx.showToast({ title: '求职意向已保存', icon: 'success' })
  },

  onChatInput: function (e) {
    this.setData({ chatInput: e.detail.value })
  },

  // 统一入队一条我的消息：本机先显示 → 写云端（让对方身份也能收到）
  // 用全局唯一的 mid 当 id，本地和云端是同一条记录，合并时按 id 去重不会重复
  pushLocalMsg: function (partial) {
    const key = chatKey(this._session)
    const myFrom = this.data.chatRole === 'recruiter' ? 'recruiter' : 'seeker'
    const mid = 'm' + Date.now() + '_' + Math.random().toString(36).slice(2, 8)
    const msg = {
      id: mid, mid: mid, me: true,
      from: myFrom, time: fmtHM(Date.now()), ts: Date.now()
    }
    Object.keys(partial).forEach(function (k) { msg[k] = partial[k] })
    this.applyMsgs(this.data.chatMsgs.concat([msg]), true)
    wx.setStorageSync(key, this.data.chatMsgs)
    cloudDB.sendChatMsg(this._session, myFrom,
      { mid: mid, text: msg.text, type: msg.type, resume: msg.resume, invite: msg.invite, time: msg.time })
    return this.data.chatMsgs
  },

  // 是否该对这条会话做「模拟回复」
  // 只有「招聘者主动去聊演示人才（陈/李/王）」才自动回，因为对方不是真人身份
  // 林晓是用户自己在操控的身份 —— 绝不能再冒出一句「林晓说的话」，否则用户没法自己回
  shouldAutoReply: function () {
    return this.data.chatRole === 'recruiter' && this._session.indexOf('chat-talent-') === 0
  },

  // 发送消息：真实对话就只发我这一条；演示人才会话才延迟模拟一句对方回复
  sendChat: function () {
    const text = this.data.chatInput.trim()
    if (!text) return
    const that = this
    this.pushLocalMsg({ text: text })
    this.setData({ chatInput: '' })
    if (!this.shouldAutoReply()) return   // 真实身份对话：不代对方说话
    setTimeout(function () {
      const reply = {
        from: 'seeker',
        text: pickReply(CAND_REPLIES, text),
        time: fmtHM(Date.now()), ts: Date.now()
      }
      // 模拟回复也走 pushLocalMsg（from 指定为 seeker，并以对方视角落云端）
      that._pushRemoteMsg(reply)
    }, 1800 + Math.random() * 1200)
  },

  // 插入一条「对方发来的」消息（仅用于演示人才会话的模拟回复）
  _pushRemoteMsg: function (partial) {
    const myFrom = this.data.chatRole === 'recruiter' ? 'recruiter' : 'seeker'
    const mid = 'm' + Date.now() + '_' + Math.random().toString(36).slice(2, 8)
    const msg = { id: mid, mid: mid, from: partial.from, me: partial.from === myFrom,
      time: partial.time || fmtHM(Date.now()), ts: partial.ts || Date.now() }
    Object.keys(partial).forEach(function (k) { msg[k] = partial[k] })
    this.applyMsgs(this.data.chatMsgs.concat([msg]), true)
    wx.setStorageSync(chatKey(this._session), this.data.chatMsgs)
    cloudDB.sendChatMsg(this._session, msg.from,
      { mid: mid, text: msg.text, type: msg.type, time: msg.time })
  },

  // 一键发送完整简历（求职者视角）：先弹确认框，发出「我的简历」+ 末尾个人介绍
  sendResume: function () {
    const that = this
    wx.showModal({
      title: '发送简历',
      content: '将把「我的简历」完整发给对方（末尾附你的个人介绍），确认发送吗？',
      confirmText: '发送',
      success: function (res) {
        if (res.confirm) that._doSendResume(true)
      }
    })
  },

  // 从「我的简历」(myResumeFull) + 「个人介绍」(myIntro) 组装简历卡片
  buildResumeCard: function () {
    const f = this.data.rf && this.data.rf.name ? this.data.rf : (wx.getStorageSync('myResumeFull') || DEFAULT_RESUME_FULL)
    const certs = (wx.getStorageSync('myCerts') || DEFAULT_CERTS).map(function (c) {
      return (c.status || '').indexOf('备考') !== -1 ? c.name + '（备考中）' : c.name
    })
    const skillsRaw = typeof f.skills === 'string' ? f.skills : (f.skills || []).join(' ')
    const skills = skillsRaw.split(/\s+/).filter(Boolean)
    return {
      name: f.name,
      base: f.age + '岁 · ' + f.gender + ' · 本科',
      school: f.school,
      major: f.major + ' · ' + f.gradYear,
      phone: f.phone, email: f.email, expect: f.expect,
      skills: skills, certs: certs,
      projects: f.projects || [],
      intro: getIntro()
    }
  },

  // silent=true 直接发（投递后自动发 / 已确认过）；否则先弹确认框
  _doSendResume: function (silent) {
    const that = this
    if (!silent) {
      wx.showModal({
        title: '发送简历',
        content: '将把「我的简历」完整发给对方（末尾附你的个人介绍），确认发送吗？',
        confirmText: '发送',
        success: function (res) {
          if (res.confirm) that._doSendResume(true)
        }
      })
      return
    }
    const card = this.buildResumeCard()
    this.pushLocalMsg({ type: 'resume', resume: card })
    // 只有演示人才会话才模拟回复；真实对话绝不代对方说话
    if (this.shouldAutoReply()) {
      setTimeout(function () {
        that._pushRemoteMsg({ from: 'seeker', text: pickReply(CAND_REPLIES, '简历') })
      }, 1800 + Math.random() * 1500)
    }
  },

  // 招聘者「一键邀约面试」：发出邀约卡片到会话，并把投递状态推进到「邀约面试」
  inviteInterview: function () {
    const that = this
    const app = wx.getStorageSync('viewingApp') || {}
    const myCompany = wx.getStorageSync('recruiterCompany') || ''
    const company = (app.job && app.job.company) || myCompany || '本公司'
    const jobTitle = (app.job && app.job.title) || '岗位'
    // 面试时间：明天 10:00
    const t = new Date(Date.now() + 24 * 60 * 60 * 1000)
    t.setHours(10, 0, 0, 0)
    const p = function (n) { return (n < 10 ? '0' : '') + n }
    const dateStr = (t.getMonth() + 1) + ' 月 ' + t.getDate() + ' 日 ' + p(t.getHours()) + ':00'
    wx.showModal({
      title: '发送面试邀约',
      content: '向 ' + this.data.chatName + ' 发出「' + jobTitle + '」的面试邀约，时间是明天 ' + dateStr + '，确认吗？',
      confirmText: '发送邀约',
      success: function (res) {
        if (!res.confirm) return
        that.pushLocalMsg({
          type: 'invite',
          invite: { job: jobTitle, company: company, date: dateStr, place: company + ' 办公区' }
        })
        // 对面收到：求职者会在「面试安排」和「消息-面试」看到；同时投递状态推进 + 写通知
        if (app._id) {
          cloudDB.setApplicationStatus(app, '邀约面试', function () {})
        }
        // 演示人才会话才模拟一句收到；真实对话不代对方说话
        if (that.shouldAutoReply()) {
          setTimeout(function () {
            that._pushRemoteMsg({ from: 'seeker', text: '收到面试邀约，谢谢！我会准时参加的～' })
          }, 1500)
        }
        wx.showToast({ title: '邀约已发送', icon: 'success' })
      }
    })
  },

  // 招聘者：人才简历页「立即沟通」→ 进入与对方的聊天框
  goChatTalent: function () {
    const t = this.data.talent
    if (!t) return
    // 演示人才：一人一个独立会话，绝不和「林晓投的那家公司」串台
    wx.navigateTo({
      url: '/pages/content/content?type=chat&role=recruiter&name=' + encodeURIComponent(t.name) +
        '&session=' + encodeURIComponent('chat-talent-' + t.name)
    })
  },

  // 招聘者：投递简历详情「立即沟通」→ 进入与该求职者的会话（对应求职者投的那家公司）
  goChatApplicant: function () {
    const app = wx.getStorageSync('viewingApp') || {}
    const company = cloudDB.safeCompany({
      company: (app.job && app.job.company) || app.company
    })
    // 必须显式传 session，否则会话全靠猜
    wx.navigateTo({
      url: '/pages/content/content?type=chat&role=recruiter&name=' + encodeURIComponent('林晓') +
        '&session=' + encodeURIComponent('chat-' + company) +
        '&company=' + encodeURIComponent(company)
    })
  },

  // 简历详情页里推进投递状态（和人才库里的状态标签同一套逻辑，都会实时通知求职者）
  setRvStatus: function (e) {
    const that = this
    const newStatus = e.currentTarget.dataset.status
    const app = this._rvApp || wx.getStorageSync('viewingApp') || {}
    if (!newStatus || newStatus === this.data.rvStatus) return
    if (!app._id) {
      wx.showToast({ title: '这条投递记录缺少 ID，无法更新', icon: 'none' })
      return
    }
    wx.showLoading({ title: '更新中…' })
    cloudDB.setApplicationStatus(app, newStatus, function (ok) {
      wx.hideLoading()
      if (!ok) {
        wx.showModal({
          title: '更新失败',
          content: '可能是云数据库权限限制：请把 application 集合和 notice 集合权限都改为「所有用户可读写」后重试。',
          showCancel: false
        })
        return
      }
      app.status = newStatus
      app.statusTime = Date.now()
      wx.setStorageSync('viewingApp', app)
      that.setData({
        rvStatus: newStatus,
        rvAppLines: [
          (app.job && app.job.title ? app.job.title : '') + (app.job && app.job.salary ? ' · ' + app.job.salary : ''),
          app.job && app.job.company ? '投递给：' + app.job.company : '',
          (app.timeStr ? '投递时间：' + app.timeStr : '') + ' · ' + newStatus
        ].filter(Boolean)
      })
      wx.showToast({ title: '已更新为「' + newStatus + '」', icon: 'none' })
    })
  },

  goDetail: function (e) {
    wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id })
  }
})
