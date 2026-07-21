// pages/profile/profile.js
const storage = require('../../utils/storage')

Page({
  data: {
    penName: '匿名',
    stats: {
      poems: 0,
      collections: 0,
      tags: 0,
      favorites: 0
    }
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const penName = wx.getStorageSync('penName') || '匿名'
    const data = storage.loadData()
    const poems = data.poems || []
    const collections = data.collections || []
    
    // 统计标签数量
    const tagSet = new Set()
    poems.forEach(p => {
      if (p.tags) p.tags.forEach(t => tagSet.add(t))
    })

    // 统计喜欢的诗歌数量
    const favorites = poems.filter(p => p.isFavorite).length

    this.setData({
      penName,
      stats: {
        poems: poems.length,
        collections: collections.length,
        tags: tagSet.size,
        favorites: favorites
      }
    })
  },

  // 修改笔名
  onEditPenName() {
    const that = this
    wx.showModal({
      title: '修改笔名',
      editable: true,
      placeholderText: '请输入新笔名',
      content: this.data.penName,
      success(res) {
        if (res.confirm && res.content) {
          const name = res.content.trim()
          if (name) {
            wx.setStorageSync('penName', name)
            that.loadData()
            wx.showToast({ title: '笔名已更新', icon: 'success' })
          }
        }
      }
    })
  },

  // 我喜欢的诗
  onFavoritesTap() {
    wx.navigateTo({
      url: '/pages/favorites/favorites'
    })
  },

  // 数据备份（导出）
  onBackupTap() {
    const backup = require('../../utils/backup.js')
    const result = backup.exportData()
    
    if (result.success) {
      const fs = wx.getFileSystemManager()
      fs.saveFile({
        tempFilePath: result.path,
        success: (res) => {
          wx.shareFileMessage({
            filePath: res.savedFilePath,
            success: () => {
              wx.showToast({ title: '✅ 备份文件已导出', icon: 'success' })
            },
            fail: () => {
              wx.showModal({
                title: '备份已生成',
                content: `文件已生成，请到文件管理器查看：\n${result.name}`,
                showCancel: false
              })
            }
          })
        },
        fail: (err) => {
          console.error('保存失败', err)
          wx.showModal({
            title: '备份已生成',
            content: `文件已生成：${result.name}\n文件路径：${result.path}`,
            showCancel: false
          })
        }
      })
    } else {
      wx.showToast({ title: '备份失败：' + result.error, icon: 'none' })
    }
  },

  // 数据恢复（导入）
  onRestoreTap() {
    const that = this
    const backup = require('../../utils/backup.js')
    
    backup.importData()
      .then((importedData) => {
        wx.showModal({
          title: '选择导入方式',
          content: '请选择如何导入数据',
          confirmText: '合并',
          cancelText: '覆盖',
          success(res) {
            const mode = res.confirm ? 'merge' : 'overwrite'
            const result = backup.executeImport(importedData, mode)
            
            if (result.success) {
              wx.showToast({ 
                title: `✅ 导入成功！共 ${result.count} 首诗歌`,
                icon: 'success',
                duration: 2000
              })
              that.loadData()
            } else {
              wx.showToast({ title: '导入失败：' + result.error, icon: 'none' })
            }
          }
        })
      })
      .catch((err) => {
        if (err.message !== '已取消') {
          wx.showToast({ title: err.message || '导入失败', icon: 'none' })
        }
      })
  },

  // 设置
  onSettingsTap() {
    wx.navigateTo({
      url: '/pages/settings/settings'
    })
  },

  // 关于
  onAboutTap() {
    wx.showModal({
      title: '关于 诗·集',
      content: '「诗·集」是一款个人诗歌收纳工具。\n\n- 所有数据保存在本地\n- 无需登录，无需网络\n- 为你收纳每一份诗意\n\n版本 1.0.0',
      showCancel: false,
      confirmText: '知道了'
    })
  }
})