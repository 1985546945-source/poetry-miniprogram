// utils/storage.js
const STORAGE_KEY = 'poems_data'

// 默认数据结构
function getDefaultData() {
  return {
    poems: [],        // 所有诗歌
    collections: [],  // 所有诗集
    tags: [],         // 所有标签（自动生成）
    nextId: 1
  }
}

// 读取所有数据
function loadData() {
  try {
    const raw = wx.getStorageSync(STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw)
    }
  } catch (e) {
    console.error('读取数据失败', e)
  }
  return getDefaultData()
}

// 保存所有数据
function saveData(data) {
  try {
    wx.setStorageSync(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (e) {
    console.error('保存数据失败', e)
    return false
  }
}

// 获取所有诗歌（按时间倒序）
function getPoems() {
  const data = loadData()
  return data.poems.sort((a, b) => b.createdAt - a.createdAt)
}

// 获取单首诗歌
function getPoemById(id) {
  const data = loadData()
  return data.poems.find(p => p.id === id) || null
}

// 添加诗歌
function addPoem(poem) {
  const data = loadData()
  poem.id = data.nextId++
  poem.createdAt = Date.now()
  poem.updatedAt = Date.now()
  data.poems.push(poem)
  saveData(data)
  return poem
}

// 更新诗歌
function updatePoem(id, updates) {
  const data = loadData()
  const index = data.poems.findIndex(p => p.id === id)
  if (index === -1) return null
  data.poems[index] = { ...data.poems[index], ...updates, updatedAt: Date.now() }
  saveData(data)
  return data.poems[index]
}

// 删除诗歌
function deletePoem(id) {
  const data = loadData()
  data.poems = data.poems.filter(p => p.id !== id)
  saveData(data)
  return true
}

// 切换喜欢状态
function toggleFavorite(id) {
  const data = loadData()
  const poem = data.poems.find(p => p.id === id)
  if (!poem) return null
  poem.isFavorite = !poem.isFavorite
  poem.updatedAt = Date.now()
  saveData(data)
  return poem
}

// 获取所有诗集
function getCollections() {
  const data = loadData()
  return data.collections || []
}

// 添加诗集
function addCollection(name, description = '') {
  const data = loadData()
  const collection = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 4),
    name,
    description,
    poemIds: [],
    createdAt: Date.now()
  }
  data.collections.push(collection)
  saveData(data)
  return collection
}

// 获取所有标签（统计使用次数）
function getAllTags() {
  const data = loadData()
  const tagMap = {}
  data.poems.forEach(p => {
    if (p.tags && p.tags.length) {
      p.tags.forEach(tag => {
        if (!tagMap[tag]) tagMap[tag] = 0
        tagMap[tag]++
      })
    }
  })
  // 按使用次数排序
  return Object.keys(tagMap)
    .map(name => ({ name, count: tagMap[name] }))
    .sort((a, b) => b.count - a.count)
}

module.exports = {
  loadData,
  saveData,
  getPoems,
  getPoemById,
  addPoem,
  updatePoem,
  deletePoem,
  toggleFavorite,
  getCollections,
  addCollection,
  getAllTags
}