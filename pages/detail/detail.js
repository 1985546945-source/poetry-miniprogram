// pages/detail/detail.js
const storage = require('../../utils/storage')

Page({
  data: {
    poem: null,
    poemCollections: [],
    createdDate: ''
  },

  onLoad(options) {
    if (options.id) {
      const id = parseInt(options.id)
      const poem = storage.getPoemById(id)
      if (poem) {
        this.setData({ poem })
        this.formatDate(poem.createdAt)
        this.loadCollections(poem.collectionIds || [])
      } else {
        wx.showToast({ title: '诗歌不存在', icon: 'error' })
        setTimeout(() => wx.navigateBack(), 1000)
      }
    }
  },

  onShow() {
    if (this.data.poem) {
      const refreshed = storage.getPoemById(this.data.poem.id)
      if (refreshed) {
        this.setData({ poem: refreshed })
        this.loadCollections(refreshed.collectionIds || [])
      }
    }
  },

  formatDate(timestamp) {
    if (!timestamp) return
    const date = new Date(timestamp)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    this.setData({ createdDate: `${year}.${month}.${day}` })
  },

  loadCollections(collectionIds) {
    const allCollections = storage.getCollections()
    const poemCollections = allCollections.filter(c => collectionIds.includes(c.id))
    this.setData({ poemCollections })
  },

  onBack() {
    wx.navigateBack()
  },

  onMenuTap() {
    const that = this
    wx.showActionSheet({
      itemList: ['✏️ 编辑', '🗑️ 删除'],
      success(res) {
        if (res.tapIndex === 0) {
          that.onEdit()
        } else if (res.tapIndex === 1) {
          that.onDelete()
        }
      }
    })
  },

  onToggleFavorite() {
    const { poem } = this.data
    if (!poem) return
    const result = storage.toggleFavorite(poem.id)
    if (result) {
      this.setData({ poem: result })
      wx.showToast({
        title: result.isFavorite ? '已喜欢 ❤️' : '已取消喜欢',
        icon: 'none'
      })
    }
  },

  onEdit() {
    wx.navigateTo({
      url: `/pages/upload/upload?id=${this.data.poem.id}`
    })
  },

  onDelete() {
    const that = this
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复，确定要删除这首诗吗？',
      confirmColor: '#C0392B',
      success(res) {
        if (res.confirm) {
          storage.deletePoem(that.data.poem.id)
          wx.showToast({ title: '已删除', icon: 'success' })
          setTimeout(() => wx.navigateBack(), 600)
        }
      }
    })
  },

  // ✅ 导出图片 - 跳转到模板选择页
  onExport() {
    wx.navigateTo({
      url: `/pages/export/export?id=${this.data.poem.id}`
    })
  }
})