App({
  onLaunch: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        env: 'cloud1-d2gfgb84g9f061db3',
        traceUser: true,
      })
    }

    // 启动时获取 openid 并保存
    this.getOpenId()
  },

  getOpenId: function() {
    wx.cloud.callFunction({
      name: 'login',
      success: function(res) {
        var openid = res.result.openid
        wx.setStorageSync('openid', openid)
        console.log('openid 已保存:', openid)
      },
      fail: function(err) {
        console.error('获取 openid 失败:', err)
      }
    })
  }
})