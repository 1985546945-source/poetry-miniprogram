// components/status-bar/status-bar.js
Component({
  data: {
    statusBarHeight: 0,
    capsuleButtonHeight: 0,
  },

  lifetimes: {
    attached() {
      // 1. 获取系统信息，拿到状态栏高度
      const systemInfo = wx.getSystemInfoSync()
      const statusBarHeight = systemInfo.statusBarHeight || 20

      // 2. 获取微信右上角胶囊按钮的位置信息
      const menuButtonInfo = wx.getMenuButtonBoundingClientRect()
      
      // 3. 计算从状态栏底部到胶囊按钮底部的高度
      const capsuleBottom = menuButtonInfo.bottom || 0
      const capsuleButtonHeight = Math.max(0, capsuleBottom - statusBarHeight + 4)

      // 4. 把数据设置到组件中
      this.setData({
        statusBarHeight,
        capsuleButtonHeight,
      })
    }
  }
})