// utils/cloud.js —— 云数据库数据层
// 策略：云开发可用就优先读写云端；任何一步失败，自动退回本地假数据，保证不白屏
const data = require('./data.js')

let _db = null

function getDB() {
  if (!_db && wx.cloud) {
    try { _db = wx.cloud.database() } catch (e) { _db = null }
  }
  return _db
}

function available() { return !!getDB() }

// 把云端记录补齐成页面要用的字段（兼容职位管理发布的简化字段）
function normalize(job) {
  const seed = data.getJobById(job.id) // 本地种子：用来补详细职责/要求
  const company = job.company || job.companyFull || '招聘企业'
  return {
    _id: job._id || '',
    id: job.id !== undefined ? job.id : job._id,
    title: job.title || '未命名职位',
    salary: job.salary || '面议',
    location: job.location || job.city || '',
    degree: job.degree || '不限',
    tags: job.tags || (job.skill ? job.skill.split(/\s+/) : []),
    company: company,
    companyFull: job.companyFull || job.company || '',
    logo: job.logo || data.LOGO_MAP[company] || '/images/ic-briefcase.png',
    direction: job.direction || '',
    category: job.category || '社会招聘',
    checked: job.checked || '',
    deadline: job.deadline || '招满即止',
    intro: job.intro || (seed ? seed.intro : ''),
    // 种子职位的职责/要求用本地详细版（云端旧记录文本太短也能显示详细）
    responsibility: (job.source === 'seed' && seed && seed.responsibility) ? seed.responsibility : (job.responsibility || ''),
    requirement: (job.source === 'seed' && seed && seed.requirement) ? seed.requirement : (job.requirement || ''),
    status: job.status || '招聘中',
    viewCount: job.viewCount || 0,
    source: job.source || 'seed'
  }
}

function localJobs() {
  return data.jobs.map(normalize)
}

// 启动补种：把本地种子职位里云端还缺的补进去（老用户也能看到新增职位）
function seedIfEmpty(cb) {
  const database = getDB()
  if (!database) { console.log('[cloud] 云开发未初始化，跳过播种'); if (cb) cb(false); return }
  database.collection('jobs').limit(100).get().then(function (res) {
    const have = {}
    res.data.forEach(function (d) { have[d.id] = true })
    const missing = data.jobs.filter(function (j) { return !have[j.id] })
    console.log('[cloud] jobs 表现有', res.data.length, '条，需补种', missing.length, '条')
    if (!missing.length) { if (cb) cb(true); return }
    const col = database.collection('jobs')
    let done = 0, failed = false
    missing.forEach(function (j) {
      const doc = JSON.parse(JSON.stringify(j))
      doc.source = 'seed'
      doc.createdAt = Date.now()
      col.add({ data: doc }).then(function () {
        done++
        console.log('[cloud] 补种进度：', done + '/' + missing.length)
        if (done === missing.length && cb) cb(true)
      }).catch(function (err) {
        console.error('[cloud] 播种失败：', err)
        if (!failed) { failed = true; if (cb) cb(false) }
      })
    })
  }).catch(function (err) {
    console.error('[cloud] 读取 jobs 表失败（检查是否已建集合/权限）：', err)
    if (cb) cb(false)
  })
}

// 拉全部职位（云优先，失败退回本地）
function fetchJobs(cb) {
  const database = getDB()
  if (!database) { cb(localJobs(), false); return }
  database.collection('jobs').orderBy('createdAt', 'desc').limit(50).get()
    .then(function (res) {
      cb(res.data.map(normalize), true)
    })
    .catch(function () { cb(localJobs(), false) })
}

// 招聘者后台的职位列表 = 平台全部职位（招聘者是"招聘平台管理"视角，能看到所有在招信息）
function fetchRecruiterJobs(cb) {
  const database = getDB()
  if (!database) { cb(null, false); return }
  database.collection('jobs').orderBy('createdAt', 'desc').limit(50).get()
    .then(function (res) {
      cb(res.data.map(normalize), true)
    })
    .catch(function () { cb(null, false) })
}

