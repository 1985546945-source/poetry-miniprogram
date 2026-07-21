// pages/collection-detail/collection-detail.js
const storage = require('../../utils/storage')

Page({
  data: {
    collection: null,
    poems: [],
    collectionId: ''
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ collectionId: options.id })
      this.loadData()
    }
  },

  onShow() {
    if (this.data.collectionId) {
      this.loadData()
    }
  },

  loadData() {
    const collections = storage.getCollections()
    const collection = collections.find(c => c.id === this.data.collectionId)
    if (!collection) {
      wx.showToast({ title: '诗集不存在', icon: 'error' })
      setTimeout(() => wx.navigateBack(), 1000)
      return
    }

    // 获取该诗集下的所有诗歌
    const allPoems = storage.loadData().poems || []
    const poemIds = collection.poemIds || []
    const poems = allPoems
      .filter(p => poemIds.includes(p.id))
      .sort((a, b) => b.createdAt - a.createdAt)
      .map(p => ({
        ...p,
        dateStr: this.formatDate(p.createdAt)
      }))

    this.setData({
      collection,
      poems
    })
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

  onMenuTap() {
    const that = this
    wx.showActionSheet({
      itemList: ['编辑名称', '删除诗集'],
      success(res) {
        if (res.tapIndex === 0) {
          that.onEditName()
        } else if (res.tapIndex === 1) {
          that.onDelete()
        }
      }
    })
  },

  onEditName() {
    const that = this
    wx.showModal({
      title: '修改诗集名称',
      editable: true,
      placeholderText: '请输入新名称',
      content: this.data.collection.name,
      success(res) {
        if (res.confirm && res.content) {
          const name = res.content.trim()
          if (name) {
            const data = storage.loadData()
            const collection = data.collections.find(c => c.id === that.data.collectionId)
            if (collection) {
              collection.name = name
              storage.saveData(data)
              wx.showToast({ title: '已修改', icon: 'success' })
              that.loadData()
            }
          }
        }
      }
    })
  },

  onDelete() {
    const that = this
    wx.showModal({
      title: '确认删除',
      content: `确定要删除诗集「${this.data.collection.name}」吗？\n（诗歌本身不会被删除）`,
      confirmColor: '#C0392B',
      success(res) {
        if (res.confirm) {
          const data = storage.loadData()
          data.collections = data.collections.filter(c => c.id !== that.data.collectionId)
          storage.saveData(data)
          wx.showToast({ title: '已删除', icon: 'success' })
          setTimeout(() => wx.navigateBack(), 600)
        }
      }
    })
  },

  onPoemTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    })
  },

  onGoHome() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
})