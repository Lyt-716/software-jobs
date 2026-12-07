// app.js —— 小程序入口
App({
  onLaunch() {
    // 初始化云开发（环境用"当前环境"，免费体验版也能用）
    if (wx.cloud) {
      try {
        wx.cloud.init({ env: wx.cloud.DYNAMIC_CURRENT_ENV, traceUser: false })
      } catch (e) {
        console.error('云开发初始化失败，将使用本地数据', e)
      }
    }

    // 启动时读取本地缓存的"我的求职记录"
    const records = wx.getStorageSync('myJobRecords')
    if (!records) {
      wx.setStorageSync('myJobRecords', {
        applied: [],   // 模拟投递的职位 id
        faved: [],     // 收藏的职位 id
        viewed: []     // 浏览过的职位 id
      })
    }

    // 首次启动：把 10 个种子职位搬进云数据库（已搬过就跳过）
    const cloudDB = require('./utils/cloud.js')
    cloudDB.seedIfEmpty(function (ok) {
      if (!ok) console.log('云数据库不可用或未建表，使用本地数据')
    })
    // 把本地已收藏但云端缺失的收藏补同步上去
    cloudDB.syncMissingFavs()

    // 【一次性清空测试数据】
    // 用户要求"给我一个干净的小程序重新测试"。这里做一次性开关：
    // 本机没记过 CLEAN_FLAG 就自动清空云端 chat/application/notice 一次，清完打标记，
    // 之后再也不会重复执行。想再清一次：把本机缓存清了重进，或去「我的 - 清空测试数据」手动点。
    // 【注意】标记名带版本号 v2：上一版用的是 testDataCleared_v1，
    // 那个版本本机缓存没清干净，所以换新标记让它必然再执行一次
    const CLEAN_FLAG = 'testDataCleared_v2'
    const CLEAN_ON_BOOT = true   // 改成 false 就关掉启动自动清空
    if (CLEAN_ON_BOOT && !wx.getStorageSync(CLEAN_FLAG)) {
      wx.setStorageSync(CLEAN_FLAG, Date.now())
      // ① 先清本机（这一步必须最先做：聊天页会先读本机缓存当首屏，
      //    上一版漏清了 chatHist_* 开头的 key，导致云端清了、本机还在 → 用户点进去照样看到历史）
      cloudDB.wipeLocalBusinessData()
      cloudDB.clearAllHidden()
      try { wx.setStorageSync('myJobRecords', { applied: [], faved: [], viewed: [] }) } catch (e) {}
      // ② 再清云端，清完做一次本机复查
      cloudDB.wipeAllTestData(null, function (result) {
        const left = cloudDB.verifyLocalCleared()
        console.log('[启动清空] 云端结果', result, '｜本机残留', left)
        // ③ 清完刷新角标 + 通知各页面重载（如果有页面已打开）
        const app = getApp()
        if (app && app.updateTabBadge) setTimeout(function () { app.updateTabBadge() }, 800)
      })
    }

    // 启动就算一次未读角标，让「消息」tab 一进来就有红点
    this.updateTabBadge()
  },

  // 求职者底部 tabBar「消息」角标 = 对方发来但没看的条数 + 未读状态通知
  // 各页面 onShow 都会调，保证红点始终是最新的
  updateTabBadge() {
    if (wx.getStorageSync('jobRole') === 'recruiter') return
    const cloud = require('./utils/cloud.js')
    cloud.fetchChatMsgs((list, ok) => {
      if (!ok) return
      const bySession = {}
      list.forEach((d) => {
        if (!d.session || d.from === 'seeker') return
        if (d.session.indexOf('chat-talent-') === 0) return
        const seen = cloud.getSeenTs(d.session, 'seeker')
        if ((d.ts || 0) > seen) bySession[d.session] = (bySession[d.session] || 0) + 1
      })
      let total = 0
      Object.keys(bySession).forEach((k) => { total += bySession[k] })
      if (total > 0) {
        wx.setTabBarBadge({ index: 3, text: total > 99 ? '99+' : String(total) })
      } else {
        wx.removeTabBarBadge({ index: 3 })
      }
    })
  },

  // 全局数据
  globalData: {
    // 软件工程技术专业常见的就业方向
    directions: [
      { name: '后端开发', count: 3, icon: 'server' },
      { name: '前端开发', count: 2, icon: 'code' },
      { name: '移动端开发', count: 2, icon: 'phone' },
      { name: '鸿蒙开发', count: 2, icon: 'harmony' },
      { name: '软件测试', count: 2, icon: 'test' },
      { name: '嵌入式开发', count: 1, icon: 'chip' },
      { name: '数据开发', count: 1, icon: 'data' }
    ],
    // 虚构的招聘企业（练习用，非真实公司）
    companies: [
      { name: '星河科技', count: 3 },
      { name: '云途信息', count: 2 },
      { name: '智联软件', count: 2 },
      { name: '蓝鲸数据', count: 2 },
      { name: '格物智能', count: 2 },
      { name: '远航网络', count: 1 },
      { name: '星辰科技', count: 1 },
      { name: '简云科技', count: 1 }
    ]
  }
})
