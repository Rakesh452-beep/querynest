const express = require('express')
const {
  createQuestion,
  generateAutoAnswer,
  getQuestions,
  getQuestionById,
  resolveQuestion,
  deleteQuestion,
  updateQuestion,
} = require('../controllers/questionController')
const { createAnswer, deleteAnswer } = require('../controllers/answerController')

const router = express.Router()

router.get('/', getQuestions)
router.get('/:id', getQuestionById)
router.post('/', createQuestion)
router.post('/:id/answers', createAnswer)
router.post('/:id/auto-answer', generateAutoAnswer)
router.delete('/:id/answers/:answerId', deleteAnswer)
router.patch('/:id/resolve', resolveQuestion)
router.put('/:id', updateQuestion)
router.delete('/:id', deleteQuestion)

module.exports = router
