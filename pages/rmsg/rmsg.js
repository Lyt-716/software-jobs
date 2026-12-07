const rnav = require('../../utils/rnav.js')
const cloudDB = require('../../utils/cloud.js')
const data = require('../../utils/data.js')

// 时间戳 → "MM-DD HH:mm"
function fmtTime(ts) {
  if (!ts) return '刚刚'
  const d = new Date(ts)
  const p = function (n) { return (n < 10 ? '0' : '') + n }
  return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
}

// 演示会话：预览取预置聊天记录的最后一条，与点进去看到的对话完全一致
function demoChat(name, avatar) {
  const h = data.DEMO_CHAT_HISTORY[name] || []
  const last = h[h.length - 1]
  return { name: name, last: last ? last.text : '', time: last ? fmtTime(last.ts) : '刚刚', avatar: avatar }
}
const DEMO_CHATS = [
  demoChat('陈同学', '/images/avatar-me.png'),
  demoChat('李同学', '/images/avatar-hr.png'),
  demoChat('王同学', '/images/avatar-recruiter.png')
]

Page({
  data: {
    active: 'msg',
    chats: DEMO_CHATS
  },
  goRPage: rnav.goRPage,
  calcUnread: rnav.calcUnread,
  onShow: function () {
    rnav.calcUnread(this)
    this.loadChats()
    // 停在这一页也要能收到对面新消息 → 每 5 秒静默刷新
    const that = this
    if (this._poll) clearInterval(this._poll)
    this._poll = setInterval(function () {
      that.loadChats()
      rnav.calcUnread(that)
    }, 5000)
  },

  onHide: function () {
    if (this._poll) { clearInterval(this._poll); this._poll = null }
  },

  onUnload: function () {
    if (this._poll) { clearInterval(this._poll); this._poll = null }
  },

  onPullDownRefresh: function () {
    this.loadChats()
    setTimeout(function () { wx.stopPullDownRefresh() }, 600)
  },

  loadChats: function () {
    const that = this
    // 从云端拉全部聊天消息，按会话分组，每组取最后一条
    cloudDB.fetchChatMsgs(function (list, ok) {
      const groups = {}
      if (ok) {
        list.forEach(function (d) {
          if (!d.session) return
          if (!groups[d.session] || d.ts > groups[d.session].ts) groups[d.session] = d
        })
      }
      // 收到的投递 → 一律建会话条目，即使还没聊过也要能一键进去
      // 【重要】不按「自己公司」过滤：招聘者可能还没设公司名，过滤后会一片空白（历史 bug）
      cloudDB.fetchApplications(function (apps) {
        const sessions = {}   // session → { company, title, ts, app }
        ;(apps || []).forEach(function (a) {
          const company = cloudDB.safeCompany({ company: a.company })
          const s = 'chat-' + company
          if (!sessions[s]) sessions[s] = { company: company, title: a.title || '岗位', ts: 0 }
          if ((a.applyTime || 0) > sessions[s].ts) {
            sessions[s].ts = a.applyTime || 0
            sessions[s].title = a.title || '岗位'
          }
        })
        // 聊天里出现过、但不在投递记录里的会话也要保留（例如招聘者先在人才库发起的）
        Object.keys(groups).forEach(function (s) {
          if (s.indexOf('chat-talent-') === 0) return
          if (sessions[s]) return
          const company = s.replace(/^chat-/, '') || '招聘企业'
          sessions[s] = { company: company, title: '岗位', ts: groups[s].ts || 0 }
        })

        const real = []
        Object.keys(sessions).forEach(function (s) {
          const g = sessions[s]
          const d = groups[s]
          const m = d ? (d.msg || {}) : {}
          let last = ''
          if (d) {
            last = m.type === 'resume' ? '[完整简历]'
              : m.type === 'invite' ? '[面试邀约]'
                : m.type === 'system' ? (m.text || '投递状态已更新')
                  : (m.text || '')
          } else {
            last = '投递了「' + g.title + '」，点进去可直接沟通'
          }
          real.push({
            session: s,
            // 对方是投递了「本公司岗位」的求职者，名字固定为「林晓」，公司放副标题更清楚
            name: '林晓',
            company: g.company,
            last: last,
            time: d ? fmtTime(d.ts) : fmtTime(g.ts),
            avatar: '/images/avatar-me.png',
            unread: ok ? cloudDB.countUnreadInSession(list, s, 'recruiter') : 0,
            offset: 0,
            _ts: d ? d.ts : g.ts
          })
        })

        // 招聘者主动发起的人才会话（chat-talent-姓名）
        Object.keys(groups).forEach(function (s) {
          if (s.indexOf('chat-talent-') !== 0) return
          const d = groups[s]
          const m = d.msg || {}
          const tname = s.replace('chat-talent-', '')
          let avatar = '/images/avatar-recruiter.png'
          data.TALENTS.forEach(function (t) {
            if (tname.indexOf(t.name) !== -1) avatar = t.avatar
          })
          const last = m.type === 'resume' ? '[完整简历]'
            : m.type === 'invite' ? '[面试邀约]'
              : m.type === 'system' ? (m.text || '')
                : (m.text || '')
          real.push({
            session: s, name: tname, company: '人才库',
            last: last, time: fmtTime(d.ts), avatar: avatar,
            unread: cloudDB.countUnreadInSession(list, s, 'recruiter'), offset: 0, _ts: d.ts
          })
        })

        real.sort(function (a, b) { return b._ts - a._ts })
        // 删过的会话不再出现（但对方再来消息会自动重新出现，不漏消息）
        const visible = real.filter(function (r) {
          return cloudDB.isSessionVisible(r.session, r._ts)
        })
        const demo = DEMO_CHATS.filter(function (dd) {
          return !visible.some(function (r) { return r.name === dd.name })
        }).map(function (d) {
          d.offset = 0
          return d
        })
        const out = visible.concat(demo)
        const totalUnread = out.reduce(function (sum, c) { return sum + (c.unread || 0) }, 0)
        that.setData({ chats: out.length ? out : demo, rUnread: totalUnread })
      })
    })
  },

  openChat: function (e) {
    // role=recruiter：招聘者视角聊天（对方是求职者/人才）
    const d = e.currentTarget.dataset
    if (d.session) cloudDB.markSessionRead(d.session, 'recruiter')
    wx.navigateTo({
      url: '/pages/content/content?type=chat&role=recruiter&name=' + encodeURIComponent(d.name) +
        '&session=' + encodeURIComponent(d.session || '')
    })
  },

  // ===== 左滑删除会话（只从列表移除，聊天记录仍保留在云端）=====
  onSwipeStart: function (e) {
    this._sw = { i: e.currentTarget.dataset.index, x: e.touches[0].clientX, y: e.touches[0].clientY }
  },
  onSwipeMove: function (e) {
    const s = this._sw
    if (!s) return
    const dx = e.touches[0].clientX - s.x
    const dy = e.touches[0].clientY - s.y
    if (Math.abs(dy) > Math.abs(dx)) return
    this.setData({ ['chats[' + s.i + '].offset']: Math.max(-150, Math.min(0, dx)) })
  },
  onSwipeEnd: function () {
    const s = this._sw
    this._sw = null
    if (!s) return
    const cur = (this.data.chats[s.i] || {}).offset || 0
    const target = cur < -60 ? -150 : 0
    this.setData({ ['chats[' + s.i + '].offset']: target })
    if (target !== 0) {
      const that = this
      this.data.chats.forEach(function (c, k) {
        if (k !== s.i && c.offset) that.setData({ ['chats[' + k + '].offset']: 0 })
      })
    }
  },
  deleteChat: function (e) {
    const that = this
    const i = e.currentTarget.dataset.index
    const c = this.data.chats[i]
    if (!c) return
    wx.showModal({
      title: '删除会话',
      content: '「' + (c.name || '会话') + '」将从列表移除，聊天记录仍保留在云端。',
      confirmText: '删除',
      confirmColor: '#e85d5d',
      success: function (res) {
        if (!res.confirm) return
        cloudDB.hideSession(c.session)
        const list = that.data.chats.slice()
        list.splice(i, 1)
        that.setData({ chats: list })
        wx.showToast({ title: '已删除', icon: 'none' })
      }
    })
  }
})
