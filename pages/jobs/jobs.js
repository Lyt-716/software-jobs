// pages/jobs/jobs.js —— 找职位逻辑
const data = require('../../utils/data.js')
const cloudDB = require('../../utils/cloud.js')

Page({
  data: {
    allJobs: [],
    filteredJobs: [],
    regions: ['全部城市', '广州', '深圳', '珠海', '佛山', '东莞', '惠州', '中山', '江门', '肇庆'],
    region: '全部城市',
    keyword: '',
    category: '全部',
    fromCloud: false,
    // 从「技能选岗」传过来的额外条件
    filterDir: '',
    filterSkill: '',
    filterDegree: ''
  },

  onLoad: function (options) {
    const that = this
    // 优先从云数据库拉职位；失败自动退回本地假数据
    cloudDB.fetchJobs(function (jobs, ok) {
      that.setData({ allJobs: jobs, fromCloud: ok }, function () {
        that.applyFilter()
      })
    })
    // 兼容 URL 参数（旧方式）
    if (options.dir || options.skill || options.degree || options.keyword) {
      this.setData({
        filterDir: options.dir || '',
        filterSkill: options.skill || '',
        filterDegree: options.degree || '',
        keyword: options.keyword || ''
      })
    }
  },

  onShow: function () {
    { const app = getApp(); if (app && app.updateTabBadge) app.updateTabBadge() }
    // 每次显示都读取缓存里的筛选条件（首页入口 / 技能选岗传过来的）
    const filter = wx.getStorageSync('jobFilter')
    if (filter) {
      this.setData({
        region: '全部城市',
        category: filter.category || '全部',
        filterDir: filter.dir || '',
        filterSkill: filter.skill || '',
        filterDegree: filter.degree || '',
        keyword: filter.keyword || ''
      })
      wx.removeStorageSync('jobFilter') // 读完就清掉，避免影响下次
    }
    this.applyFilter()
  },

  onRegionChange: function (e) {
    this.setData({ region: this.data.regions[e.detail.value] }, this.applyFilter)
  },

  onInput: function (e) {
    this.setData({ keyword: e.detail.value })
  },

  doSearch: function () {
    this.applyFilter()
  },

  switchCategory: function (e) {
    this.setData({ category: e.currentTarget.dataset.cat }, this.applyFilter)
  },

  clearFilter: function () {
    this.setData({
      region: '全部城市', keyword: '', category: '全部',
      filterDir: '', filterSkill: '', filterDegree: ''
    }, this.applyFilter)
  },

  // 根据多个条件过滤职位
  applyFilter: function () {
    const region = this.data.region
    const keyword = this.data.keyword.trim().toLowerCase()
    const category = this.data.category
    const dir = this.data.filterDir
    const skill = this.data.filterSkill
    const degree = this.data.filterDegree

    const result = this.data.allJobs.filter(function (job) {
      if (category !== '全部' && job.category !== category) return false
      if (region !== '全部城市' && job.location.indexOf(region) === -1) return false
      if (dir && job.direction !== dir) return false
      if (degree && degree !== '不限' && job.degree.indexOf(degree) === -1) return false
      if (skill && job.tags.indexOf(skill) === -1) return false
      if (keyword) {
        const text = (job.title + job.company + job.tags.join('')).toLowerCase()
        if (text.indexOf(keyword) === -1) return false
      }
      return true
    })
    this.setData({ filteredJobs: result })
  },

  goDetail: function (e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
  }
})
