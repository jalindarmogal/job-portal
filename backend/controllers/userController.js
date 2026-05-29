 
const User = require('../models/User')
const asyncHandler = require('express-async-handler')

const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    location: user.location,
    profilePicture: user.profilePicture,
    resumeUrl: user.resumeUrl,
    createdAt: user.createdAt,
  })
})

const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  const { name, phone, location } = req.body

  if (name) user.name = name
  if (phone) user.phone = phone
  if (location) user.location = location

  if (req.body.password) {
    if (req.body.password.length < 6) {
      res.status(400)
      throw new Error('Password must be at least 6 characters')
    }
    user.password = req.body.password
  }

  const updatedUser = await user.save()

  res.status(200).json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    phone: updatedUser.phone,
    location: updatedUser.location,
    profilePicture: updatedUser.profilePicture,
    resumeUrl: updatedUser.resumeUrl,
  })
})

const updateProfilePicture = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  if (!req.body.profilePicture) {
    res.status(400)
    throw new Error('Please provide a profile picture URL')
  }

  user.profilePicture = req.body.profilePicture
  await user.save()

  res.status(200).json({
    message: 'Profile picture updated successfully',
    profilePicture: user.profilePicture,
  })
})

const updateResumeUrl = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  if (!req.body.resumeUrl) {
    res.status(400)
    throw new Error('Please provide a resume URL')
  }

  user.resumeUrl = req.body.resumeUrl
  await user.save()

  res.status(200).json({
    message: 'Resume updated successfully',
    resumeUrl: user.resumeUrl,
  })
})

const deleteUserAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  await user.deleteOne()

  res.status(200).json({
    message: 'Account deleted successfully',
  })
})

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password')

  res.status(200).json({
    count: users.length,
    users,
  })
})

const deleteUserByAdmin = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)

  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }

  if (user.role === 'admin') {
    res.status(400)
    throw new Error('Cannot delete an admin account')
  }

  await user.deleteOne()

  res.status(200).json({
    message: 'User deleted by admin successfully',
  })
})

module.exports = {
  getUserProfile,
  updateUserProfile,
  updateProfilePicture,
  updateResumeUrl,
  deleteUserAccount,
  getAllUsers,
  deleteUserByAdmin,
}