const mongoose = require('mongoose')

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
    },

    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Applicant reference is required'],
    },

    coverLetter: {
      type: String,
      trim: true,
      default: '',
    },

    resumeUrl: {
      type: String,
      default: '',
    },

    status: {
      type: String,
      enum: ['pending', 'reviewing', 'accepted', 'rejected'],
      default: 'pending',
    },

    appliedAt: {
      type: Date,
      default: Date.now,
    },

    seenByEmployer: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

applicationSchema.index({ job: 1, applicant: 1 }, { unique: true })

const Application = mongoose.model('Application', applicationSchema)

module.exports = Application