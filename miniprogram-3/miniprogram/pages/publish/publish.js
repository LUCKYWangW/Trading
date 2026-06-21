const db = wx.cloud.database()

Page({
  data: {
    title: '',
    desc: '',
    price: '',
    category: '',
    contact: '',
    categories: ['数码', '书籍', '生活用品', '其他'],
    images: []
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value })
  },

  onDescInput(e) {
    this.setData({ desc: e.detail.value })
  },

  onPriceInput(e) {
    this.setData({ price: e.detail.value })
  },

  onContactInput(e) {
    this.setData({ contact: e.detail.value })
  },

  onCategoryChange(e) {
    this.setData({ category: this.data.categories[e.detail.value] })
  },

  chooseImage: async function() {
    var remain = 3 - this.data.images.length
    if (remain <= 0) {
      wx.showToast({ title: '最多上传3张', icon: 'none' })
      return
    }

    var that = this
    var res = await wx.chooseImage({
      count: remain,
      sizeType: ['compressed']
    })

    var tempFiles = res.tempFilePaths
    var currentImages = that.data.images

    that.setData({
      images: currentImages.concat(tempFiles)
    })

    wx.showLoading({ title: '上传中...' })

    try {
      var uploadPromises = tempFiles.map(function(file, index) {
        var cloudPath = 'goods/' + Date.now() + '_' + index + '.jpg'
        return wx.cloud.uploadFile({
          cloudPath: cloudPath,
          filePath: file
        })
      })

      var results = await Promise.all(uploadPromises)
      var fileIDs = results.map(function(r) { return r.fileID })

      var finalImages = that.data.images.map(function(item) {
        var tempIndex = tempFiles.indexOf(item)
        if (tempIndex !== -1) {
          return fileIDs[tempIndex]
        }
        return item
      })

      that.setData({
        images: finalImages
      })

      wx.hideLoading()
      wx.showToast({ title: '上传成功', icon: 'success' })

    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '上传失败', icon: 'none' })
      console.error('上传失败', err)
      that.setData({
        images: currentImages
      })
    }
  },

  deleteImage: function(e) {
    var index = e.currentTarget.dataset.index
    var images = this.data.images
    images.splice(index, 1)
    this.setData({ images: images })
  },

  submit: async function() {
    var that = this
    var title = this.data.title
    var desc = this.data.desc
    var price = this.data.price
    var category = this.data.category
    var contact = this.data.contact
    var images = this.data.images

    if (!title.trim()) {
      wx.showToast({ title: '请输入标题', icon: 'none' })
      return
    }
    if (!price || parseFloat(price) <= 0) {
      wx.showToast({ title: '请输入有效价格', icon: 'none' })
      return
    }
    if (!category) {
      wx.showToast({ title: '请选择分类', icon: 'none' })
      return
    }
    if (images.length === 0) {
      wx.showToast({ title: '请上传商品图片', icon: 'none' })
      return
    }

    var hasTemp = images.some(function(item) {
      return item.indexOf('http://tmp') !== -1
    })
    if (hasTemp) {
      wx.showToast({ title: '图片还在上传中，请稍候', icon: 'none' })
      return
    }

    wx.showLoading({ title: '发布中...' })

    try {
      await db.collection('goods').add({
        data: {
          title: title.trim(),
          desc: desc.trim(),
          price: parseFloat(price),
          category: category,
          contact: contact.trim() || '未提供',
          images: images,
          createTime: new Date(),
          status: 'available'
        }
      })

      wx.hideLoading()
      wx.showToast({ title: '发布成功', icon: 'success' })

      that.setData({
        title: '',
        desc: '',
        price: '',
        category: '',
        contact: '',
        images: []
      })

      setTimeout(function() {
        wx.switchTab({ url: '/pages/home/home' })
      }, 1500)

    } catch (err) {
      wx.hideLoading()
      wx.showToast({ title: '发布失败，请重试', icon: 'none' })
      console.error('发布失败', err)
    }
  }
})