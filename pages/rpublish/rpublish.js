const cloudDB = require('../../utils/cloud.js')

Page({
  data: {
    form: {
      category: '社会招聘',
      company: '',
      title: '',
      salary: '',
      city: '',
      degree: '',
      skill: '',
      intro: '',
      responsibility: '',
      requirement: ''
    },
    cats: ['实习岗位', '校园招聘', '社会招聘'],
    cities: ['广州', '深圳', '珠海', '佛山', '东莞', '惠州', '中山', '江门', '肇庆'],
    degrees: ['不限', '大专及以上', '本科及以上', '本科在读']
  },

  pickCat: function (e) {
    const form = this.data.form
    form.category = e.currentTarget.dataset.v
    this.setData({ form: form })
  },
  onInput: function (e) {
    const form = this.data.form
    form[e.currentTarget.dataset.key] = e.detail.value
    this.setData({ form: form })
  },
  onCity: function (e) {
    const form = this.data.form
    form.city = this.data.cities[Number(e.detail.value)]
    this.setData({ form: form })
  },
  onDegree: function (e) {
    const form = this.data.form
    form.degree = this.data.degrees[Number(e.detail.value)]
    this.setData({ form: form })
  },

  publish: function () {
    const that = this
    const f = this.data.form
    if (!f.company.trim()) { wx.showToast({ title: '先填公司名称', icon: 'none' }); return }
    if (!f.title.trim()) { wx.showToast({ title: '先填职位名称', icon: 'none' }); return }
    if (!f.responsibility.trim()) { wx.showToast({ title: '写几条工作职责', icon: 'none' }); return }
    if (!f.requirement.trim()) { wx.showToast({ title: '写几条任职要求', icon: 'none' }); return }
    wx.showLoading({ title: '发布中…' })
    cloudDB.addRecruiterJob(f, function (ok) {
      wx.hideLoading()
      if (ok) {
        wx.showToast({ title: '已发布到云端', icon: 'success' })
        setTimeout(function () { wx.navigateBack() }, 900)
      } else {
        wx.showModal({
          title: '发布失败',
          content: '云端不可用。请检查云开发环境是否开启后重试。',
          showCancel: false
        })
      }
    })
  },

  goBack: function () { wx.navigateBack() }
})
