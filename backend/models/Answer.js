const mongoose = require('mongoose')

const answerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    body: { type: String, required: true, trim: true },
    source: { type: String, enum: ['community', 'faculty', 'auto'], default: 'community' },
    needsClarification: { type: Boolean, default: false },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Answer', answerSchema)
