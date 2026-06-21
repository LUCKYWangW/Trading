const db = wx.cloud.database()

Page({
  data: {
    detail: {},
    loading: true,
    isMine: false
  },

  onLoad: function(options) {
    if (options.id) {
      this.setData({ id: options.id })
      this.loadDetail()
    }
  },

  loadDetail: function() {
    var that = this
    db.collection('goods').doc(this.data.id).get()
      .then(function(res) {
        var detail = res.data
        var date = new Date(detail.createTime)
        detail.timeStr = date.getFullYear() + '/' + (date.getMonth()+1) + '/' + date.getDate()

        var openid = wx.getStorageSync('openid')
        
        // 处理图片
        if (detail.images && detail.images.length > 0) {
          that.getImageUrl(detail.images[0], function(url) {
            detail.images[0] = url
            that.setData({
              detail: detail,
              isMine: (detail._openid === openid),
              loading: false
            })
          })
        } else {
          that.setData({
            detail: detail,
            isMine: (detail._openid === openid),
            loading: false
          })
        }
      })
      .catch(function(err) {
        console.error('加载详情失败:', err)
        that.setData({ loading: false })
        wx.showToast({ title: '加载失败', icon: 'none' })
      })
  },

  // 获取单张图片临时链接
  getImageUrl: function(fileID, callback) {
    wx.cloud.callFunction({
      name: 'getFileUrl',
      data: { fileID: fileID },
      success: function(res) {
        if (res.result.success) {
          callback(res.result.url)
        } else {
          callback(fileID)
        }
      },
      fail: function() {
        callback(fileID)
      }
    })
  },

  deleteGoods: function() {
    var that = this
    wx.showModal({
      title: '确认下架',
      content: '确定要下架该商品吗？',
      success: function(res) {
        if (res.confirm) {
          wx.showLoading({ title: '下架中...' })
          db.collection('goods').doc(that.data.id).remove()
            .then(function() {
              wx.hideLoading()
              wx.showToast({ title: '已下架', icon: 'success' })
              setTimeout(function() {
                wx.navigateBack()
              }, 1000)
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