 
const express = require('express')
const router = express.Router()
const {
  getUserProfile,
  updateUserProfile,
  updateProfilePicture,
  updateResumeUrl,
  deleteUserAccount,
  getAllUsers,
  deleteUserByAdmin,
} = require('../controllers/userController')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')

router.get(
  '/profile',
  protect,
  getUserProfile
)

router.put(
  '/profile',
  protect,
  updateUserProfile
)

router.patch(
  '/profile/picture',
  protect,
  updateProfilePicture
)

router.patch(
  '/profile/resume',
  protect,
  updateResumeUrl
)

router.delete(
  '/profile',
  protect,
  deleteUserAccount
)

router.get(
  '/admin/all',
  protect,
  authorizeRoles('admin'),
  getAllUsers
)

router.delete(
  '/admin/:id',
  protect,
  authorizeRoles('admin'),
  deleteUserByAdmin
)

module.exports = router