const cloud = require('wx-server-sdk')
cloud.init()

exports.main = async (event, context) => {
  const { fileID } = event
  try {
    const result = await cloud.getTempFileURL({
      fileList: [fileID]
    })
    return {
      success: true,
      url: result.fileList[0].tempFileURL
    }
  } catch (err) {
    return {
      success: false,
      err: err
    }
  }
}