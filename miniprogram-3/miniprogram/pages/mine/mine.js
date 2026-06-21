const db = wx.cloud.database()

Page({
  data: {
    myGoods: []
  },

  onShow: function() {
    this.loadMyGoods()
  },

  loadMyGoods: function() {
    var that = this
    var openid = wx.getStorageSync('openid')

    console.log('当前 openid:', openid)

    if (!openid) {
      console.log('openid 为空，尝试重新获取')
      wx.cloud.callFunction({
        name: 'login',
        success: function(res) {
          var newOpenid = res.result.openid
          wx.setStorageSync('openid', newOpenid)
          console.log('重新获取到 openid:', newOpenid)
          that.queryGoods(newOpenid)
        },
        fail: function(err) {
          console.error('获取 openid 失败', err)
          wx.showToast({ title: '加载失败', icon: 'none' })
        }
      })
    } else {
      that.queryGoods(openid)
    }
  },

  queryGoods: function(openid) {
    var that = this
    db.collection('goods')
      .where({
        _openid: openid
      })
      .orderBy('createTime', 'desc')
      .get()
      .then(function(res) {
        console.log('查询到商品数:', res.data.length)
        var list = res.data.map(function(item) {
          var date = new Date(item.createTime)
          item.timeStr = (date.getMonth() + 1) + '/' + date.getDate()
          return item
        })
        that.setData({ myGoods: list })
      })
      .catch(function(err) {
        console.error('查询失败', err)
      })
  },

  goDetail: function(e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + id
    })
  },

  deleteGoods: function(e) {
    var that = this
    var id = e.currentTarget.dataset.id

    wx.showModal({
      title: '确认下架',
      content: '确定要下架该商品吗？',
      success: function(res) {
        if (res.confirm) {
          wx.showLoading({ title: '下架中...' })
          db.collection('goods').doc(id).remove()
            .then(function() {
              wx.hideLoading()
              wx.showToast({ title: '已下架', icon: 'success' })
              that.loadMyGoods()
            })
            .catch(function(err) {
              wx.hideLoading()
              wx.showToast({ title: '下架失败', icon: 'none' })
              console.error('下架失败', err)
            })
        }
      }
    })
  }
})