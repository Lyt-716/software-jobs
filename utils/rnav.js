// utils/rnav.js —— 招聘者底部导航共用逻辑
const MAP = {
  home: '/pages/rhome/rhome',
  jobs: '/pages/rjobs/rjobs',
  talent: '/pages/rtalent/rtalent',
  msg: '/pages/rmsg/rmsg',
  mine: '/pages/rmine/rmine'
}

// 招聘者未读消息数：求职者发来、招聘者还没看的
// 每个招聘者页面 onShow 都会调一次，让底部导航的红点始终是新的
function calcUnread(page) {
  const cloud = require('./cloud.js')
  cloud.fetchChatMsgs(function (list, ok) {
    if (!ok) return
    const bySession = {}
    list.forEach(function (d) {
      if (!d.session) return
      if (d.session.indexOf('chat-talent-') === 0) return   // 演示人才不算
      if (d.from === 'recruiter') return                     // 自己发的
      const seen = cloud.getSeenTs(d.session, 'recruiter')
      if ((d.ts || 0) > seen) bySession[d.session] = (bySession[d.session] || 0) + 1
    })
    let total = 0
    Object.keys(bySession).forEach(function (k) { total += bySession[k] })
    page.setData({ rUnread: total })
  })
}

module.exports = {
  goRPage: function (e) {
    const page = e.currentTarget.dataset.page
    if (MAP[page]) wx.redirectTo({ url: MAP[page] })
  },
  switchBack: function () {
    wx.setStorageSync('jobRole', 'seeker')
    wx.switchTab({ url: '/pages/index/index' })
  },
  calcUnread: calcUnread
}
