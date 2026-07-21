// pages/export/export.js
const storage = require('../../utils/storage')

Page({
  data: {
    poem: null,
    selectedTemplate: 'white'
  },

  onLoad(options) {
    if (options.id) {
      const id = parseInt(options.id)
      const poem = storage.getPoemById(id)
      if (poem) {
        this.setData({ poem })
      } else {
        wx.showToast({ title: '诗歌不存在', icon: 'error' })
        setTimeout(() => wx.navigateBack(), 1000)
      }
    } else {
      wx.showToast({ title: '参数错误', icon: 'error' })
      setTimeout(() => wx.navigateBack(), 1000)
    }
  },

  onSelectTemplate(e) {
    const template = e.currentTarget.dataset.template
    this.setData({ selectedTemplate: template })
  },

  onGenerate() {
    const { poem, selectedTemplate } = this.data
    if (!poem) return

    wx.navigateTo({
      url: `/pages/export-preview/export-preview?id=${poem.id}&template=${selectedTemplate}`
    })
  },

  onBack() {
    wx.navigateBack()
  }
})