// 招聘者「我的」
// 【注意】必须 require rnav：下面 calcUnread 用到 rnav.calcUnread，
// 漏 require 会直接报 "rnav is not defined"，整页白屏（已踩过这个坑）
const rnav = require('../../utils/rnav.js')

const PAGES = {
  home: '/pages/rhome/rhome',
  jobs: '/pages/rjobs/rjobs',
  talent: '/pages/rtalent/rtalent',
  msg: '/pages/rmsg/rmsg',
  mine: '/pages/rmine/rmine'
}

Page({
  data: {
    active: 'mine',
    rUnread: 0
  },
  calcUnread: rnav.calcUnread,
  goRPage: function (e) {
    const page = e.currentTarget.dataset.page
    if (PAGES[page]) wx.redirectTo({ url: PAGES[page] })
  },
  onShow: function () {
    rnav.calcUnread(this)
  },
  switchBack: function () {
    wx.setStorageSync('jobRole', 'seeker')
    wx.switchTab({ url: '/pages/index/index' })
  },
  showAbout: function () {
    wx.showModal({
      title: '关于招聘者中心',
      content: '可在「职位管理」发布职位（公司名自己填），人才库显示平台上的投递简历与推荐人才。',
      showCancel: false
    })
  },

  // 清空全部测试数据：聊天记录 / 投递简历 / 面试 / 通知
  clearTestData: function () {
    wx.showModal({
      title: '清空测试数据',
      content: '将删除云端的聊天记录、全部投递简历、面试安排和通知，恢复成一个干净的小程序。此操作不可撤销。',
      confirmText: '确认清空',
      confirmColor: '#e85d5d',
      success: function (res) {
        if (!res.confirm) return
        wx.showLoading({ title: '清空中…', mask: true })
        // 先清本机（聊天页会先读本机缓存当首屏，顺序错了会出现"清了还在"）
        cloudDB.wipeLocalBusinessData()
        cloudDB.clearAllHidden()
        try { wx.setStorageSync('myJobRecords', { applied: [], faved: [], viewed: [] }) } catch (e) {}
        cloudDB.wipeAllTestData(function (name, n) {
          console.log('[清空]', name, n)
        }, function (result, ok) {
          const left = cloudDB.verifyLocalCleared()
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
