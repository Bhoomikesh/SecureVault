
import { Link } from 'react-router-dom'
import React from 'react'
import './App.css'
import SplitText from './component/SplitText'
import Aurora from './component/Aurora'

const CURRENT_YEAR = new Date().getFullYear()

function App() {
  return (
    <main className="app">
      <header className="navbar">
        <div className="container nav-content">
          <Link to="/" className="brand">
            <span className="brand-icon">S</span>
            <span>SecureVault</span>
          </Link>

          <nav className="nav-links">
            <a href="#features">Features</a>
            <a href="#security">Security</a>
            <a href="#about">About</a>
          </nav>

          <div className="nav-actions">
            <Link to="/login" className="login-link">Log in</Link>
            <Link to="/signup" className="nav-cta">Get Started</Link>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="hero">
        <Aurora
          colorStops={['#5227FF', '#4F8CFF', '#8B5CF6']}
          amplitude={1.2}
          blend={0.5}
          speed={0.5}
          height={0.35}
          scale={1.2}
          brightness={0.8}
          opacity={0.65}
          layers={2}
          mouseInteraction={true}
        />

        <div className="hero-glow" />

        <div className="container hero-content">
          <div className="hero-copy">
            <div className="status-label">
              <span className="status-dot" />
              YOUR DIGITAL SECURITY, REIMAGINED
            </div>

            <h1>
              <SplitText
                text="Take control of"
                tag="span"
                textAlign="left"
                splitType="chars"
                effect="rise"
                trigger="load"
                delay={35}
                duration={0.9}
              />
              <br />
              <SplitText
                text="your digital security."
                tag="span"
                className="accent-text"
                textAlign="left"
                splitType="chars"
                effect="rise"
                trigger="load"
                delay={35}
                duration={0.9}
              />
            </h1>

            <p className="hero-description">
              One intelligent platform to protect your digital identity,
              monitor security activity, and keep your valuable information
              safe.
            </p>

            <div className="hero-actions">
              <Link to="/signup" className="primary-button">
                Get Started <span>→</span>
              </Link>

              <a href="#features" className="secondary-button">
                Explore Features
              </a>
            </div>

            <div className="hero-note">
              <span>✦</span> Built for a safer digital future
            </div>
          </div>

          <div className="hero-visual" id="security">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />

            <div className="security-card">
              <div className="card-top">
                <span>SECURITY OVERVIEW</span>
                <span className="live-indicator">● LIVE</span>
              </div>

              <div className="shield-symbol">◇</div>

              <h3>Your security matters.</h3>
              <p>Your protection dashboard starts here.</p>

              <div className="card-divider" />

              <div className="security-row">
                <span>Platform status</span>
                <span className="secure-status">Ready</span>
              </div>

              <div className="security-row">
                <span>Protection</span>
                <span>Designed for you</span>
              </div>
            </div>

            <div className="floating-tag">
              <span className="tag-dot" />
              Security first
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about-section" id="about">
        <div className="container about-content">
          <div className="about-visual">
            <div className="about-glow" />
            <div className="about-panel">
              <div className="about-panel-top">
                <span>SECUREVAULT CORE</span>
                <span className="about-status">● ACTIVE</span>
              </div>

              <div className="about-shield">⬡</div>

              <h3>Security by design.</h3>
              <p>Your digital world deserves a safer foundation.</p>

              <div className="about-divider" />

              <div className="about-stat">
                <span>Privacy</span>
                <span>First priority</span>
              </div>
              <div className="about-stat">
                <span>Control</span>
                <span>In your hands</span>
              </div>
              <div className="about-stat">
                <span>Protection</span>
                <span>Always evolving</span>
              </div>
            </div>
          </div>

          <div className="about-copy">
            <span className="section-label">ABOUT SECUREVAULT</span>
            <h2>
              Your digital life.
              <span> Your control.</span>
            </h2>
            <p>
              SecureVault is designed to make digital security easier to
              understand and manage. Our goal is to bring essential security
              tools together in one intuitive platform.
            </p>

            <div className="about-points">
              <div className="about-point">
                <span className="about-point-icon">◇</span>
                <div>
                  <h3>Privacy focused</h3>
                  <p>Put control over your personal information first.</p>
                </div>
              </div>

              <div className="about-point">
                <span className="about-point-icon">✳</span>
                <div>
                  <h3>Intelligent security</h3>
                  <p>Make security information easier to understand.</p>
                </div>
              </div>

              <div className="about-point">
                <span className="about-point-icon">⌑</span>
                <div>
                  <h3>Simple control</h3>
                  <p>Manage important security tasks in one place.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="features-section" id="features">
        <div className="container">
          <div className="section-heading">
            <span className="section-label">POWERFUL SECURITY TOOLS</span>
            <h2>
              Everything you need.
              <span> One secure platform.</span>
            </h2>
            <p>
              Take control of your digital safety with intelligent tools
              designed to protect your accounts, data and identity.
            </p>
          </div>

          <div className="features-grid">
            <article className="feature-card">
              <div className="feature-icon">⌑</div>
              <span className="feature-number">01 / PROTECTION</span>
              <h3>Password Security</h3>
              <p>
                Analyze password strength, identify weaknesses and generate
                stronger passwords for your accounts.
              </p>
              <Link to="/signup" className="feature-link">
                Explore security <span>→</span>
              </Link>
            </article>

            <article className="feature-card">
              <div className="feature-icon">◉</div>
              <span className="feature-number">02 / MONITORING</span>
              <h3>Threat Monitoring</h3>
              <p>
                Keep track of security activity and get visibility into
                suspicious events affecting your digital environment.
              </p>
              <Link to="/signup" className="feature-link">
                Explore monitoring <span>→</span>
              </Link>
            </article>

            <article className="feature-card">
              <div className="feature-icon">◇</div>
              <span className="feature-number">03 / STORAGE</span>
              <h3>Secure Vault</h3>
              <p>
                Organize sensitive information in a protected space with
                security-focused access controls.
              </p>
              <Link to="/signup" className="feature-link">
                Explore vault <span>→</span>
              </Link>
            </article>

            <article className="feature-card">
              <div className="feature-icon">✳</div>
              <span className="feature-number">04 / INTELLIGENCE</span>
              <h3>AI Security Assistant</h3>
              <p>
                Understand security risks and receive helpful recommendations
                to improve your digital safety.
              </p>
              <Link to="/signup" className="feature-link">
                Explore assistant <span>→</span>
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="cta-section" id="signup">
        <div className="container">
          <div className="cta-content">
            <div className="cta-glow" />

            <span className="section-label">
              TAKE THE NEXT STEP
            </span>

            <h2>
              Your security journey
              <span> starts here.</span>
            </h2>

            <p>
              Bring your digital security essentials together.
              Take control of your digital world with SecureVault.
            </p>

            <Link to="/signup" className="primary-button cta-button">
              Get Started <span>→</span>
            </Link>

            <div className="cta-note">
              <span>✦</span> Built for a safer digital future
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand">
              <Link to="/" className="brand">
                <span className="brand-icon">S</span>
                <span>SecureVault</span>
              </Link>

              <p>
                Simplifying digital security.
                Protect what matters most.
              </p>
            </div>

            <div className="footer-links">
              <div className="footer-column">
                <h3>Explore</h3>
                <a href="#features">Features</a>
                <a href="#about">About Us</a>
                <a href="#security">Security</a>
              </div>

              <div className="footer-column">
                <h3>Account</h3>
                <Link to="/login">Log In</Link>
                <Link to="/signup">Get Started</Link>
              </div>

              <div className="footer-column">
                <h3>Legal</h3>
                <a href="#privacy">Privacy Policy</a>
                <a href="#terms">Terms of Service</a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>
              © {CURRENT_YEAR} SecureVault. All rights reserved.
             </p>
            <span>Built for a safer digital future. ✦</span>
          </div>
        </div>
      </footer>
    </main>
  )
}

export default App
