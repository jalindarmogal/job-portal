 
const express = require('express')
const router = express.Router()
const {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  getMyJobs,
} = require('../controllers/jobController')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')

router.get('/',                                                    getAllJobs)
router.get('/myjobs',  protect, authorizeRoles('employer'),        getMyJobs)
router.get('/:id',                                                 getJobById)
router.post('/',       protect, authorizeRoles('employer','admin'), createJob)
router.put('/:id',     protect, authorizeRoles('employer','admin'), updateJob)
router.delete('/:id',  protect, authorizeRoles('employer','admin'), deleteJob)

module.exports = router