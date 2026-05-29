 
const Job = require('../models/Job')
const asyncHandler = require('express-async-handler')

const createJob = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    company,
    location,
    jobType,
    salary,
    skillsRequired,
    experience,
    openings,
    deadline,
  } = req.body

  if (!title || !description || !company || !location || !deadline) {
    res.status(400)
    throw new Error('Please fill in all required fields')
  }

  const job = await Job.create({
    title,
    description,
    company,
    location,
    jobType,
    salary,
    skillsRequired,
    experience,
    openings,
    deadline,
    postedBy: req.user._id,
  })

  res.status(201).json(job)
})

const getAllJobs = asyncHandler(async (req, res) => {
  const { keyword, location, jobType, experience, minSalary, maxSalary } = req.query

  let filter = { status: 'open' }

  if (keyword) {
    filter.$or = [
      { title:       { $regex: keyword, $options: 'i' } },
      { company:     { $regex: keyword, $options: 'i' } },
      { description: { $regex: keyword, $options: 'i' } },
    ]
  }

  if (location) {
    filter.location = { $regex: location, $options: 'i' }
  }

  if (jobType) {
    filter.jobType = jobType
  }

  if (experience) {
    filter.experience = experience
  }

  if (minSalary) {
    filter['salary.min'] = { $gte: Number(minSalary) }
  }

  if (maxSalary) {
    filter['salary.max'] = { $lte: Number(maxSalary) }
  }

  const jobs = await Job.find(filter)
    .populate('postedBy', 'name email profilePicture')
    .sort({ createdAt: -1 })

  res.status(200).json({
    count: jobs.length,
    jobs,
  })
})

const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('postedBy', 'name email profilePicture')

  if (!job) {
    res.status(404)
    throw new Error('Job not found')
  }

  res.status(200).json(job)
})

const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)

  if (!job) {
    res.status(404)
    throw new Error('Job not found')
  }

  if (job.postedBy.toString() !== req.user._id.toString()) {
    res.status(403)
    throw new Error('You are not authorized to update this job')
  }

  const updatedJob = await Job.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  )

  res.status(200).json(updatedJob)
})

const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)

  if (!job) {
    res.status(404)
    throw new Error('Job not found')
  }

  if (job.postedBy.toString() !== req.user._id.toString()) {
    res.status(403)
    throw new Error('You are not authorized to delete this job')
  }

  await job.deleteOne()

  res.status(200).json({ message: 'Job removed successfully' })
})

const getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user._id })
    .sort({ createdAt: -1 })

  res.status(200).json({
    count: jobs.length,
    jobs,
  })
})

module.exports = {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  getMyJobs,
}