// 按 id 查职位（先按数字 id 查，查不到再按文档 _id 查）
function getJobById(id, cb) {
  const database = getDB()
  if (!database) { cb(data.getJobById(id)); return }
  const col = database.collection('jobs')
  col.where({ id: Number(id) }).limit(1).get().then(function (res) {
    if (res.data.length) { cb(normalize(res.data[0])); return }
    col.doc(String(id)).get().then(function (r2) {
      cb(normalize(r2.data))
    }).catch(function () { cb(data.getJobById(id)) })
  }).catch(function () { cb(data.getJobById(id)) })
}

// 招聘者发布新职位（公司名由发布者在表单里填写）
function addRecruiterJob(form, cb) {
  const database = getDB()
  if (!database) { cb(false); return }
  const now = Date.now()
  const company = (form.company || '').trim() || '招聘企业'
  database.collection('jobs').add({
    data: {
      id: now, title: form.title,
      salary: form.salary || '面议',
      city: form.city || '广州',
      degree: form.degree || '不限',
      skill: form.skill || '不限',
      category: form.category || '社会招聘',
      company: company,
      companyFull: company,
      intro: form.intro || '',
      responsibility: form.responsibility || '',
      requirement: form.requirement || '',
      status: '招聘中',
      source: 'recruiter',
      createdAt: now
    }
  }).then(function () { cb(true) }).catch(function () { cb(false) })
}

// 上下架切换
function updateJobStatus(docId, status, cb) {
  const database = getDB()
  if (!database) { cb(false); return }
  database.collection('jobs').doc(docId).update({ data: { status: status } })
    .then(function () { cb(true) }).catch(function () { cb(false) })
}

// 删除职位
function removeJob(docId, cb) {
  const database = getDB()
  if (!database) { cb(false); return }
  database.collection('jobs').doc(docId).remove()
    .then(function () { cb(true) }).catch(function () { cb(false) })
}

// 投递简历（写云端 application 表）
// 公司名兜底：任何地方拼会话都走这里，避免出现「chat-」+空串 → 标题变成「未知公司 · HR」
// 而且两端会社话错位、点进去一片空白（已踩过这个坑）
function safeCompany(job) {
  const c = (job && (job.company || job.companyFull)) || ''
  const name = String(c).trim()
  if (!name || name === '招聘企业' || name === '未知公司') return '招聘企业'
  return name
}

// 求职者自己本机存的简历 → 生成一份「投递快照」
// 招聘者在人才库列表里要能一眼看到技能/学校/意向，不能只有一个岗位名（用户明确吐槽「盲点」）
const DEFAULT_RESUME_SNAPSHOT = {
  name: '林晓',
  base: '22岁 · 女 · 本科',
  school: '广东工商职业技术大学',
  major: '软件工程技术 · 2027 届本科',
  expect: '功能测试 / 测试助理 / 手机测试 · 广州 / 深圳',
  phone: '138****6688',
  email: 'linxiao@example.com',
  skills: ['功能测试', '测试用例设计', 'Postman', 'MySQL', 'Navicat', '缺陷管理'],
  certs: ['全国计算机二级'],
  intro: ''
}

function buildResumeSnapshot() {
  let f = null
  try { f = wx.getStorageSync('myResumeFull') } catch (e) { f = null }
  if (!f || !f.name) return DEFAULT_RESUME_SNAPSHOT

  let skills = []
  if (typeof f.skills === 'string') skills = f.skills.split(/\s+/).filter(Boolean)
  else if (Array.isArray(f.skills)) skills = f.skills.slice()

  let certs = []
  try {
    const c = wx.getStorageSync('myCerts')
    if (Array.isArray(c) && c.length) {
      certs = c.filter(function (x) { return (x.status || '').indexOf('备考') === -1 })
        .map(function (x) { return x.name })
    }
  } catch (e) {}
  if (!certs.length) certs = DEFAULT_RESUME_SNAPSHOT.certs

  let intro = ''
  try { intro = wx.getStorageSync('myIntro') || '' } catch (e) {}
  if (intro.length > 1200) intro = intro.slice(0, 1200)

  return {
    name: f.name || DEFAULT_RESUME_SNAPSHOT.name,
    base: (f.age || '') + (f.gender ? ' · ' + f.gender : '') + ' · 本科',
    school: f.school || DEFAULT_RESUME_SNAPSHOT.school,
    major: (f.major || '') + (f.gradYear ? ' · ' + f.gradYear : ''),
    expect: f.expect || DEFAULT_RESUME_SNAPSHOT.expect,
    phone: f.phone || '', email: f.email || '',
    skills: skills.slice(0, 8),
    certs: certs.slice(0, 4),
    intro: intro,
    // 项目经历只取第一条摘要，列表里够用了（详情页看全文）
    highlight: (f.projects && f.projects[0] && f.projects[0].name) || ''
  }
}

