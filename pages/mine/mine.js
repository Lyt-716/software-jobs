// pages/mine/mine.js —— 我的逻辑
const cloudDB = require('../../utils/cloud.js')

Page({
  data: {
    counts: { applied: 0, faved: 0, viewed: 0, interview: 0 },
    grid: [
      { type: 'intro', name: '个人介绍', icon: '/images/ic-doc.png', bg: '#eaf1fb' },
      { type: 'resumeEdit', name: '我的简历', icon: '/images/ic-cert.png', bg: '#f0eefb' },
      { type: 'subscribe', name: '岗位订阅', icon: '/images/ic-bell.png', bg: '#eef7ee' },
      { type: 'intention', name: '求职意向', icon: '/images/ic-target.png', bg: '#fbf1e8' },
      { type: 'interview', name: '面试安排', icon: '/images/ic-calendar.png', bg: '#fbeef0' },
      { type: 'help', name: '帮助中心', icon: '/images/ic-help.png', bg: '#edf2f8' },
      { type: 'favlist', name: '我的收藏', icon: '/images/ic-heart.png', bg: '#fce8ec' },
      { type: 'guide', name: '求职指南', icon: '/images/ic-book.png', bg: '#eef7ee' }
    ]
  },

  onShow: function () {
    { const app = getApp(); if (app && app.updateTabBadge) app.updateTabBadge() }
    const records = wx.getStorageSync('myJobRecords') || {}
    const that = this
    this.setData({
      counts: {
        applied: (records.applied || []).length,
        faved: (records.faved || []).length,
        viewed: (records.viewed || []).length,
        interview: this.data.counts.interview || 0
      }
    })
    // 面试数：云端投递状态里被推进到「邀约面试 / 已录用」的记录数
    cloudDB.fetchApplications(function (apps, ok) {
      if (!ok) return
      const n = apps.filter(function (a) {
        return a.status === '邀约面试' || a.status === '已录用'
      }).length
      const c = that.data.counts
      c.interview = n
      that.setData({ counts: c })
    })
  },

  // 跳到通用内容页
  goContent: function (e) {
    const type = e.currentTarget.dataset.type
    // 「我的收藏」走真正的收藏列表（list=faved）
    if (type === 'favlist') {
      wx.navigateTo({ url: '/pages/content/content?type=list&list=faved' })
      return
    }
    wx.navigateTo({ url: '/pages/content/content?type=' + type })
  },

  // 跳到列表页（已投递 / 已收藏 / 浏览）
  goList: function (e) {
    wx.navigateTo({ url: '/pages/content/content?type=list&list=' + e.currentTarget.dataset.type })
  },

  // 切换到招聘者身份
  switchToRecruiter: function () {
    wx.setStorageSync('jobRole', 'recruiter')
    wx.reLaunch({ url: '/pages/rhome/rhome' })
  },

  clearRecords: function () {
    const that = this
    wx.showModal({
      title: '清空测试数据',
      content: '将删除云端的聊天记录、全部投递简历、面试安排和通知，同时清空本机缓存。恢复成干净的小程序，此操作不可撤销。',
      confirmText: '确认清空',
      confirmColor: '#e85d5d',
      success: function (res) {
        if (!res.confirm) return
        wx.showLoading({ title: '清空中…', mask: true })
        // 先清本机（聊天页会先读本机缓存当首屏，顺序错了会出现"清了还在"）
        cloudDB.wipeLocalBusinessData()
        cloudDB.clearAllHidden()
        try { wx.setStorageSync('myJobRecords', { applied: [], faved: [], viewed: [] }) } catch (e) {}
        that.setData({ counts: { applied: 0, faved: 0, viewed: 0 } })
        cloudDB.wipeAllTestData(function (name, n) {
          console.log('[清空]', name, n)
        }, function (result, ok) {
          const left = cloudDB.verifyLocalCleared()
          if (that.refreshAll) that.refreshAll()
          wx.hideLoading()
          if (!ok) {
            wx.showModal({
              title: '部分数据未清空',
              content: '可能是集合权限限制。请把 application / chat / notice 三个集合权限设为「所有用户可读写」后重试。',
              showCancel: false
            })
            return
          }
          if (left.length) {
            wx.showModal({
              title: '有缓存未能删除',
              content: '本机仍有 ' + left.length + ' 条缓存未清掉，可尝试关闭小程序重新进入。',
              showCancel: false
            })
            return
          }
          wx.showToast({ title: '已清空', icon: 'success' })
        })
      }
    })
  }
})
