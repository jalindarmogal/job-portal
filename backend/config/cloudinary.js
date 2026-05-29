const cloudinary = require('cloudinary').v2
const { CloudinaryStorage } = require('multer-storage-cloudinary')
const multer = require('multer')

console.log('Cloudinary config loading...')
console.log('Cloud name:', process.env.CLOUDINARY_CLOUD_NAME)
console.log('API Key:', process.env.CLOUDINARY_API_KEY)

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const resumeStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'job-portal/resumes',
    allowed_formats: ['pdf'],
    resource_type: 'raw',
  },
})

const profilePictureStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'job-portal/profile-pictures',
    allowed_formats: ['jpg', 'jpeg', 'png'],
    transformation: [{ width: 400, height: 400, crop: 'fill' }],
  },
})

const uploadResume = multer({
  storage: resumeStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
})

const uploadProfilePicture = multer({
  storage: profilePictureStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
})

module.exports = { uploadResume, uploadProfilePicture, cloudinary }