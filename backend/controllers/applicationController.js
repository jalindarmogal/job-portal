 
const Application = require('../models/Application')
const Job = require('../models/Job')
const asyncHandler = require('express-async-handler')

const applyToJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId)

  if (!job) {
    res.status(404)
    throw new Error('Job not found')
  }

  if (job.status === 'closed') {
    res.status(400)
    throw new Error('This job is no longer accepting applications')
  }

  const alreadyApplied = await Application.findOne({
    job: req.params.jobId,
    applicant: req.user._id,
  })

  if (alreadyApplied) {
    res.status(400)
    throw new Error('You have already applied to this job')
  }

  const application = await Application.create({
    job: req.params.jobId,
    applicant: req.user._id,
    coverLetter: req.body.coverLetter || '',
    resumeUrl: req.user.resumeUrl || '',
  })

  res.status(201).json(application)
})

const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ applicant: req.user._id })
    .populate('job', 'title company location jobType salary status deadline')
    .sort({ createdAt: -1 })

  res.status(200).json({
    count: applications.length,
    applications,
  })
})

const getJobApplications = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId)

  if (!job) {
    res.status(404)
    throw new Error('Job not found')
  }

  if (job.postedBy.toString() !== req.user._id.toString()) {
    res.status(403)
    throw new Error('You are not authorized to view these applications')
  }

  const applications = await Application.find({ job: req.params.jobId })
    .populate('applicant', 'name email phone profilePicture resumeUrl')
    .sort({ createdAt: -1 })

  res.status(200).json({
    count: applications.length,
    applications,
  })
})

const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body

  const allowedStatus = ['pending', 'reviewing', 'accepted', 'rejected']

  if (!allowedStatus.includes(status)) {
    res.status(400)
    throw new Error('Invalid status value')
  }

  const application = await Application.findById(req.params.id)
    .populate('job')

  if (!application) {
    res.status(404)
    throw new Error('Application not found')
  }

  if (application.job.postedBy.toString() !== req.user._id.toString()) {
    res.status(403)
    throw new Error('You are not authorized to update this application')
  }

  application.status = status
  application.seenByEmployer = true
  await application.save()

  res.status(200).json(application)
})

const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)

  if (!application) {
    res.status(404)
    throw new Error('Application not found')
  }

  if (application.applicant.toString() !== req.user._id.toString()) {
    res.status(403)
    throw new Error('You are not authorized to withdraw this application')
  }

  if (application.status === 'accepted') {
    res.status(400)
    throw new Error('Cannot withdraw an accepted application')
  }

  await application.deleteOne()

  res.status(200).json({ message: 'Application withdrawn successfully' })
})

module.exports = {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  withdrawApplication,
}