const db = wx.cloud.database()

Page({
  data: {
    categories: [
      { name: '全部', value: 'all' },
      { name: '数码', value: '数码' },
      { name: '书籍', value: '书籍' },
      { name: '生活用品', value: '生活用品' },
      { name: '其他', value: '其他' }
    ],
    currentCategory: 'all',
    goodsList: [],
    loading: false
  },

  onShow: function() {
    this.loadGoods()
  },

  loadGoods: function() {
    var that = this
    this.setData({ loading: true })

    var query = db.collection('goods')
    if (this.data.currentCategory !== 'all') {
      query = query.where({
        category: this.data.currentCategory
      })
    }

    query.orderBy('createTime', 'desc').get()
      .then(function(res) {
        var list = res.data.map(function(item) {
          var date = new Date(item.createTime)
          item.timeStr = (date.getMonth() + 1) + '/' + date.getDate()
          return item
        })
        // 处理图片URL
        that.getImageUrls(list, function(updatedList) {
          that.setData({ goodsList: updatedList, loading: false })
        })
      })
      .catch(function(err) {
        console.error('加载商品失败:', err)
        that.setData({ loading: false })
        wx.showToast({ title: '加载失败', icon: 'none' })
      })
  },

  // 通过云函数获取图片临时链接
  getImageUrls: function(list, callback) {
    var count = 0
    var total = list.length
    if (total === 0) {
      callback(list)
      return
    }

    for (var i = 0; i < list.length; i++) {
      var item = list[i]
      if (!item.images || item.images.length === 0) {
        count++
        if (count === total) {
          callback(list)
        }
        continue
      }

      wx.cloud.callFunction({
        name: 'getFileUrl',
        data: { fileID: item.images[0] },
        success: function(res) {
          if (res.result.success) {
            item.images[0] = res.result.url
          }
          count++
          if (count === total) {
            callback(list)
          }
        },
        fail: function(err) {
          console.error('获取图片URL失败:', err)
          count++
          if (count === total) {
            callback(list)
          }
        }
      })
    }
  },

  switchCategory: function(e) {
    var value = e.currentTarget.dataset.value
    this.setData({ currentCategory: value }, function() {
      this.loadGoods()
    })
  },

  goDetail: function(e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + id
    })
  }
})