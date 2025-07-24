import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useGuestMode } from '../../hooks/useGuestMode';
import { ROUTES } from '../../utils/constants';

const LandingPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createGuestCV, getGuestCVCount } = useGuestMode();

  // Redirect authenticated users to dashboard
  React.useEffect(() => {
    if (user) {
      navigate(ROUTES.DASHBOARD);
    }
  }, [user, navigate]);

  const handleTryNow = () => {
    // Create a new guest CV and navigate to editor
    const guestCV = createGuestCV('modern-template');
    navigate(`/guest-editor/${guestCV.id}`);
  };

  const guestCVCount = getGuestCVCount();

  return (
    <div className="landing-page">
      <div className="landing-container">
        {/* Header */}
        <header className="landing-header">
          <div className="brand">
            <div className="brand-logo">📄</div>
            <span className="brand-text">CV Creator</span>
          </div>
          
          <div className="header-actions">
            <Link to={ROUTES.LOGIN} className="btn btn-outline">
              Sign In
            </Link>
            <Link to={ROUTES.REGISTER} className="btn btn-primary">
              Sign Up
            </Link>
          </div>
        </header>

        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-content">
            <h1 className="hero-title">
              Create Professional CVs in Minutes
            </h1>
            <p className="hero-subtitle">
              Build stunning, ATS-friendly resumes with our intuitive editor. 
              Choose from professional templates and customize to match your style.
            </p>

            <div className="hero-actions">
              <button 
                className="btn btn-primary btn-large"
                onClick={handleTryNow}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" className="btn-icon">
                  <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Try Now - No Sign Up Required
              </button>
              
              <Link to={ROUTES.REGISTER} className="btn btn-secondary btn-large">
                Create Account & Save
              </Link>
            </div>

            {guestCVCount > 0 && (
              <div className="guest-cv-notice">
                <svg width="16" height="16" viewBox="0 0 16 16" className="notice-icon">
                  <path d="M8 16A8 8 0 108 0a8 8 0 000 16zM7 3v6h2V3H7zm0 8v2h2v-2H7z" fill="currentColor"/>
                </svg>
                <span>
                  You have {guestCVCount} unsaved CV{guestCVCount > 1 ? 's' : ''}. 
                  <Link to={ROUTES.REGISTER} className="notice-link">
                    Sign up to save them permanently
                  </Link>
                </span>
              </div>
            )}
          </div>

          <div className="hero-preview">
            <div className="cv-preview-mockup">
              <div className="mockup-header"></div>
              <div className="mockup-content">
                <div className="mockup-line long"></div>
                <div className="mockup-line medium"></div>
                <div className="mockup-line short"></div>
                <div className="mockup-section">
                  <div className="mockup-line medium"></div>
                  <div className="mockup-line long"></div>
                  <div className="mockup-line short"></div>
                </div>
                <div className="mockup-section">
                  <div className="mockup-line short"></div>
                  <div className="mockup-line medium"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="features-section">
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3 className="feature-title">Quick & Easy</h3>
              <p className="feature-description">
                Create professional CVs in minutes with our intuitive drag-and-drop editor
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🎨</div>
              <h3 className="feature-title">Beautiful Templates</h3>
              <p className="feature-description">
                Choose from professionally designed templates that make you stand out
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3 className="feature-title">Mobile Friendly</h3>
              <p className="feature-description">
                Edit your CV on any device with our responsive design
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">💾</div>
              <h3 className="feature-title">Auto-Save</h3>
              <p className="feature-description">
                Never lose your work with automatic saving and cloud sync
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📄</div>
              <h3 className="feature-title">Multiple Formats</h3>
              <p className="feature-description">
                Export your CV as PDF or Word document with perfect formatting
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3 className="feature-title">Secure & Private</h3>
              <p className="feature-description">
                Your data is encrypted and secure. Only you have access to your CVs
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="cta-section">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Create Your Perfect CV?</h2>
            <p className="cta-subtitle">
              Join thousands of professionals who have landed their dream jobs with our CV creator
            </p>
            
            <div className="cta-actions">
              <button 
                className="btn btn-primary btn-large"
                onClick={handleTryNow}
              >
                Start Creating Now
              </button>
              <p className="cta-note">
                No credit card required • Try all features free
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="landing-footer">
          <div className="footer-content">
            <div className="footer-brand">
              <div className="brand">
                <div className="brand-logo">📄</div>
                <span className="brand-text">CV Creator</span>
              </div>
              <p className="footer-description">
                Create professional CVs that get you hired
              </p>
            </div>
            
            <div className="footer-links">
              <div className="footer-section">
                <h4>Product</h4>
                <ul>
                  <li><a href="#features">Features</a></li>
                  <li><a href="#templates">Templates</a></li>
                  <li><a href="#pricing">Pricing</a></li>
                </ul>
              </div>
              
              <div className="footer-section">
                <h4>Support</h4>
                <ul>
                  <li><a href="#help">Help Center</a></li>
                  <li><a href="#contact">Contact Us</a></li>
                  <li><a href="#faq">FAQ</a></li>
                </ul>
              </div>
              
              <div className="footer-section">
                <h4>Legal</h4>
                <ul>
                  <li><a href="#privacy">Privacy Policy</a></li>
                  <li><a href="#terms">Terms of Service</a></li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p>&copy; 2025 CV Creator. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default LandingPage;