// utils/backup.js
const storage = require('./storage.js')

/**
 * 导出数据为 JSON 文件
 */
function exportData() {
  try {
    const data = storage.loadData()
    const jsonStr = JSON.stringify(data, null, 2)
    const fileName = `诗集备份_${getDateStr()}.json`
    
    // 写入临时文件
    const fs = wx.getFileSystemManager()
    const tempPath = `${wx.env.USER_DATA_PATH}/${fileName}`
    fs.writeFileSync(tempPath, jsonStr, 'utf-8')
    
    return { success: true, path: tempPath, name: fileName }
  } catch (e) {
    console.error('导出失败', e)
    return { success: false, error: e.message }
  }
}

/**
 * 选择并导入 JSON 文件
 * @param {string} mode - 'overwrite' 或 'merge'
 */
function importData(mode) {
  return new Promise((resolve, reject) => {
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      extension: ['json'],
      success(res) {
        const file = res.tempFiles[0]
        const fs = wx.getFileSystemManager()
        try {
          const content = fs.readFileSync(file.path, 'utf-8')
          const importedData = JSON.parse(content)
          
          // 验证数据格式
          if (!importedData.poems || !Array.isArray(importedData.poems)) {
            reject(new Error('无效的数据文件格式'))
            return
          }
          
          resolve(importedData)
        } catch (e) {
          reject(new Error('文件读取失败：' + e.message))
        }
      },
      fail(err) {
        if (err.errMsg.includes('cancel')) {
          reject(new Error('已取消'))
        } else {
          reject(new Error('选择文件失败'))
        }
      }
    })
  })
}

/**
 * 执行导入（覆盖或合并）
 */
function executeImport(importedData, mode) {
  try {
    const currentData = storage.loadData()
    
    if (mode === 'overwrite') {
      // 直接覆盖
      storage.saveData(importedData)
      return { success: true, count: importedData.poems.length }
    } else {
      // 合并模式
      const mergedData = mergeData(currentData, importedData)
      storage.saveData(mergedData)
      return { success: true, count: mergedData.poems.length }
    }
  } catch (e) {
    console.error('导入失败', e)
    return { success: false, error: e.message }
  }
}

/**
 * 合并数据（保留 ID 去重）
 */
function mergeData(current, imported) {
  const result = {
    poems: [],
    collections: [],
    nextId: Math.max(current.nextId || 1, imported.nextId || 1)
  }
  
  // 合并诗歌（按 id 去重）
  const poemMap = {}
  current.poems.forEach(p => { poemMap[p.id] = p })
  imported.poems.forEach(p => { poemMap[p.id] = p })
  result.poems = Object.values(poemMap)
  
  // 合并诗集（按 id 去重）
  const collectionMap = {}
  current.collections.forEach(c => { collectionMap[c.id] = c })
  imported.collections.forEach(c => { collectionMap[c.id] = c })
  result.collections = Object.values(collectionMap)
  
  // 更新 nextId
  result.poems.forEach(p => {
    if (p.id >= result.nextId) result.nextId = p.id + 1
  })
  
  return result
}

/**
 * 获取当前日期字符串
 */
function getDateStr() {
  const date = new Date()
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}${m}${d}`
}

module.exports = {
  exportData,
  importData,
  executeImport
}