import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useGuestMode } from '../../hooks/useGuestMode';
import { ROUTES } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';

const SavePromptModal = ({ cv, onClose }) => {
  const navigate = useNavigate();
  const { signUpWithEmail, signInWithGoogle } = useAuth();
  const { migrateGuestCVs } = useGuestMode();
  const [isLoading, setIsLoading] = useState(false);
  const [showSignUpForm, setShowSignUpForm] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      setIsLoading(true);
      setErrors({});
      
      await signInWithGoogle();
      
      // Migrate guest CVs after successful authentication
      await migrateGuestCVs();
      
      // Navigate to dashboard
      navigate(ROUTES.DASHBOARD);
    } catch (error) {
      setErrors({ general: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignUp = async (e) => {
    e.preventDefault();
    
    // Basic validation
    const newErrors = {};
    if (!formData.displayName.trim()) newErrors.displayName = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setIsLoading(true);
      setErrors({});
      
      await signUpWithEmail(formData.email, formData.password, formData.displayName);
      
      // Migrate guest CVs after successful authentication
      await migrateGuestCVs();
      
      // Navigate to dashboard
      navigate(ROUTES.DASHBOARD);
    } catch (error) {
      setErrors({ general: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (isLoading) {
    return (
      <div className="modal-overlay">
        <div className="modal-container save-prompt-modal">
          <LoadingSpinner message="Creating your account and saving your CV..." />
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-container save-prompt-modal">
        <div className="modal-header">
          <h2>Save Your CV Permanently</h2>
          <button 
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <svg width="24" height="24" viewBox="0 0 24 24">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="modal-body">
          {!showSignUpForm ? (
            <div className="save-prompt-content">
              <div className="prompt-icon">💾</div>
              
              <div className="prompt-message">
                <h3>Don't Lose Your Hard Work!</h3>
                <p>
                  You've created a great CV! Create a free account to save it permanently 
                  and access it from anywhere.
                </p>
              </div>

              <div className="cv-preview-mini">
                <div className="mini-header" style={{ backgroundColor: cv?.styling?.colors?.primary || '#2563eb' }}>
                  <div className="mini-title">{cv?.title || 'My CV'}</div>
                </div>
                <div className="mini-content">
                  <div className="mini-line"></div>
                  <div className="mini-line short"></div>
                  <div className="mini-line"></div>
                </div>
              </div>

              <div className="benefits-list">
                <div className="benefit-item">
                  <svg width="16" height="16" viewBox="0 0 16 16" className="benefit-icon">
                    <path d="M13.854 3.646a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3.5-3.5a.5.5 0 11.708-.708L6.5 10.293l6.646-6.647a.5.5 0 01.708 0z" fill="currentColor"/>
                  </svg>
                  <span>Access your CV from any device</span>
                </div>
                <div className="benefit-item">
                  <svg width="16" height="16" viewBox="0 0 16 16" className="benefit-icon">
                    <path d="M13.854 3.646a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3.5-3.5a.5.5 0 11.708-.708L6.5 10.293l6.646-6.647a.5.5 0 01.708 0z" fill="currentColor"/>
                  </svg>
                  <span>Create unlimited CVs</span>
                </div>
                <div className="benefit-item">
                  <svg width="16" height="16" viewBox="0 0 16 16" className="benefit-icon">
                    <path d="M13.854 3.646a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3.5-3.5a.5.5 0 11.708-.708L6.5 10.293l6.646-6.647a.5.5 0 01.708 0z" fill="currentColor"/>
                  </svg>
                  <span>Export to PDF and Word</span>
                </div>
                <div className="benefit-item">
                  <svg width="16" height="16" viewBox="0 0 16 16" className="benefit-icon">
                    <path d="M13.854 3.646a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3.5-3.5a.5.5 0 11.708-.708L6.5 10.293l6.646-6.647a.5.5 0 01.708 0z" fill="currentColor"/>
                  </svg>
                  <span>Never lose your work</span>
                </div>
              </div>

              {errors.general && (
                <div className="error-message">
                  {errors.general}
                </div>
              )}

              <div className="auth-actions">
                <button
                  className="btn btn-google btn-full"
                  onClick={handleGoogleSignUp}
                  disabled={isLoading}
                >
                  <svg className="google-icon" width="20" height="20" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </button>

                <div className="auth-divider">
                  <span className="divider-line"></span>
                  <span className="divider-text">or</span>
                  <span className="divider-line"></span>
                </div>

                <button
                  className="btn btn-primary btn-full"
                  onClick={() => setShowSignUpForm(true)}
                >
                  Create Account with Email
                </button>
              </div>

              <div className="prompt-footer">
                <p>
                  Already have an account? 
                  <button 
                    className="link-button"
                    onClick={() => navigate(ROUTES.LOGIN)}
                  >
                    Sign in instead
                  </button>
                </p>
              </div>
            </div>
          ) : (
            <div className="signup-form-content">
              <button 
                className="back-button"
                onClick={() => setShowSignUpForm(false)}
              >
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <path d="M8 0a8 8 0 100 16A8 8 0 008 0zM5.354 7.646L7.646 5.354a.5.5 0 11.708.708L6.707 7.5H10.5a.5.5 0 010 1H6.707l1.647 1.646a.5.5 0 01-.708.708L5.354 8.646a.5.5 0 010-.708z" fill="currentColor"/>
                </svg>
                Back
              </button>

              <h3>Create Your Account</h3>
              
              {errors.general && (
                <div className="error-message">
                  {errors.general}
                </div>
              )}

              <form onSubmit={handleEmailSignUp} className="signup-form">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className={`form-input ${errors.displayName ? 'error' : ''}`}
                    value={formData.displayName}
                    onChange={(e) => handleInputChange('displayName', e.target.value)}
                    placeholder="Enter your full name"
                  />
                  {errors.displayName && (
                    <span className="field-error">{errors.displayName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className={`form-input ${errors.email ? 'error' : ''}`}
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter your email"
                  />
                  {errors.email && (
                    <span className="field-error">{errors.email}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className={`form-input ${errors.password ? 'error' : ''}`}
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    placeholder="Create a password"
                  />
                  {errors.password && (
                    <span className="field-error">{errors.password}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    placeholder="Confirm your password"
                  />
                  {errors.confirmPassword && (
                    <span className="field-error">{errors.confirmPassword}</span>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-full"
                  disabled={isLoading}
                >
                  Create Account & Save CV
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SavePromptModal;