// pages/settings/settings.js
Page({
  data: {
    fontSize: 'medium',
    fontSizeMap: {
      small: 14,
      medium: 16,
      large: 18
    },
    backupReminder: true
  },

  onLoad() {
    const fontSize = wx.getStorageSync('fontSize') || 'medium'
    const backupReminder = wx.getStorageSync('backupReminder') !== false
    this.setData({ fontSize, backupReminder })
    this.applyFontSize(fontSize)
  },

  onBack() {
    wx.navigateBack()
  },

  onFontSizeTap(e) {
    const size = e.currentTarget.dataset.size
    this.setData({ fontSize: size })
    wx.setStorageSync('fontSize', size)
    this.applyFontSize(size)
    wx.showToast({ title: `字体已切换`, icon: 'none' })
  },

  applyFontSize(size) {
    const map = {
      small: '14px',
      medium: '16px',
      large: '18px'
    }
    // 设置到页面根元素
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    if (currentPage && currentPage.setData) {
      // 通过全局变量传递
      getApp().globalData.fontSize = map[size]
    }
    // 也可以通过 setStorage 让其他页面读取
  },

  onToggleBackupReminder() {
    const newValue = !this.data.backupReminder
    this.setData({ backupReminder: newValue })
    wx.setStorageSync('backupReminder', newValue)
    wx.showToast({
      title: newValue ? '已开启备份提醒' : '已关闭备份提醒',
      icon: 'none'
    })
  }
})