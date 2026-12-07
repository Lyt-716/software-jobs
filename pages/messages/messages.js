// pages/messages/messages.js —— 消息逻辑
const data = require('../../utils/data.js')
const cloudDB = require('../../utils/cloud.js')

// 时间戳 → "MM-DD HH:mm"
function fmtTime(ts) {
  if (!ts) return '刚刚'
  const d = new Date(ts)
  const p = function (n) { return (n < 10 ? '0' : '') + n }
  return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
}

// 云帮帮气泡轮播文案（8 条循环，每 3 秒换一句）
const BUBBLES = [
  'hi 我叫小云豚',
  '今天天气怎么样',
  '简历写完了吗，需要我来帮你看看吗',
  '云帮帮！来帮你！',
  '加油，成功离你不远了',
  '面试前深呼吸，你可以的',
  '投完简历记得回来看看消息哦',
  '找不到方向？跟我说说你的想法'
]

Page({
  data: {
    curTab: '通知',
    notices: [],
    chats: [],
    ivList: [],
    noticeUnread: 0,
    bubbleText: BUBBLES[0],
    fabX: 0,
    fabY: 0
  },

  onLoad: function () {
    // 悬浮球初始位置：右下角（留出 tabBar 高度）
    // 用新版分段 API，避免 getSystemInfoSync 的弃用警告
    const win = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    const sys = { windowWidth: win.windowWidth, windowHeight: win.windowHeight }
    const rpx = sys.windowWidth / 750
    const fabW = 220 * rpx
    const fabH = 210 * rpx
    this.setData({
      winW: sys.windowWidth,
      winH: sys.windowHeight,
      rpx: rpx,
      fabW: fabW,
      fabH: fabH,
      fabX: sys.windowWidth - fabW - 10 * rpx,
      fabY: sys.windowHeight - fabH - 230 * rpx
    })

    // 每 3 秒换一句气泡文案
    const that = this
    this._bubbleIdx = 0
    this._bubbleTimer = setInterval(function () {
      that._bubbleIdx = (that._bubbleIdx + 1) % BUBBLES.length
      that.setData({ bubbleText: BUBBLES[that._bubbleIdx] })
    }, 3000)
  },

  onShow: function () {
    { const app = getApp(); if (app && app.updateTabBadge) app.updateTabBadge() }
    this.refreshAll()
    // 停在消息页时也要能收到招聘者刚改的状态 → 每 5 秒静默刷一次
    const that = this
    if (this._pollTimer) clearInterval(this._pollTimer)
    this._pollTimer = setInterval(function () {
      that.buildNotices()
      that.buildChats()
      that.buildInterviews()
      const app = getApp()
      if (app && app.updateTabBadge) app.updateTabBadge()
    }, 5000)
  },

  onHide: function () {
    if (this._pollTimer) { clearInterval(this._pollTimer); this._pollTimer = null }
  },

  onUnload: function () {
    if (this._bubbleTimer) clearInterval(this._bubbleTimer)
    if (this._pollTimer) clearInterval(this._pollTimer)
  },

  refreshAll: function () {
    this.buildChats()
    this.buildInterviews()
    this.buildNotices()
  },

  // 「通知」列表：状态变更（简历被查看/面试邀约/录用/不合适）在前，投递成功在后
  // 【重要】状态变更的通知不再依赖 notice 集合：
  // 直接比对 application 的 statusTime 和本机「已读到的状态时间」，
  // 招聘者一改状态，这里立刻算得出「有新通知」——少建集合也不会失效。
  buildNotices: function () {
    const that = this
    cloudDB.fetchApplications(function (apps, ok) {
      const seenStatus = wx.getStorageSync('seenStatusTs') || 0

      // ① 状态变更通知：status 不是「已投递」的都算进度通知
      // 文案原则：像人话、有据可依，不用感叹号堆情绪（学生作品最容易栽在悬空的祝贺/惋惜语气上）
      const statusNotices = (ok ? apps : []).filter(function (a) {
        return a.status && a.status !== '已投递'
      }).map(function (a, i) {
        const t = a.statusTime || a.applyTime || 0
        const isInterview = a.status === '邀约面试' || a.status === '已录用'
        const company = cloudDB.safeCompany({ company: a.company })
        const job = '「' + (a.title || '该岗位') + '」'
        const META = {
          '已被查看': ['简历已被查看', company + ' 已查看你投递的' + job + '简历'],
          '邀约面试': ['收到面试邀约', company + ' 邀请你面试' + job + '，时间地点见「面试」'],
          '已录用': ['面试通过', company + ' 的' + job + '已通过面试，后续由 HR 对接入职'],
          '不合适': ['投递未通过', company + ' 的' + job + '本次未能通过，可继续投递其他岗位']
        }
        const meta = META[a.status] || ['简历状态更新', company + ' 将' + job + '的状态更新为「' + a.status + '」']
        return {
          id: 's' + (a._id || i),
          icon: 'bell',
          title: meta[0],
          desc: meta[1],
          time: fmtTime(t),
          unread: t > seenStatus,
          target: isInterview ? 'interview' : 'chat',
          session: 'chat-' + company
        }
      }).sort(function (x, y) { return 0 })

      // ② 投递成功（只在没有任何状态推进时显示，避免和上面重复）
      const appliedNotices = (ok && apps.length) ? apps.filter(function (a) {
        return !a.status || a.status === '已投递'
      }).map(function (a, i) {
        const company = cloudDB.safeCompany({ company: a.company })
        return {
          id: 'a' + i,
          icon: 'check',
          title: '投递成功',
          desc: '你投递的「' + (a.title || '该岗位') + '」已送达 ' + company + '，HR 会尽快处理',
          time: fmtTime(a.applyTime)
        }
      }) : []
      // 本地兜底：只在「云端不可用（请求失败）」时才用本机记录
      // 【注意】不能写成 !appliedNotices.length —— 云端正常返回空（比如用户刚清空数据）
      // 也会走到这里，把本机旧记录又拉出来，等于没清干净
      if (!ok && !appliedNotices.length && !statusNotices.length) {
        const records = wx.getStorageSync('myJobRecords') || {}
        ;(records.applied || []).forEach(function (id, i) {
          const job = data.getJobById(id)
          appliedNotices.push({
            id: 'l' + i, icon: 'check', title: '投递成功',
            desc: '你投递的「' + (job ? job.title : '岗位') + '」已进入处理流程',
            time: '刚刚'
          })
        })
      }

      // ③ 聊天未读：对方发来我还没看的消息（按会话统计）
      cloudDB.fetchChatMsgs(function (chatList, ok3) {
        const chatsWithUnread = {}
        if (ok3) {
          chatList.forEach(function (d) {
            if (!d.session || d.session.indexOf('chat-talent-') === 0) return
            if (d.from === 'seeker') return   // 自己发的
            const seen = cloudDB.getSeenTs(d.session, 'seeker')
            if ((d.ts || 0) > seen) {
              const co = d.session.replace(/^chat-/, '')
              chatsWithUnread[co] = (chatsWithUnread[co] || 0) + 1
            }
          })
        }
        const chatNotices = Object.keys(chatsWithUnread).map(function (co, i) {
          return {
            id: 'c' + i,
            icon: 'bell',
            title: co + ' 给你发来新消息',
            desc: '共 ' + chatsWithUnread[co] + ' 条未读，点开继续沟通',
            time: '刚刚',
            unread: true,
            target: 'chat',
            session: 'chat-' + co
          }
        })
        const all = chatNotices.concat(statusNotices).concat(appliedNotices)
        const unreadCount = chatNotices.length + statusNotices.filter(function (n) { return n.unread }).length
        that.setData({ notices: all, noticeUnread: unreadCount })
      })
    })
  },

  // 「沟通」列表：投递过哪些公司，就能和哪些公司聊（会话动态生成，不再是固定几个人）
  buildChats: function () {
    const that = this
    cloudDB.fetchApplications(function (apps, ok) {
      const companies = []
      if (ok) {
        apps.forEach(function (a) {
          if (a.company && companies.indexOf(a.company) === -1) companies.push(a.company)
        })
      }
      // 本地兜底：同样只在「云端不可用」时生效
      // 云端正常返回空（用户刚清空）→ 保持空，不要用本机旧记录填充
      if (!ok && !companies.length) {
        const records = wx.getStorageSync('myJobRecords') || {}
        ;(records.applied || []).forEach(function (id) {
          const j = data.getJobById(id)
          const c = j ? (j.company || j.companyFull) : ''
          if (c && companies.indexOf(c) === -1) companies.push(c)
        })
      }
      // 从云端聊天记录里取每个会话的最后一条
      cloudDB.fetchChatMsgs(function (list, ok2) {
        const lastBySession = {}
        if (ok2) {
          list.forEach(function (d) {
            if (!lastBySession[d.session] || d.ts > lastBySession[d.session].ts) lastBySession[d.session] = d
          })
        }
        const chats = companies.map(function (c) {
          const d = lastBySession['chat-' + c]
          const m = (d && d.msg) || {}
          const unread = ok2 ? cloudDB.countUnreadInSession(list, 'chat-' + c, 'seeker') : 0
          return {
            id: 'chat-' + c,
            session: 'chat-' + c,
            name: c + ' · HR',
            company: c,
            last: m.type === 'resume' ? '[完整简历]'
              : m.type === 'invite' ? '[面试邀约]'
                : m.type === 'system' ? (m.text || '投递状态已更新')
                  : (m.text || '已投递，点击开始沟通'),
            time: d ? fmtTime(d.ts) : '刚刚',
            avatar: data.LOGO_MAP[c] || '/images/avatar-hr.png',
            unread: unread,
            offset: 0,
            _ts: d ? d.ts : 0
          }
        }).filter(function (c) {
          // 删过的会话不再出现；但对方之后再发新消息会自动重新冒出（不漏消息）
          return cloudDB.isSessionVisible(c.session, c._ts)
        })
        that.setData({ chats: chats })
      })
    })
  },

  // 打开聊天会话 = 该会话已读
  markChatRead: function (session) {
    if (session) cloudDB.markSessionRead(session, 'seeker')
  },

  // 面试 tab：状态被推进到「邀约面试 / 已录用」的投递 → 生成面试提醒
  buildInterviews: function () {
    const that = this
    cloudDB.fetchApplications(function (apps, ok) {
      if (!ok) return
      const p = function (n) { return (n < 10 ? '0' : '') + n }
      const list = apps.filter(function (a) {
        return a.status === '邀约面试' || a.status === '已录用'
      }).map(function (a, i) {
        const base = a.statusTime || a.applyTime || Date.now()
        const t = new Date(base + 24 * 60 * 60 * 1000)
        t.setHours(10, 0, 0, 0)
        const company = cloudDB.safeCompany({ company: a.company })
        return {
          id: a._id || i,
          title: a.status === '已录用' ? '面试已通过' : '面试邀约',
          desc: company + ' · ' + (a.title || '岗位') + ' 邀请你 ' +
            (t.getMonth() + 1) + '月' + t.getDate() + '日 ' + p(t.getHours()) + ':00 面谈',
          time: fmtTime(base),
          // 面试条目要能点进去：直接进和这家公司的对话，问时间/地点/改期
          session: 'chat-' + company
        }
      })
      that.setData({ ivList: list })
    })
  },

  // 面试条目点进去 → 和这家公司的对话页
  openInterview: function (e) {
    const s = e.currentTarget.dataset.session
    if (!s) return
    const company = String(s).replace(/^chat-/, '')
    cloudDB.markSessionRead(s, 'seeker')
    wx.navigateTo({
      url: '/pages/content/content?type=chat&name=' + encodeURIComponent(company) +
        '&session=' + encodeURIComponent(s)
    })
  },

  switchTab: function (e) {
    this.setData({ curTab: e.currentTarget.dataset.tab })
  },

  // —— 悬浮云拖动 ——
  onCloudTouchStart: function (e) {
    const t = e.touches[0]
    this._drag = {
      sx: t.clientX, sy: t.clientY,
      fx: this.data.fabX, fy: this.data.fabY,
      moved: false
    }
  },

  onCloudTouchMove: function (e) {
    const s = this._drag
    if (!s) return
    const t = e.touches[0]
    const dx = t.clientX - s.sx
    const dy = t.clientY - s.sy
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) s.moved = true
    const rpx = this.data.rpx
    let nx = s.fx + dx
    let ny = s.fy + dy
    // 限制在屏幕内
    nx = Math.max(8 * rpx, Math.min(nx, this.data.winW - this.data.fabW - 8 * rpx))
    ny = Math.max(8 * rpx, Math.min(ny, this.data.winH - this.data.fabH - 8 * rpx))
    this.setData({ fabX: nx, fabY: ny })
  },

  onCloudTouchEnd: function () {
    // 没怎么动 → 当作点击，进 AI 页
    if (this._drag && !this._drag.moved) this.goAI()
    this._drag = null
  },

  goAI: function () {
    wx.navigateTo({ url: '/pages/ai/ai' })
  },

  openChat: function (e) {
    const d = e.currentTarget.dataset
    // 进入会话即标记已读
    if (d.session) cloudDB.markSessionRead(d.session, 'seeker')
    let url = '/pages/content/content?type=chat&name=' + encodeURIComponent(d.name)
    if (d.session) url += '&session=' + encodeURIComponent(d.session)
    wx.navigateTo({ url: url })
  },

  // ===== 沟通列表左滑删除 =====
  // 只把会话从列表移除，云端聊天记录一条不删（用户明确要求「聊天记录依然存在」）
  onSwipeStart: function (e) {
    const i = e.currentTarget.dataset.index
    this._sw = { i: i, x: e.touches[0].clientX, y: e.touches[0].clientY, moved: false }
  },

  onSwipeMove: function (e) {
    const s = this._sw
    if (!s) return
    const dx = e.touches[0].clientX - s.x
    const dy = e.touches[0].clientY - s.y
    // 横向滑动才处理，纵向留给页面滚动
    if (Math.abs(dy) > Math.abs(dx)) return
    if (Math.abs(dx) > 8) s.moved = true
    let off = Math.max(-150, Math.min(0, dx))
    this.setData({ ['chats[' + s.i + '].offset']: off })
  },

  onSwipeEnd: function (e) {
    const s = this._sw
    this._sw = null
    if (!s) return
    const cur = (this.data.chats[s.i] || {}).offset || 0
    // 滑过一半就吸附到"打开"状态，否则弹回
    const target = cur < -60 ? -150 : 0
    this.setData({ ['chats[' + s.i + '].offset']: target })
    // 打开了一个，把其它都收起来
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
    const label = String(c.name || '这个会话').replace(/（.*$/, '').trim()
    wx.showModal({
      title: '删除会话',
      content: '「' + label + '」将从列表移除，聊天记录仍保留在云端。',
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
  },

  // 点通知 → 面试类去「面试」tab，其他直接进和该公司的对话
  openNotice: function (e) {
    const d = e.currentTarget.dataset
    wx.setStorageSync('seenStatusTs', Date.now())

    // 「邀请你面试」→ 切到面试 tab（那里有日程详情，确实点得进去）
    if (d.type === 'interview') {
      this.setData({ curTab: '面试' })
      this.refreshAll()
      return
    }

    // 「聊天未读」与「投递结果通知」→ 都进和这家公司的对话页
    // 【关键修复】以前「不合适」也当成 chat 跳转，但会话名拼错（用了 公司 · HR 这种带后缀的
    // 显示名，而不是 chat-公司名），而且双方从没聊过 → 进去一片空白。
    // 现在统一用 session 参数进入，页面底部会显示一行状态小字。
    if (d.session) {
      const company = String(d.session).replace(/^chat-/, '')
      cloudDB.markSessionRead(d.session, 'seeker')
      wx.navigateTo({
        url: '/pages/content/content?type=chat&name=' + encodeURIComponent(company) +
          '&session=' + encodeURIComponent(d.session)
      })
      return
    }

    // 兜底：没有会话信息（老数据）→ 去面试 tab 看看
    this.setData({ curTab: '面试' })
    this.refreshAll()
  },

  // 下拉刷新
  onPullDownRefresh: function () {
    this.refreshAll()
    setTimeout(function () { wx.stopPullDownRefresh() }, 600)
  }
})
