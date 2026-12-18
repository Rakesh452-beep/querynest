import { useEffect, useState } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import QuestionsPage from './pages/QuestionsPage'

function getPageFromHash() {
  const h = window.location.hash.replace('#', '').split('?')[0]
  if (['home', 'questions'].includes(h)) return h
  return 'home'
}

function getQuestionIntent() {
  const hash = window.location.hash
  if (hash.includes('ask=1')) return 'ask'
  return 'browse'
}

function App() {
  const [page, setPage] = useState(getPageFromHash())
  const [questionIntent, setQuestionIntent] = useState(getQuestionIntent())

  useEffect(() => {
    const onHash = () => {
      setPage(getPageFromHash())
      setQuestionIntent(getQuestionIntent())
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = (p, options = {}) => {
    const hash = p === 'questions' && options.intent === 'ask' ? 'questions?ask=1' : p
    window.location.hash = hash
    setPage(p)
    setQuestionIntent(p === 'questions' && options.intent === 'ask' ? 'ask' : 'browse')
  }

  return (
    <div className="app">
      <Navbar currentPage={page} onNavigate={navigate} />
      {page === 'home' && <Home onNavigate={navigate} />}
      {page === 'questions' && <QuestionsPage intent={questionIntent} />}
      <Footer />
    </div>
  )
}

export default App
