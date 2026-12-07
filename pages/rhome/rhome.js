const rnav = require('../../utils/rnav.js')
const cloudDB = require('../../utils/cloud.js')

function fmtTime(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  const p = function (n) { return (n < 10 ? '0' : '') + n }
  return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
}

Page({
  data: {
    rUnread: 0,
    active: 'home',
    jobs: wx.getStorageSync('rJobs') || [],
    recv: 0,
    latestApps: []
  },
  goRPage: rnav.goRPage,
  calcUnread: rnav.calcUnread,
  onShow: function () {
    rnav.calcUnread(this)
    const that = this
    // 平台全部职位（招聘者是"招聘平台管理"视角）
    cloudDB.fetchRecruiterJobs(function (jobs, ok) {
      if (ok) {
        that.setData({ jobs: jobs })
        wx.setStorageSync('rJobs', jobs)
      }
    })
    // 收到简历数：全部投递记录数（平台视角）
    cloudDB.countApplications(function (n) {
      if (n >= 0) that.setData({ recv: n })
    })
    // 最新投递动态：最近 3 条投递
    cloudDB.fetchApplications(function (apps, ok) {
      if (ok) {
        that.setData({
          latestApps: apps.slice(0, 3).map(function (a) {
            return { title: a.title || '未命名职位', company: a.company || '', status: a.status || '已投递', timeStr: fmtTime(a.applyTime) }
          })
        })
      }
    })
  },
  tapStat: function (e) {
    const page = e.currentTarget.dataset.page
    if (page) rnav.goRPage({ currentTarget: { dataset: { page: page } } })
  }
})