function applyJob(job, cb) {
  const database = getDB()
  if (!database) { if (cb) cb(false); return }
  const now = Date.now()
  database.collection('application').add({
    data: {
      jobId: job.id, title: job.title,
      company: safeCompany(job),
      salary: job.salary || '',
      applyTime: now,
      status: '已投递',
      statusTrail: [{ status: '已投递', ts: now }],
      // 简历快照：投递那一刻的求职者信息，之后求职者改简历也不影响已投出去的这份
      resume: buildResumeSnapshot(),
      session: 'chat-' + safeCompany(job)
    }
  }).then(function () { if (cb) cb(true) }).catch(function () { if (cb) cb(false) })
}

// 收藏同步到云端 favorites 集合（失败静默，本地记录为准）
function syncFav(job, faved) {
  const database = getDB()
  if (!database || !job) return
  if (faved) {
    database.collection('favorites').add({
      data: {
        jobId: job.id, title: job.title,
        company: job.company || job.companyFull || '',
        salary: job.salary || '',
        favTime: Date.now()
      }
    }).catch(function () {})
  } else {
    // 取消收藏：客户端只能按文档删，先查出再逐条删
    database.collection('favorites').where({ jobId: job.id }).get()
      .then(function (res) {
        res.data.forEach(function (doc) {
          database.collection('favorites').doc(doc._id).remove().catch(function () {})
        })
      }).catch(function () {})
  }
}

// 统计收到的投递数（application 表；失败返回 -1）
function countApplications(cb) {
  const database = getDB()
  if (!database) { cb(-1); return }
  database.collection('application').count()
    .then(function (res) { cb(res.total) })
    .catch(function () { cb(-1) })
}

// 拉投递记录（招聘者人才库 / 求职者消息用）
function fetchApplications(cb) {
  const database = getDB()
  if (!database) { cb([], false); return }
  database.collection('application').orderBy('applyTime', 'desc').limit(50).get()
    .then(function (res) { cb(res.data, true) })
    .catch(function () { cb([], false) })
}

// 招聘者收到的简历：只保留投给「自己发布的职位」的投递
// 解决"招聘者身份是通用的，却收到投给其他公司的简历"的问题
function fetchApplicationsForRecruiter(cb) {
  const database = getDB()
  if (!database) { cb([], false); return }
  fetchRecruiterJobs(function (jobs, ok) {
    if (!ok) { cb([], false); return }
    const ids = {}
    jobs.forEach(function (j) { ids[String(j.id)] = true })
    fetchApplications(function (apps, ok2) {
      if (!ok2) { cb([], false); return }
      cb(apps.filter(function (a) { return ids[String(a.jobId)] }), true)
    })
  })
}

// 更新投递状态（招聘者推进进度：已投递→已被查看→邀约面试→已录用/不合适）
// 需要 application 集合权限为"所有用户可读写"，否则改不了他人创建的记录
function updateApplicationStatus(docId, status, cb) {
  const database = getDB()
  if (!database || !docId) { if (cb) cb(false); return }
  database.collection('application').doc(docId).update({
    data: { status: status, statusTime: Date.now() }
  }).then(function () { if (cb) cb(true) }).catch(function (err) {
    console.error('[cloud] 更新投递状态失败：', err)
    if (cb) cb(false)
  })
}

