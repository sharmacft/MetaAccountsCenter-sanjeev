export function AuthLayout({ eyebrow, title, description, children, footer }) {
  return (
    <div className="min-vh-100 auth-page">
      <div className="container py-4 py-lg-5">
        <div className="auth-shell">
          <section className="auth-hero d-none d-xl-flex">
            <div className="auth-hero-copy">
              <span className="auth-pill">{eyebrow}</span>
              <h1 className="auth-title">{title}</h1>
              <p className="auth-description">{description}</p>
            </div>
          </section>

          <section className="auth-panel-wrap">
            <div className="auth-panel">
              <div className="d-xl-none mb-4">
                <span className="auth-pill">{eyebrow}</span>
                <h1 className="auth-title auth-title--mobile">{title}</h1>
                <p className="auth-description">{description}</p>
              </div>
              {children}
              {footer ? <div className="auth-footer">{footer}</div> : null}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
