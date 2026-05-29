 
const express = require('express')
const router = express.Router()
const {
  uploadResume,
  uploadProfilePicture,
} = require('../controllers/uploadController')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')
const {
  uploadResume: resumeUpload,
  uploadProfilePicture: pictureUpload,
} = require('../config/cloudinary')

router.post(
  '/resume',
  protect,
  authorizeRoles('seeker'),
  resumeUpload.single('resume'),
  uploadResume
)

router.post(
  '/profile-picture',
  protect,
  pictureUpload.single('profilePicture'),
  uploadProfilePicture
)

module.exports = router