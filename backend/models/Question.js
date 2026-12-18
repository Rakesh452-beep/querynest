const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true, trim: true },
    source: { type: String, enum: ['community', 'student', 'ai', 'system'], default: 'community' },
  },
  { timestamps: true }
)

const questionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
    autoAnswerStatus: { type: String, enum: ['pending', 'generated', 'needs-clarification', 'failed'], default: 'pending' },
    autoAnswerError: { type: String, default: '' },
    conversation: { type: [messageSchema], default: [] },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Question', questionSchema)
