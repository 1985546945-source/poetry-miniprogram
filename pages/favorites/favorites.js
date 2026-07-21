// pages/favorites/favorites.js
const storage = require('../../utils/storage')

Page({
  data: {
    poems: []
  },

  onShow() {
    this.loadFavorites()
  },

  loadFavorites() {
    const allPoems = storage.getPoems()
    const favorites = allPoems
      .filter(p => p.isFavorite)
      .map(p => ({
        ...p,
        dateStr: this.formatDate(p.createdAt)
      }))
    this.setData({ poems: favorites })
  },

  formatDate(timestamp) {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${month}.${day}`
  },

  onBack() {
    wx.navigateBack()
  },

  onPoemTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    })
  },

  onUnlike(e) {
    const id = e.currentTarget.dataset.id
    const that = this
    wx.showModal({
      title: '取消喜欢',
      content: '确定要取消喜欢这首诗吗？',
      success(res) {
        if (res.confirm) {
          storage.toggleFavorite(id)
          that.loadFavorites()
          wx.showToast({ title: '已取消喜欢', icon: 'none' })
        }
      }
    })
  },

  onGoHome() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
})