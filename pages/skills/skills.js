// pages/skills/skills.js —— 技能选岗（问卷式分步）
const app = getApp()

const skillMap = {
  '后端开发': ['Java', 'Spring Boot', 'MySQL', 'Redis'],
  '前端开发': ['Vue', 'JavaScript', 'HTML/CSS', 'Git'],
  '移动端开发': ['Android', 'Kotlin', 'Java'],
  '鸿蒙开发': ['ArkTS', 'ArkUI', 'HarmonyOS'],
  '软件测试': ['功能测试', '自动化测试', '接口测试', '测试用例'],
  '嵌入式开发': ['C/C++', '嵌入式 Linux', '驱动开发'],
  '数据开发': ['Python', 'SQL', 'ETL']
}
const iconMap = {
  server: '/images/dir-server.png', code: '/images/dir-code.png',
  phone: '/images/dir-phone.png', harmony: '/images/dir-star.png',
  test: '/images/dir-check.png', chip: '/images/dir-chip.png',
  data: '/images/dir-data.png'
}

Page({
  onShow: function () {
    if (app && app.updateTabBadge) app.updateTabBadge()
  },

  data: {
    steps: ['选方向', '选技能', '选学历'],
    step: 1,
    currentStepName: '选方向',
    canNext: false,
    directions: [],
    selectedDir: '',
    skillOptions: [],
    selectedSkill: '',
    degrees: ['不限', '大专', '本科', '本科在读', '硕士'],
    degree: '',
    keyword: ''
  },

  onLoad: function () {
    const directions = app.globalData.directions.map(function (d) {
      return Object.assign({}, d, { icon: iconMap[d.icon] || '/images/dir-star.png' })
    })
    this.setData({ directions: directions })
  },

  // 第 1 题：就业方向
  selectDir: function (e) {
    const name = e.currentTarget.dataset.name
    this.setData({
      selectedDir: name,
      skillOptions: skillMap[name] || [],
      selectedSkill: '',
      canNext: true
    })
  },

  // 第 2 题：技术栈
  selectSkill: function (e) {
    this.setData({ selectedSkill: e.currentTarget.dataset.skill, canNext: true })
  },

  // 第 3 题：学历 + 关键词（学历默认"不限"即可继续）
  selectDegree: function (e) {
    this.setData({ degree: e.currentTarget.dataset.degree, canNext: true })
  },
  onInput: function (e) {
    this.setData({ keyword: e.detail.value })
  },

  next: function () {
    if (this.data.step < 3) {
      if (!this.data.canNext) {
        wx.showToast({ title: '先选一个再继续哦', icon: 'none' })
        return
      }
      const step = this.data.step + 1
      this.setData({ step: step, currentStepName: this.data.steps[step - 1], canNext: false })
    } else {
      this.viewMatches()
    }
  },

  prev: function () {
    if (this.data.step > 1) {
      const step = this.data.step - 1
      this.setData({ step: step, currentStepName: this.data.steps[step - 1], canNext: true })
    }
  },

  reset: function () {
    this.setData({
      step: 1, currentStepName: '选方向', canNext: false, selectedDir: '', selectedSkill: '',
      skillOptions: [], degree: '', keyword: ''
    })
    wx.showToast({ title: '已重新填写', icon: 'none' })
  },

  // 找职位是 tabBar 页，不能带参数跳转，用本地缓存传筛选条件
  viewMatches: function () {
    wx.setStorageSync('jobFilter', {
      dir: this.data.selectedDir,
      skill: this.data.selectedSkill,
      degree: this.data.degree === '不限' || !this.data.degree ? '' : this.data.degree,
      keyword: this.data.keyword,
      category: '全部'
    })
    wx.switchTab({ url: '/pages/jobs/jobs' })
  }
})
