function Navbar({ currentPage, onNavigate }) {
  return (
    <header className="site-header">
      <div className="brand" onClick={() => onNavigate('home')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onNavigate('home')}>
        <span className="brand-mark">Q</span>
        <span className="brand-name">QueryNest</span>
      </div>

      <nav className="main-nav">
        <a href="#home" className={currentPage === 'home' ? 'active' : ''} onClick={(e) => { e.preventDefault(); onNavigate('home') }}>Home</a>
        <a href="#questions" className={currentPage === 'questions' ? 'active' : ''} onClick={(e) => { e.preventDefault(); onNavigate('questions') }}>Questions</a>
      </nav>
    </header>
  )
}

export default Navbar
