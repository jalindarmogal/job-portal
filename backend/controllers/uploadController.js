const asyncHandler = require('express-async-handler')
const User = require('../models/User')
const { cloudinary } = require('../config/cloudinary')

const uploadResume = asyncHandler(async (req, res) => {
  console.log('Upload route hit')
  console.log('req.file:', req.file)
  console.log('req.user:', req.user)

  if (!req.file) {
    res.status(400)
    throw new Error('Please upload a PDF file')
  }

  const user = await User.findById(req.user._id)

  if (user.resumeUrl) {
    const publicId = user.resumeUrl.split('/').slice(-1)[0].split('.')[0]
    try {
      await cloudinary.uploader.destroy(
        `job-portal/resumes/${publicId}`,
        { resource_type: 'raw' }
      )
    } catch (err) {
      console.log('Old resume delete failed:', err.message)
    }
  }

  user.resumeUrl = req.file.path
  await user.save()

  res.status(200).json({
    message: 'Resume uploaded successfully',
    resumeUrl: req.file.path,
  })
})

const uploadProfilePicture = asyncHandler(async (req, res) => {
  console.log('Profile picture route hit')
  console.log('req.file:', req.file)

  if (!req.file) {
    res.status(400)
    throw new Error('Please upload an image file')
  }

  const user = await User.findById(req.user._id)

  if (user.profilePicture) {
    const publicId = user.profilePicture.split('/').slice(-1)[0].split('.')[0]
    try {
      await cloudinary.uploader.destroy(
        `job-portal/profile-pictures/${publicId}`
      )
    } catch (err) {
      console.log('Old picture delete failed:', err.message)
    }
  }

  user.profilePicture = req.file.path
  await user.save()

  res.status(200).json({
    message: 'Profile picture uploaded successfully',
    profilePicture: req.file.path,
  })
})

module.exports = { uploadResume, uploadProfilePicture }