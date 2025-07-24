import React from 'react';
import { Link } from 'react-router-dom';
import { useGuestMode } from '../../hooks/useGuestMode';
import { ROUTES } from '../../utils/constants';

const GuestHeader = () => {
  const { getGuestCVCount } = useGuestMode();
  const guestCVCount = getGuestCVCount();

  return (
    <header className="app-header guest-header">
      <div className="header-container">
        {/* Logo and Brand */}
        <div className="header-brand">
          <Link to="/" className="brand-link">
            <div className="brand-logo">📄</div>
            <span className="brand-text">CV Creator</span>
          </Link>
        </div>

        {/* Guest Mode Indicator */}
        <div className="guest-mode-indicator">
          <div className="guest-badge">
            <svg width="16" height="16" viewBox="0 0 16 16" className="guest-icon">
              <path d="M8 8a3 3 0 100-6 3 3 0 000 6zM8 9a5 5 0 00-5 5v1h10v-1a5 5 0 00-5-5z" fill="currentColor"/>
            </svg>
            <span>Guest Mode</span>
          </div>
          
          {guestCVCount > 0 && (
            <div className="guest-cv-count">
              {guestCVCount} CV{guestCVCount > 1 ? 's' : ''} created
            </div>
          )}
        </div>

        {/* Auth Actions */}
        <div className="header-auth">
          <Link to={ROUTES.LOGIN} className="btn btn-outline btn-sm">
            Sign In
          </Link>
          <Link to={ROUTES.REGISTER} className="btn btn-primary btn-sm">
            Save My Work
          </Link>
        </div>
      </div>

      {/* Guest Warning Banner */}
      <div className="guest-warning-banner">
        <div className="warning-content">
          <svg width="16" height="16" viewBox="0 0 16 16" className="warning-icon">
            <path d="M8 16A8 8 0 108 0a8 8 0 000 16zM7 3v6h2V3H7zm0 8v2h2v-2H7z" fill="currentColor"/>
          </svg>
          <span>
            You're in guest mode. Your changes are saved locally but will be lost if you clear your browser data.
          </span>
          <Link to={ROUTES.REGISTER} className="warning-action">
            Create account to save permanently
          </Link>
        </div>
      </div>
    </header>
  );
};

export default GuestHeader;