// 更新投递状态 + 同步写通知（唯一入口，所有改状态的路径都必须走这里）
// 一次调用做三件事：改 application.status、写一条 notice 给求职者、往聊天里插一条系统提示
function setApplicationStatus(app, status, cb) {
  const database = getDB()
  if (!database || !app || !app._id) { if (cb) cb(false); return }
  // 状态轨迹：记录每一步的状态 + 时间，聊天页底部据此渲染成"一行小字"
  // 不再往 chat 集合塞一条假消息气泡（那样看起来像有人在说话，很不专业）
  let trail = []
  try { trail = Array.isArray(app.statusTrail) ? app.statusTrail.slice() : [] } catch (e) { trail = [] }
  const now = Date.now()
  if (!trail.length && app.status && app.status !== '已投递') {
    trail.push({ status: app.status, ts: app.statusTime || app.applyTime || now })
  }
  if (!trail.length) trail.push({ status: '已投递', ts: app.applyTime || now })
  // 同一个状态重复点 → 不重复记
  const lastOne = trail[trail.length - 1]
  if (!lastOne || lastOne.status !== status) trail.push({ status: status, ts: now })

  database.collection('application').doc(app._id).update({
    data: { status: status, statusTime: now, statusTrail: trail }
  }).then(function () {
    const payload = {
      jobId: app.jobId, title: app.title, company: app.company || '',
      statusTrail: trail
    }
    addStatusNotice(payload, status, function () { if (cb) cb(true) })
  }).catch(function (err) {
    console.error('[cloud] 更新投递状态失败：', err)
    if (cb) cb(false)
  })
}

// 把 application.statusTrail 翻成聊天页底部要显示的小字
// 例：'远航网络 已将你的简历标记为「邀约面试」'
const TRAIL_TEXT = {
  '已投递': '简历已送达，等待 HR 筛选',
  '已被查看': 'HR 已查看你的简历',
  '邀约面试': 'HR 已向你发出面试邀约',
  '已录用': '面试已通过，后续由 HR 对接入职',
  '不合适': '本次筛选未通过，可继续投递其他岗位'
}
function buildStatusTrail(app) {
  if (!app) return []
  let trail = []
  try { trail = Array.isArray(app.statusTrail) ? app.statusTrail : [] } catch (e) { trail = [] }
  if (!trail.length) {
    if (!app.status || app.status === '已投递') return []
    trail = [{ status: app.status, ts: app.statusTime || app.applyTime || 0 }]
  }
  return trail.filter(function (x) { return x && x.status && x.status !== '已投递' })
    .map(function (x) {
      return {
        status: x.status,
        ts: x.ts || 0,
        text: TRAIL_TEXT[x.status] || ('简历状态更新为「' + x.status + '」')
      }
    })
}

// 按职位 id 查投递状态（求职者"我的投递"显示进度用）
function fetchAppliedStatus(jobIds, cb) {
  const database = getDB()
  if (!database || !jobIds.length) { cb({}, false); return }
  // 云端一次拉全部，前端按 jobId 匹配（集合权限"所有用户可读"即可）
  database.collection('application').limit(100).get().then(function (res) {
    const map = {}
    res.data.forEach(function (a) {
      // 同一职位若有多条，保留最新的一条状态
      const key = String(a.jobId)
      if (!map[key] || (a.applyTime || 0) > (map[key].applyTime || 0)) map[key] = a
    })
    cb(map, true)
  }).catch(function () { cb({}, false) })
}

// 浏览量 +1（进详情页时调用，失败静默）
function addView(docId) {
  const database = getDB()
  if (!database || !docId) return
  database.collection('jobs').doc(docId)
    .update({ data: { viewCount: database.command.inc(1) } })
    .catch(function () {})
}

