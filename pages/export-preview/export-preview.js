// pages/export-preview/export-preview.js
const storage = require('../../utils/storage')
const { drawPoemCard } = require('../../utils/canvas.js')

Page({
  data: {
    poem: null,
    template: 'white',
    imagePath: '',
    isGenerating: true,
    errorMsg: ''
  },

  onLoad(options) {
    if (options.id && options.template) {
      const id = parseInt(options.id)
      const poem = storage.getPoemById(id)
      if (poem) {
        this.setData({ poem, template: options.template })
        // 延迟绘制，确保 canvas 已渲染
        setTimeout(() => {
          this.drawCard()
        }, 500)
      } else {
        wx.showToast({ title: '诗歌不存在', icon: 'error' })
        setTimeout(() => wx.navigateBack(), 1000)
      }
    } else {
      wx.showToast({ title: '参数错误', icon: 'error' })
      setTimeout(() => wx.navigateBack(), 1000)
    }
  },

  drawCard() {
    const { poem, template } = this.data
    if (!poem) {
      this.setData({ errorMsg: '诗歌数据为空', isGenerating: false })
      return
    }

    wx.showLoading({ title: '生成中...' })

    // 调用 Canvas 绘制
    drawPoemCard(poem, template, (tempFilePath) => {
      wx.hideLoading()
      if (tempFilePath) {
        this.setData({ 
          imagePath: tempFilePath, 
          isGenerating: false 
        })
        wx.showToast({ title: '生成成功', icon: 'success' })
      } else {
        this.setData({ 
          errorMsg: '生成失败，请重试', 
          isGenerating: false 
        })
      }
    })
  },

  onSave() {
    const { imagePath } = this.data
    if (!imagePath) {
      wx.showToast({ title: '图片还未生成', icon: 'none' })
      return
    }

    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.writePhotosAlbum']) {
          this.saveImage(imagePath)
        } else {
          wx.authorize({
            scope: 'scope.writePhotosAlbum',
            success: () => {
              this.saveImage(imagePath)
            },
            fail: () => {
              wx.showModal({
                title: '需要相册权限',
                content: '请允许小程序访问您的相册，以便保存图片',
                success: (res) => {
                  if (res.confirm) {
                    wx.openSetting()
                  }
                }
              })
            }
          })
        }
      }
    })
  },

  saveImage(filePath) {
    wx.saveImageToPhotosAlbum({
      filePath: filePath,
      success: () => {
        wx.showToast({
          title: '✅ 已保存到相册',
          icon: 'success',
          duration: 2000
        })
      },
      fail: (err) => {
        console.error('保存失败', err)
        wx.showToast({
          title: '保存失败，请重试',
          icon: 'none'
        })
      }
    })
  },

  onRegenerate() {
    wx.navigateBack()
  },

  onBack() {
    wx.navigateBack()
  }
})