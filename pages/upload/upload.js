// pages/upload/upload.js
const storage = require('../../utils/storage')

Page({
  data: {
    isEdit: false,
    editId: null,
    title: '',
    author: '',
    content: '',
    tags: [],
    tagInput: '',
    mood: '',
    collections: [],
    isFavorite: false,
    canPublish: false
  },

  onLoad(options) {
    const penName = wx.getStorageSync('penName') || '匿名'
    this.setData({ author: penName })
    this.loadCollections()

    if (options.id) {
      const poem = storage.getPoemById(parseInt(options.id))
      if (poem) {
        this.setData({
          isEdit: true,
          editId: poem.id,
          title: poem.title || '',
          author: poem.author || penName,
          content: poem.content || '',
          tags: poem.tags || [],
          mood: poem.mood || '',
          isFavorite: poem.isFavorite || false
        })
        this.markSelectedCollections(poem.collectionIds || [])
      }
    }

    this.updatePublishState()
  },

  loadCollections() {
    const cols = storage.getCollections()
    this.setData({
      collections: cols.map(c => ({ ...c, selected: false }))
    })
  },

  markSelectedCollections(selectedIds) {
    const collections = this.data.collections.map(c => ({
      ...c,
      selected: selectedIds.includes(c.id)
    }))
    this.setData({ collections })
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value })
    this.updatePublishState()
  },

  onAuthorInput(e) {
    this.setData({ author: e.detail.value })
    this.updatePublishState()
  },

  onContentInput(e) {
    this.setData({ content: e.detail.value })
    this.updatePublishState()
  },

  onTagInput(e) {
    this.setData({ tagInput: e.detail.value })
  },

  onTagConfirm() {
    const tag = this.data.tagInput.trim()
    if (!tag) return
    if (this.data.tags.length >= 5) {
      wx.showToast({ title: '最多添加5个标签', icon: 'none' })
      return
    }
    if (this.data.tags.includes(tag)) {
      wx.showToast({ title: '标签已存在', icon: 'none' })
      this.setData({ tagInput: '' })
      return
    }
    this.setData({
      tags: [...this.data.tags, tag],
      tagInput: ''
    })
  },

  onRemoveTag(e) {
    const index = e.currentTarget.dataset.index
    const tags = this.data.tags.filter((_, i) => i !== index)
    this.setData({ tags })
  },

  onMoodInput(e) {
    this.setData({ mood: e.detail.value })
  },

  onCollectionToggle(e) {
    const index = e.currentTarget.dataset.index
    const collections = this.data.collections.map((c, i) => ({
      ...c,
      selected: i === index ? !c.selected : c.selected
    }))
    this.setData({ collections })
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
            const collections = this.data.collections.map(c => ({
              ...c,
              selected: c.id === collection.id ? true : c.selected
            }))
            collections.push({ ...collection, selected: true })
            this.setData({ collections })
            wx.showToast({ title: '诗集已创建', icon: 'success' })
          }
        }
      }
    })
  },

  onToggleFavorite() {
    this.setData({ isFavorite: !this.data.isFavorite })
  },

  updatePublishState() {
    const { title, author, content } = this.data
    const canPublish = title.trim() !== '' && author.trim() !== '' && content.trim() !== ''
    this.setData({ canPublish })
  },

  onBack() {
    wx.navigateBack()
  },

  onPublish() {
    if (!this.data.canPublish) {
      wx.showToast({ title: '请填写标题、作者和正文', icon: 'none' })
      return
    }

    const { title, author, content, tags, mood, collections, isFavorite, isEdit, editId } = this.data
    const selectedCollectionIds = collections.filter(c => c.selected).map(c => c.id)

    const poemData = {
      title: title.trim(),
      author: author.trim(),
      content: content.trim(),
      tags: tags,
      mood: mood.trim(),
      collectionIds: selectedCollectionIds,
      isFavorite: isFavorite
    }

    let result
    if (isEdit && editId) {
      result = storage.updatePoem(editId, poemData)
      this.updateCollectionRelations(editId, selectedCollectionIds)
    } else {
      result = storage.addPoem(poemData)
      this.updateCollectionRelations(result.id, selectedCollectionIds)
    }

    if (result) {
      wx.showToast({
        title: isEdit ? '已保存' : '发布成功！',
        icon: 'success'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 800)
    } else {
      wx.showToast({ title: '保存失败，请重试', icon: 'error' })
    }
  },

  updateCollectionRelations(poemId, collectionIds) {
    const data = storage.loadData()
    data.collections.forEach(c => {
      if (c.poemIds) {
        c.poemIds = c.poemIds.filter(id => id !== poemId)
      }
    })
    collectionIds.forEach(cId => {
      const collection = data.collections.find(c => c.id === cId)
      if (collection) {
        if (!collection.poemIds) collection.poemIds = []
        if (!collection.poemIds.includes(poemId)) {
          collection.poemIds.push(poemId)
        }
      }
    })
    storage.saveData(data)
  }
})