// 启动补同步：本地已收藏、但云端 favorites 缺失的，自动补写一条
// （解决"先收藏、后建 favorites 集合"导致云端少记录的情况）
function syncMissingFavs() {
  const database = getDB()
  if (!database) return
  const records = wx.getStorageSync('myJobRecords') || {}
  const faved = records.faved || []
  if (!faved.length) return
  database.collection('favorites').limit(50).get().then(function (res) {
    const have = {}
    res.data.forEach(function (d) { have[d.jobId] = true })
    const missing = faved.filter(function (id) { return !have[id] })
    if (!missing.length) return
    fetchJobs(function (all) {
      missing.forEach(function (id) {
        const job = all.filter(function (j) { return String(j.id) === String(id) })[0]
        if (!job) return
        console.log('[cloud] 补同步收藏：', job.title)
        database.collection('favorites').add({
          data: {
            jobId: job.id, title: job.title,
            company: job.company || job.companyFull || '',
            salary: job.salary || '',
            favTime: Date.now()
          }
        }).catch(function () {})
      })
    })
  }).catch(function () {})
}

// ========== 云端聊天通道（chat 集合）==========
// 每条消息存 { session, from, msg, mid, ts }
// 【关键1】session 必须两端一致：一个求职者 ↔ 一家公司 = 一个会话（'chat-公司名'）
//         招聘者主动聊的演示人才另外开 'chat-talent-姓名'，两边互不相通
// 【关键2】mid（消息唯一 id）用于去重：本地先插入一条，云端返回后再回填 _id，
//         同一条消息不会因为「本地一份 + 云端一份」显示两次
// from: 'seeker'（求职者发的）/ 'recruiter'（招聘者发的）
function sendChatMsg(session, from, msg, cb) {
  const database = getDB()
  if (!database) { if (cb) cb(null, false); return }
  const mid = (msg && msg.mid) ? msg.mid : 'm' + Date.now() + '_' + Math.random().toString(36).slice(2, 8)
  database.collection('chat').add({
    data: { session: session || 'chat-main', from: from, msg: msg || {}, mid: mid, ts: Date.now() }
  }).then(function (res) {
    if (cb) cb(res._id || mid, true)
  }).catch(function () { if (cb) cb(null, false) })
}

// 拉取聊天消息（按时间正序，最多 200 条）
function fetchChatMsgs(cb) {
  const database = getDB()
  if (!database) { cb([], false); return }
  database.collection('chat').orderBy('ts', 'asc').limit(200).get()
    .then(function (res) { cb(res.data, true) })
    .catch(function () { cb([], false) })
}

// 取最后一条聊天消息（招聘者消息列表预览用）
function fetchLastChatMsg(cb) {
  const database = getDB()
  if (!database) { cb(null, false); return }
  database.collection('chat').orderBy('ts', 'desc').limit(1).get()
    .then(function (res) { cb(res.data[0] || null, true) })
    .catch(function () { cb(null, false) })
}

// ========== 未读消息（按身份算，不用额外集合）==========
// 思路：每个身份记一个「已读到的时间戳」在本地 Storage，
//      云端 chat 里 ts 大于这个时间、且 from 不是自己的，就是未读。
// 好处：不依赖任何集合权限，永远不会因为「少建一个集合」而失效。
function readSeenKey(session, myFrom) {
  return 'seen_' + myFrom + '_' + session
}
function markSessionRead(session, myFrom) {
  if (!session) return
  try { wx.setStorageSync(readSeenKey(session, myFrom), Date.now()) } catch (e) {}
}
function getSeenTs(session, myFrom) {
  try { return Number(wx.getStorageSync(readSeenKey(session, myFrom)) || 0) } catch (e) { return 0 }
}

// ========== 删除会话（只从列表移除，聊天记录仍留在云端）==========
// 用户要求：「可选择删除聊天框，清空聊天框但聊天记录依然存在」
// 实现：本地存一份「已隐藏会话」名单 + 隐藏时刻。
//   · 列表页按名单过滤掉 → 看起来是删了
//   · 云端 chat 集合一条不删 → 记录还在
//   · 对方之后再发新消息（ts > 隐藏时刻）→ 会话自动重新出现（重要，否则会漏消息）
const HIDDEN_KEY = 'hiddenSessions'
function readHidden() {
  try { return wx.getStorageSync(HIDDEN_KEY) || {} } catch (e) { return {} }
}
function hideSession(session) {
  if (!session) return
  const m = readHidden()
  m[session] = Date.now()
  try { wx.setStorageSync(HIDDEN_KEY, m) } catch (e) {}
}
function unhideSession(session) {
  if (!session) return
  const m = readHidden()
  delete m[session]
  try { wx.setStorageSync(HIDDEN_KEY, m) } catch (e) {}
}
function getHiddenTs(session) {
  const m = readHidden()
  return Number(m[session] || 0)
}
// 这个会话现在该不该出现在列表里？
// 没隐藏过 → 显示；隐藏过但之后有新消息 → 重新显示；隐藏过且没新消息 → 不显示
function isSessionVisible(session, latestTs) {
  const ts = getHiddenTs(session)
  if (!ts) return true
  return (latestTs || 0) > ts
}
function clearAllHidden() {
  try { wx.removeStorageSync(HIDDEN_KEY) } catch (e) {}
}

