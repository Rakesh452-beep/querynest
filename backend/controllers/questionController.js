const Question = require('../models/Question')
const Answer = require('../models/Answer')
const { generateAnswer } = require('../services/answerGenerator')

const buildQuestionHistory = (question) => [
  { role: 'user', content: `Subject: ${question.subject}\nTitle: ${question.title}\nDetails: ${question.description}` },
  ...(question.conversation || []).map((m) => ({ role: m.role, content: m.content })),
]

const saveAutoAnswer = async (question, { followUp = '' } = {}) => {
  const history = buildQuestionHistory(question)
  const generated = await generateAnswer({
    title: question.title,
    description: question.description,
    subject: question.subject,
    history,
    followUp,
  })

  await Answer.deleteMany({ question: question._id, source: 'auto' })
  await Answer.create({
    question: question._id,
    body: generated.answer,
    source: 'auto',
    needsClarification: !!generated.needsClarification,
  })

  if (followUp) {
    question.conversation.push({ role: 'user', content: followUp, source: 'community' })
  }
  question.conversation.push({ role: 'assistant', content: generated.answer, source: 'ai' })
  question.autoAnswerStatus = generated.needsClarification ? 'needs-clarification' : 'generated'
  question.autoAnswerError = ''
  await question.save()

  return generated
}

const createQuestion = async (req, res) => {
  try {
    const { title, description, subject } = req.body
    if (!title || !description || !subject) {
      return res.status(400).json({ message: 'Title, description and subject are required' })
    }
    const question = await Question.create({
      title,
      description,
      subject,
      conversation: [],
    })
    try {
      await saveAutoAnswer(question)
    } catch (error) {
      console.error('Auto answer generation failed:', error.message)
      question.autoAnswerStatus = 'failed'
      question.autoAnswerError = error.message || 'AI generation failed'
      await question.save()
    }
    res.status(201).json(question)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const generateAutoAnswer = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
    if (!question) return res.status(404).json({ message: 'Question not found' })
    const followUp = typeof req.body?.followUp === 'string' ? req.body.followUp.trim() : ''
    await saveAutoAnswer(question, { followUp })
    const answer = await Answer.findOne({ question: question._id, source: 'auto' })
    res.json({ answer, status: question.autoAnswerStatus })
  } catch (error) {
    console.error('Auto answer generation failed:', error.message)
    try {
      const question = await Question.findById(req.params.id)
      if (question) {
        question.autoAnswerStatus = 'failed'
        question.autoAnswerError = error.message || 'AI generation failed'
        await question.save()
      }
    } catch (_) {}
    res.status(500).json({ message: error.message || 'Failed to generate AI answer' })
  }
}

const buildQuestionFilter = (query) => {
  const filter = {}
  if (query.status) filter.status = query.status
  if (query.subject) filter.subject = new RegExp(query.subject, 'i')
  if (query.q) {
    const rx = new RegExp(query.q, 'i')
    filter.$or = [{ title: rx }, { description: rx }, { subject: rx }]
  }
  return filter
}

const getQuestions = async (req, res) => {
  try {
    const filter = buildQuestionFilter(req.query)
    const questions = await Question.find(filter)
      .sort({ createdAt: -1 })
    res.json(questions)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
    if (!question) return res.status(404).json({ message: 'Question not found' })
    const answers = await Answer.find({ question: question._id })
      .sort({ createdAt: 1 })
    res.json({ question, answers })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const resolveQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
    if (!question) return res.status(404).json({ message: 'Question not found' })
    question.status = 'resolved'
    await question.save()
    res.json(question)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
    if (!question) return res.status(404).json({ message: 'Question not found' })
    await Answer.deleteMany({ question: question._id })
    await question.deleteOne()
    res.json({ message: 'Question deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const updateQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
    if (!question) return res.status(404).json({ message: 'Question not found' })
    const { title, description, subject } = req.body
    const original = { title: question.title, description: question.description, subject: question.subject }
    if (title) question.title = title
    if (description) question.description = description
    if (subject) question.subject = subject
    await question.save()
    const changed = Object.keys(original).some((key) => question[key] !== original[key])
    if (changed) {
      question.conversation = []
      try {
        await saveAutoAnswer(question)
      } catch (error) {
        console.error('Auto answer regeneration failed:', error.message)
        question.autoAnswerStatus = 'failed'
        question.autoAnswerError = error.message || 'AI generation failed'
        await question.save()
      }
    }
    res.json(question)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { createQuestion, generateAutoAnswer, getQuestions, getQuestionById, resolveQuestion, deleteQuestion, updateQuestion }
