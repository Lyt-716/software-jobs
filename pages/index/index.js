// pages/index/index.js —— 首页（职位流风格）
const app = getApp()
const data = require('../../utils/data.js')

Page({
  onShow: function () {
    if (app && app.updateTabBadge) app.updateTabBadge()
  },

  data: {
    tabs: [
      { name: '推荐', cat: '' },
      { name: '实习', cat: '实习岗位' },
      { name: '校招', cat: '校园招聘' },
      { name: '社招', cat: '社会招聘' }
    ],
    activeTab: 0,
    cities: ['全部', '广州', '深圳', '珠海', '佛山', '东莞', '惠州', '中山', '江门', '肇庆'],
    activeCity: '全部',
    jobList: [],
    total: 0,
    banners: [
      '/images/banner-1.png',
      '/images/banner-2.png',
      '/images/banner-3.png'
    ]
  },

  onLoad: function () {
    this.applyFilter()
  },

  // 按当前 tab + 城市过滤职位
  applyFilter: function () {
    const tab = this.data.tabs[this.data.activeTab]
    const city = this.data.activeCity
    const list = data.jobs.filter(function (j) {
      const okCat = !tab.cat || j.category === tab.cat
      const okCity = city === '全部' || j.location === city
      return okCat && okCity
    }).map(function (j) {
      return Object.assign({}, j, { shortTags: j.tags.slice(0, 3) })
    })
    this.setData({ jobList: list, total: list.length })
  },

  onTab: function (e) {
    this.setData({ activeTab: Number(e.currentTarget.dataset.index) }, this.applyFilter)
  },

  onCity: function (e) {
    this.setData({ activeCity: e.currentTarget.dataset.city }, this.applyFilter)
  },

  goSearch: function () {
    wx.switchTab({ url: '/pages/jobs/jobs' })
  },

  goSkills: function () {
    wx.switchTab({ url: '/pages/skills/skills' })
  },

  goGuide: function () {
    wx.navigateTo({ url: '/pages/content/content?type=guide' })
  },

  goDetail: function (e) {
    wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id })
  },

  goAllJobs: function () {
    wx.switchTab({ url: '/pages/jobs/jobs' })
  }
})