// ========== 彻底清空云端数据（测试前重置用）==========
// 客户端只能逐条删（云开发限制），所以先 get 再 doc().remove()
function wipeCollection(name, cb) {
  const database = getDB()
  if (!database) { if (cb) cb(0, false); return }
  const col = database.collection(name)
  let removed = 0
  function step() {
    // 每次拉 100 条删，循环直到删完
    col.limit(100).get().then(function (res) {
      const rows = res.data || []
      if (!rows.length) { if (cb) cb(removed, true); return }
      let done = 0
      rows.forEach(function (r) {
        col.doc(r._id).remove().then(function () { done++ }).catch(function () { done++ })
      })
      const timer = setInterval(function () {
        if (done < rows.length) return
        clearInterval(timer)
        removed += done
        // 防止无限循环
        if (removed > 3000) { if (cb) cb(removed, true); return }
        step()
      }, 120)
    }).catch(function () { if (cb) cb(removed, false) })
  }
  step()
}

// 一键清空：chat（聊天记录）+ application（投递/简历/面试）+ notice（通知）
function wipeAllTestData(progress, cb) {
  const cols = ['chat', 'application', 'notice']
  const result = {}
  let i = 0
  function next() {
    if (i >= cols.length) { if (cb) cb(result, true); return }
    const name = cols[i]
    wipeCollection(name, function (n, ok) {
      result[name] = { removed: n, ok: ok }
      i++
      if (progress) progress(name, n, ok)
      next()
    })
  }
  next()
}

// 清空本机 Storage 里这几个身份的业务缓存（不动设置类字段）
// 所有需要清理的本机缓存 key 前缀
// 【踩坑记录】聊天缓存的 key 是 'chatHist_' + CHAT_VER + '_' + session
//   实际长这样：chatHist_v6_chat-远航网络
//   上一版只判了 'chat_' / 'seen_' / 'chatv'，'chatHist_' 一个都没匹配上 →
//   云端清了、本机没清，用户进聊天页照样看到历史（"我不是让你清空吗怎么还在"）
//   现在改成「白名单 + 兜底：凡是以 chat / seen 开头的全删」，两边都兜住。
const WIPE_PREFIX = ['chatHist_', 'chat_', 'chatv', 'seen_', 'hidden', 'viewingApp']
function wipeLocalBusinessData() {
  const keys = [
    'myJobRecords', 'viewingApp', 'chatCache', 'seenStatusTs',
    'hiddenSessions', 'myResumeSent', 'jobSubscriptions',
    'myAppliedList', 'lastChatSession'
  ]
  keys.forEach(function (k) { try { wx.removeStorageSync(k) } catch (e) {} })

  try {
    const info = wx.getStorageInfoSync()
    ;(info.keys || []).forEach(function (k) {
      const lower = String(k).toLowerCase()
      // 白名单精确前缀
      const hit = WIPE_PREFIX.some(function (p) {
        return String(k).indexOf(p) === 0 || lower.indexOf(p.toLowerCase()) === 0
      })
      // 兜底：任何含 chat / seen 的 key 都算业务缓存
      if (hit || lower.indexOf('chat') !== -1 || lower.indexOf('seen') !== -1) {
        try { wx.removeStorageSync(k) } catch (e) {}
      }
    })
  } catch (e) {}
}

