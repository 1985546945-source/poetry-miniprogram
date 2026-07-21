// pages/index/index.js
const storage = require('../../utils/storage')

Page({
  data: {
    penName: '匿名',
    poems: [],
    filteredPoems: [],
    searchKeyword: '',
    // 筛选相关
    showFilterPanel: false,
    allTags: [],
    allCollections: [],
    selectedFilterTag: '',
    selectedFilterCollection: '',
  },

  onLoad() {
    const penName = wx.getStorageSync('penName') || '匿名'
    this.setData({ penName })
    this.loadPoems()
    this.loadFilterData()
  },

  onShow() {
    this.loadPoems()
  },

  loadPoems() {
    const poems = storage.getPoems()
    this.setData({
      poems,
      filteredPoems: poems
    })
  },

  loadFilterData() {
    const tags = storage.getAllTags()
    const collections = storage.getCollections()
    this.setData({
      allTags: tags,
      allCollections: collections
    })
  },

  // 搜索输入
  onSearchInput(e) {
    const keyword = e.detail.value.trim().toLowerCase()
    this.setData({ searchKeyword: keyword })
    this.applyFilters(keyword)
  },

  // 应用所有筛选条件
  applyFilters(keyword) {
    const { poems, selectedFilterTag, selectedFilterCollection } = this.data
    let filtered = poems

    // 关键词搜索
    if (keyword) {
      filtered = filtered.filter(p => {
        const title = (p.title || '').toLowerCase()
        const author = (p.author || '').toLowerCase()
        const content = (p.content || '').toLowerCase()
        const tags = (p.tags || []).join(' ').toLowerCase()
        const mood = (p.mood || '').toLowerCase()
        return title.includes(keyword) || author.includes(keyword) ||
               content.includes(keyword) || tags.includes(keyword) ||
               mood.includes(keyword)
      })
    }

    // 标签筛选
    if (selectedFilterTag) {
      filtered = filtered.filter(p => (p.tags || []).includes(selectedFilterTag))
    }

    // 诗集筛选
    if (selectedFilterCollection) {
      filtered = filtered.filter(p => (p.collectionIds || []).includes(selectedFilterCollection))
    }

    this.setData({ filteredPoems: filtered })
  },

  // ===== 筛选面板 =====
  onFilterTap() {
    this.loadFilterData()
    this.setData({ showFilterPanel: true })
  },

  onCloseFilter() {
    this.setData({ showFilterPanel: false })
  },

  onSelectTagFilter(e) {
    const name = e.currentTarget.dataset.name
    this.setData({ selectedFilterTag: name })
  },

  onClearTagFilter() {
    this.setData({ selectedFilterTag: '' })
  },

  onSelectCollectionFilter(e) {
    const id = e.currentTarget.dataset.id
    this.setData({ selectedFilterCollection: id })
  },

  onClearCollectionFilter() {
    this.setData({ selectedFilterCollection: '' })
  },

  onResetFilter() {
    this.setData({
      selectedFilterTag: '',
      selectedFilterCollection: '',
      searchKeyword: ''
    })
    this.applyFilters('')
    this.onCloseFilter()
    wx.showToast({ title: '已重置筛选', icon: 'none' })
  },

  // ===== 其他方法 =====
  onPoemTap(e) {
    const { poem } = e.detail
    wx.navigateTo({
      url: `/pages/detail/detail?id=${poem.id}`
    })
  },

  onUploadTap() {
    wx.navigateTo({
      url: '/pages/upload/upload'
    })
  }
})