const rnav = require('../../utils/rnav.js')
const cloudDB = require('../../utils/cloud.js')
const data = require('../../utils/data.js')

// 投递状态可选项（推进进度用）
const STATUS_LIST = ['已投递', '已被查看', '邀约面试', '已录用', '不合适']

function fmtTime(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  const p = function (n) { return (n < 10 ? '0' : '') + n }
  return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
}

Page({
  data: {
    rUnread: 0,
    active: 'talent',
    apps: [],
    talents: data.TALENTS
  },
  goRPage: rnav.goRPage,
  calcUnread: rnav.calcUnread,
  onShow: function () {
    rnav.calcUnread(this)
    const that = this
    // 收到的简历 = 云端全部投递记录（平台视角，实时拉）
    cloudDB.fetchApplications(function (apps, ok) {
      if (ok) {
        that.setData({
          apps: apps.map(function (a) {
            a.timeStr = fmtTime(a.applyTime)
            a.status = a.status || '已投递'
            a.statusIdx = STATUS_LIST.indexOf(a.status)
            if (a.statusIdx < 0) a.statusIdx = 0
            // 简历快照兼容：老投递记录没有 resume 字段，兜底成一份默认简历，
            // 保证卡片结构一致、不会因为缺字段而空白
            const r = a.resume || {}
            a.resume = {
              name: r.name || '林晓',
              base: r.base || '本科在读',
              school: r.school || '广东工商职业技术大学',
              major: r.major || '软件工程技术 · 2027 届本科',
              expect: r.expect || '',
              phone: r.phone || '', email: r.email || '',
              skills: Array.isArray(r.skills) ? r.skills : [],
              certs: Array.isArray(r.certs) ? r.certs : [],
              highlight: r.highlight || '',
              intro: r.intro || ''
            }
            return a
          })
        })
      }
    })
  },

  // 推进投递状态：点列表里的状态标签，弹出选项让招聘者选
  // 走 cloud.setApplicationStatus —— 改状态 + 写通知一次完成，求职者立刻能收到
  changeStatus: function (e) {
    const that = this
    const index = e.currentTarget.dataset.index
    const app = this.data.apps[index]
    if (!app) return
    wx.showActionSheet({
      itemList: STATUS_LIST,
      success: function (res) {
        const newStatus = STATUS_LIST[res.tapIndex]
        if (newStatus === app.status) return
        wx.showLoading({ title: '更新中…' })
        cloudDB.setApplicationStatus(app, newStatus, function (ok) {
          wx.hideLoading()
          if (ok) {
            wx.showToast({ title: '已更新为「' + newStatus + '」，已通知求职者', icon: 'none' })
            that.onShow() // 重新拉一次，状态立刻刷新
          } else {
            wx.showModal({
              title: '更新失败',
              content: '可能是云数据库权限限制：请把 application 集合和 notice 集合权限都改为「所有用户可读写」后重试。',
              showCancel: false
            })
          }
        })
      }
    })
  },

  // 直接和这位候选人聊天（人才库/收到简历列表上一键进入，不用点三层）
  chatWith: function (e) {
    const name = e.currentTarget.dataset.name || '求职者'
    wx.navigateTo({
      url: '/pages/content/content?type=chat&role=recruiter&talent=' + encodeURIComponent(name) +
        '&name=' + encodeURIComponent(name)
    })
  },

  // 和投递者聊天：落到该投递对应的公司会话
  chatWithApp: function (e) {
    const a = this.data.apps[e.currentTarget.dataset.index]
    if (!a) return
    wx.setStorageSync('viewingApp', {
      _id: a._id,
      job: { id: a.jobId, title: a.title, company: a.company || '', salary: a.salary || '' },
      timeStr: a.timeStr || '',
      status: a.status || '已投递'
    })
    wx.navigateTo({
      url: '/pages/content/content?type=chat&role=recruiter&name=' + encodeURIComponent('林晓') +
        '&company=' + encodeURIComponent(a.company || '')
    })
  },
  viewApp: function (e) {
    const a = this.data.apps[e.currentTarget.dataset.index]
    if (!a) return
    // 把要查看的投递记录暂存，跳到整页简历详情
    wx.setStorageSync('viewingApp', {
      _id: a._id,
      job: { id: a.jobId, title: a.title, company: a.company || '', salary: a.salary || '' },
      timeStr: a.timeStr || '',
      status: a.status || '已投递'
    })
    wx.navigateTo({ url: '/pages/content/content?type=resumeView' })
  },
  viewResume: function (e) {
    // 跳到完整简历页（基本信息/技能/证书/项目经历/自我评价）
    wx.navigateTo({ url: '/pages/content/content?type=talentResume&index=' + e.currentTarget.dataset.index })
  },
  // 邀约面试：直接进入与该人才的聊天并发出邀约卡片（对方能收到）
  invite: function (e) {
    const t = this.data.talents[e.currentTarget.dataset.index]
    if (!t) return
    wx.showModal({
      title: '邀约面试',
      content: '确定邀请「' + t.name + '」来面试吗？发送后可在对话里看到邀约卡片。',
      confirmText: '发邀约',
      success: function (res) {
        if (!res.confirm) return
        wx.navigateTo({
          url: '/pages/content/content?type=chat&role=recruiter&name=' + encodeURIComponent(t.name) +
            '&session=' + encodeURIComponent('chat-talent-' + t.name) + '&invite=1'
        })
      }
    })
  }
})