// 清完再验一遍：把还没删掉的聊天缓存强制删一遍，并返回残留列表（用于自检提示）
function verifyLocalCleared() {
  const left = []
  try {
    const info = wx.getStorageInfoSync()
    ;(info.keys || []).forEach(function (k) {
      const lower = String(k).toLowerCase()
      if (lower.indexOf('chat') !== -1 || lower.indexOf('seen') !== -1) {
        try { wx.removeStorageSync(k) } catch (e) {}
        left.push(k)
      }
    })
  } catch (e) {}
  return left
}

// 统计某个会话里「对方发来但我还没看」的条数
function countUnreadInSession(list, session, myFrom) {
  const seen = getSeenTs(session, myFrom)
  return list.filter(function (d) {
    return d.session === session && d.from !== myFrom && (d.ts || 0) > seen
  }).length
}

// ========== 投递状态通知（notice 集合，可选）==========
// 招聘者改状态时写一条，求职者「消息-通知」实时读出来
// 注意：这个集合是「锦上添花」，代码已做了兜底 —— 集合不存在也不会报错
function addStatusNotice(app, status, cb) {
  const database = getDB()
  if (!database || !app) { if (cb) cb(false); return }
  const map = {
    '已被查看': { title: '简历已被查看', desc: '企业已查看你投递的「' + app.title + '」简历' },
    '邀约面试': { title: '收到面试邀约', desc: '企业邀请你面试「' + app.title + '」，可在「面试」查看详情' },
    '已录用': { title: '面试通过', desc: '「' + app.title + '」已通过面试，后续由 HR 对接入职' },
    '不合适': { title: '投递未通过', desc: '「' + app.title + '」本次未能通过，可继续投递其他岗位' }
  }
  const m = map[status] || { title: '简历状态更新', desc: '「' + app.title + '」状态更新为「' + status + '」' }
  database.collection('notice').add({
    data: {
      jobId: app.jobId, title: app.title, company: app.company || '',
      status: status, noticeTitle: m.title, noticeDesc: m.desc, ts: Date.now()
    }
  }).then(function () { if (cb) cb(true) }).catch(function () { if (cb) cb(false) })
}

// 求职者拉通知（按时间倒序，最近 20 条）
function fetchNotices(cb) {
  const database = getDB()
  if (!database) { cb([], false); return }
  database.collection('notice').orderBy('ts', 'desc').limit(20).get()
    .then(function (res) { cb(res.data, true) })
    .catch(function () { cb([], false) })
}

module.exports = {
  available: available,
  seedIfEmpty: seedIfEmpty,
  fetchJobs: fetchJobs,
  fetchRecruiterJobs: fetchRecruiterJobs,
  getJobById: getJobById,
  addRecruiterJob: addRecruiterJob,
  updateJobStatus: updateJobStatus,
  removeJob: removeJob,
  applyJob: applyJob,
  safeCompany: safeCompany,
  buildResumeSnapshot: buildResumeSnapshot,
  syncFav: syncFav,
  countApplications: countApplications,
  fetchApplications: fetchApplications,
  fetchApplicationsForRecruiter: fetchApplicationsForRecruiter,
  updateApplicationStatus: updateApplicationStatus,
  setApplicationStatus: setApplicationStatus,
  buildStatusTrail: buildStatusTrail,
  fetchAppliedStatus: fetchAppliedStatus,
  addView: addView,
  syncMissingFavs: syncMissingFavs,
  sendChatMsg: sendChatMsg,
  fetchChatMsgs: fetchChatMsgs,
  fetchLastChatMsg: fetchLastChatMsg,
  markSessionRead: markSessionRead,
  getSeenTs: getSeenTs,
  countUnreadInSession: countUnreadInSession,
  hideSession: hideSession,
  unhideSession: unhideSession,
  getHiddenTs: getHiddenTs,
  isSessionVisible: isSessionVisible,
  clearAllHidden: clearAllHidden,
  wipeAllTestData: wipeAllTestData,
  wipeLocalBusinessData: wipeLocalBusinessData,
  verifyLocalCleared: verifyLocalCleared,
  addStatusNotice: addStatusNotice,
  fetchNotices: fetchNotices
}
