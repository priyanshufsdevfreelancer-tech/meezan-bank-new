import './Layout.css'

function Layout({ children, className = '' }) {
  return (
    <div className="mb-root">
      <div className="overlay" />
      <div className={`content ${className}`}>
        <div className="logo-container">
          <img
            src="/logo.png"
            alt="MB Portal"
            className="logo-img"
          />
        </div>
        {children}
      </div>
    </div>
  )
}

export default Layout
