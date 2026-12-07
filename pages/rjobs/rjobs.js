const rnav = require('../../utils/rnav.js')
const cloudDB = require('../../utils/cloud.js')
const DEFAULT_JOBS = [
  { id: 1, title: 'Java 后端开发', salary: '10-18K', city: '广州', skill: 'Java MySQL', status: '招聘中' },
  { id: 2, title: '软件测试工程师', salary: '8-13K', city: '深圳', skill: '功能测试 用例', status: '招聘中' },
  { id: 3, title: '鸿蒙应用开发', salary: '12-20K', city: '珠海', skill: 'ArkTS HarmonyOS', status: '已暂停' }
]

Page({
  data: {
    rUnread: 0,
    active: 'jobs',
    jobs: [],
    ons: 0
  },
  goRPage: rnav.goRPage,
  calcUnread: rnav.calcUnread,
  goPublish: function () {
    wx.navigateTo({ url: '/pages/rpublish/rpublish' })
  },
  onShow: function () {
    rnav.calcUnread(this)
    const that = this
    // 优先从云数据库拉"招聘者发布的职位"；失败退回本地缓存
    cloudDB.fetchRecruiterJobs(function (jobs, ok) {
      if (ok) {
        if (jobs.length === 0) {
          // 云端还没有招聘者职位 → 把本地旧发布的职位迁移上云
          const local = (wx.getStorageSync('rJobs') || []).filter(function (j) { return !j._id })
          if (local.length) {
            let done = 0
            local.forEach(function (j) {
              cloudDB.addRecruiterJob(
                { title: j.title, salary: j.salary, city: j.city, skill: j.skill },
                function () {
                  done++
                  if (done === local.length) {
                    cloudDB.fetchRecruiterJobs(function (js2, ok2) {
                      if (ok2) { that.refresh(js2); wx.showToast({ title: '已同步到云端', icon: 'none' }) }
                    })
                  }
                }
              )
            })
            return
          }
        }
        that.refresh(jobs)
      } else {
        that.refresh(wx.getStorageSync('rJobs') || DEFAULT_JOBS)
      }
    })
  },
  refresh: function (jobs) {
    // 补充展示字段（city/skillText），本地兜底也存一份
    jobs = jobs.map(function (j) {
      j.city = j.location || j.city || ''
      j.skillText = (j.tags && j.tags.length ? j.tags.join(' / ') : (j.skill || ''))
      return j
    })
    wx.setStorageSync('rJobs', jobs) // 本地也存一份兜底
    this.setData({
      jobs: jobs,
      ons: jobs.filter(function (j) { return j.status === '招聘中' }).length
    })
  },
  toggleStatus: function (e) {
    const that = this
    const id = e.currentTarget.dataset.id
    const job = this.data.jobs.filter(function (j) { return j.id === id })[0]
    if (!job) return
    const next = job.status === '招聘中' ? '已暂停' : '招聘中'
    if (job._id && cloudDB.available()) {
      cloudDB.updateJobStatus(job._id, next, function (ok) {
        if (ok) {
          cloudDB.fetchRecruiterJobs(function (jobs, ok2) { if (ok2) that.refresh(jobs) })
        } else {
          wx.showToast({ title: '云端操作失败', icon: 'none' })
        }
      })
    } else {
      const jobs = this.data.jobs.map(function (j) {
        if (j.id === id) j.status = next
        return j
      })
      this.refresh(jobs)
    }
  },
  removeJob: function (e) {
    const that = this
    const id = e.currentTarget.dataset.id
    const job = this.data.jobs.filter(function (j) { return j.id === id })[0]
    wx.showModal({
      title: '删除职位', content: '确定删除这个职位吗？',
      success: function (res) {
        if (!res.confirm) return
        if (job && job._id && cloudDB.available()) {
          cloudDB.removeJob(job._id, function (ok) {
            if (ok) {
              cloudDB.fetchRecruiterJobs(function (jobs, ok2) { if (ok2) that.refresh(jobs) })
            } else {
              wx.showToast({ title: '云端删除失败', icon: 'none' })
            }
          })
        } else {
          that.refresh(that.data.jobs.filter(function (j) { return j.id !== id }))
        }
      }
    })
  }
})
