const mongoose = require('mongoose')

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a job title'],
      trim: true,
    },

    description: {
      type: String,
      required: [true, 'Please add a job description'],
      trim: true,
    },

    company: {
      type: String,
      required: [true, 'Please add a company name'],
      trim: true,
    },

    location: {
      type: String,
      required: [true, 'Please add a location'],
      trim: true,
    },

    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'internship', 'freelance'],
      default: 'full-time',
    },

    salary: {
      min: {
        type: Number,
        default: 0,
      },
      max: {
        type: Number,
        default: 0,
      },
    },

    skillsRequired: {
      type: [String],
      default: [],
    },

    experience: {
      type: String,
      enum: ['fresher', '1-2 years', '2-5 years', '5+ years'],
      default: 'fresher',
    },

    openings: {
      type: Number,
      default: 1,
    },

    deadline: {
      type: Date,
      required: [true, 'Please add an application deadline'],
    },

    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

const Job = mongoose.model('Job', jobSchema)

module.exports = Job