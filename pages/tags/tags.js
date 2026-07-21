// pages/tags/tags.js
const storage = require('../../utils/storage')

Page({
  data: {
    tags: []
  },

  onShow() {
    this.loadTags()
  },

  loadTags() {
    const tags = storage.getAllTags()
    this.setData({ tags })
  },

  onTagTap(e) {
    const name = e.currentTarget.dataset.name
    // 跳转到首页并搜索该标签
    wx.switchTab({
      url: '/pages/index/index',
      success: () => {
        // 通过全局变量传递搜索关键词
        const pages = getCurrentPages()
        const indexPage = pages[pages.length - 1]
        if (indexPage && indexPage.setData) {
          indexPage.setData({ searchKeyword: name })
          indexPage.onSearchInput({ detail: { value: name } })
        }
      }
    })
  },

  onDeleteTag(e) {
    const name = e.currentTarget.dataset.name
    const that = this
    wx.showModal({
      title: '删除标签',
      content: `确定要删除标签「#${name}」吗？\n（仅删除标签，诗歌内容不受影响）`,
      confirmColor: '#C0392B',
      success(res) {
        if (res.confirm) {
          // 从所有诗歌中移除该标签
          const data = storage.loadData()
          data.poems = data.poems.map(p => {
            if (p.tags && p.tags.includes(name)) {
              p.tags = p.tags.filter(t => t !== name)
            }
            return p
          })
          storage.saveData(data)
          wx.showToast({ title: '已删除', icon: 'success' })
          that.loadTags()
        }
      }
    })
  }
})