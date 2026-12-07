// pages/detail/detail.js —— 职位详情逻辑
const data = require('../../utils/data.js')
const cloudDB = require('../../utils/cloud.js')

Page({
  data: {
    job: null,
    isFaved: false,
    hasApplied: false
  },

  onLoad: function (options) {
    const that = this
    // 优先从云数据库查职位详情；失败退回本地
    cloudDB.getJobById(options.id, function (job) {
      if (job && job.companyFull) {
        job.companyShort = job.companyFull.slice(0, 2)
      }
      if (job) {
        // 浏览量：本地先 +1 显示，云端异步累加
        job.viewCount = (job.viewCount || 0) + 1
        if (job._id) cloudDB.addView(job._id)
      }
      that.setData({ job: job })
    })

    // 记录"浏览过"
    this.updateRecord('viewed', Number(options.id))

    // 从缓存判断是否已收藏 / 已投递
    const records = wx.getStorageSync('myJobRecords') || {}
    const id = Number(options.id)
    this.setData({
      isFaved: (records.faved || []).indexOf(id) !== -1,
      hasApplied: (records.applied || []).indexOf(id) !== -1
    })
  },

  // 更新本地记录
  updateRecord: function (type, id) {
    const records = wx.getStorageSync('myJobRecords') || { applied: [], faved: [], viewed: [] }
    const list = records[type] || []
    if (list.indexOf(id) === -1) {
      list.push(id)
      records[type] = list
      wx.setStorageSync('myJobRecords', records)
    }
  },

  toggleFav: function () {
    const records = wx.getStorageSync('myJobRecords') || { applied: [], faved: [], viewed: [] }
    const id = this.data.job.id
    const faved = records.faved || []
    const idx = faved.indexOf(id)
    if (idx === -1) {
      faved.push(id)
      wx.showToast({ title: '已收藏', icon: 'success' })
    } else {
      faved.splice(idx, 1)
      wx.showToast({ title: '已取消收藏', icon: 'none' })
    }
    records.faved = faved
    wx.setStorageSync('myJobRecords', records)
    this.setData({ isFaved: idx === -1 })
    // 收藏同步写云端 favorites 集合（需在云控制台建好集合；失败不影响本地）
    cloudDB.syncFav(this.data.job, idx === -1)
  },

  apply: function () {
    if (this.data.hasApplied) { this.goChat(); return }
    const that = this
    this.updateRecord('applied', this.data.job.id)
    this.setData({ hasApplied: true })
    // 投递记录写入云数据库（失败也不影响流程，本地已有记录）
    cloudDB.applyJob(this.data.job)
    wx.showModal({
      title: '投递成功',
      content: '已投递「' + this.data.job.title + '」。可以马上和 HR 继续沟通，你的简历会同步发过去。',
      cancelText: '稍后再说',
      confirmText: '继续沟通',
      success: function (res) {
        if (res.confirm) that.goChat()
      }
    })
  },

  // 已投递 →「继续沟通」：进入与该公司 HR 的会话，并自动把简历发过去
  goChat: function () {
    const job = this.data.job
    if (!job) return
    const company = job.company || job.companyFull || 'HR'
    wx.navigateTo({
      url: '/pages/content/content?type=chat&role=seeker' +
        '&name=' + encodeURIComponent(company + ' · HR') +
        '&session=' + encodeURIComponent('chat-' + company) +
        '&autoResume=1&job=' + encodeURIComponent(job.title)
    })
  },

  onCompany: function () {
    if (!this.data.job) return
    const name = this.data.job.company || this.data.job.companyFull
    wx.navigateTo({ url: '/pages/content/content?type=company&name=' + encodeURIComponent(name) })
  }
})
