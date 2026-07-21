// app.js
App({
  globalData: {
    penName: ''
  },

  onLaunch() {
    const penName = wx.getStorageSync('penName') || '匿名'
    this.globalData.penName = penName
  },

  setPenName(name) {
    this.globalData.penName = name
    wx.setStorageSync('penName', name)
  }
})