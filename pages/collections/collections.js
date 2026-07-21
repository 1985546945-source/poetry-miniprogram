// pages/collections/collections.js
const storage = require('../../utils/storage')

Page({
  data: {
    collections: []
  },

  onShow() {
    this.loadCollections()
  },

  loadCollections() {
    const collections = storage.getCollections()
    // 为每个诗集计算诗歌数量
    const allPoems = storage.loadData().poems || []
    const collectionsWithCount = collections.map(c => {
      const poemIds = c.poemIds || []
      return {
        ...c,
        poemIds: poemIds,
        cover: c.cover || '📖',
        // 取第一首诗作为封面（如果有的话）
        // 这里用 emoji 作为封面，保持简单
      }
    })
    this.setData({ collections: collectionsWithCount })
  },

  onNewCollection() {
    wx.showModal({
      title: '新建诗集',
      editable: true,
      placeholderText: '请输入诗集名称',
      success: (res) => {
        if (res.confirm && res.content) {
          const name = res.content.trim()
          if (name) {
            const collection = storage.addCollection(name)
            wx.showToast({ title: '诗集已创建', icon: 'success' })
            this.loadCollections()
          } else {
            wx.showToast({ title: '名称不能为空', icon: 'none' })
          }
        }
      }
    })
  },

  onCollectionTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/collection-detail/collection-detail?id=${id}`
    })
  }
})