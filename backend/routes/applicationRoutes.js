 
const express = require('express')
const router = express.Router()
const {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  withdrawApplication,
} = require('../controllers/applicationController')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')

router.post(
  '/apply/:jobId',
  protect,
  authorizeRoles('seeker'),
  applyToJob
)

router.get(
  '/my',
  protect,
  authorizeRoles('seeker'),
  getMyApplications
)

router.get(
  '/job/:jobId',
  protect,
  authorizeRoles('employer', 'admin'),
  getJobApplications
)

router.patch(
  '/:id/status',
  protect,
  authorizeRoles('employer', 'admin'),
  updateApplicationStatus
)

router.delete(
  '/:id/withdraw',
  protect,
  authorizeRoles('seeker'),
  withdrawApplication
)

module.exports = router