import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthOperations } from '../../hooks/useAuth';
import { ROUTES } from '../../utils/constants';
import ConnectionStatus from './ConnectionStatus';

const Header = () => {
  const navigate = useNavigate();
  const { user, signOutUser, getUserInitials, getUserDisplayName } = useAuthOperations();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      await signOutUser();
      navigate(ROUTES.LOGIN);
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
      setIsSigningOut(false);
      setShowUserMenu(false);
    }
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  const closeUserMenu = () => {
    setShowUserMenu(false);
  };

  if (!user) {
    return null;
  }

  return (
    <header className="app-header">
      <div className="header-container">
        {/* Logo and Brand */}
        <div className="header-brand">
          <Link to={ROUTES.DASHBOARD} className="brand-link">
            <div className="brand-logo">📄</div>
            <span className="brand-text">CV Creator</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="header-nav">
          <Link 
            to={ROUTES.DASHBOARD} 
            className="nav-link"
          >
            Dashboard
          </Link>
        </nav>

        {/* Connection Status */}
        <ConnectionStatus className="header-connection-status" />

        {/* User Menu */}
        <div className="header-user">
          <div className="user-menu-container">
            <button 
              className="user-menu-trigger"
              onClick={toggleUserMenu}
              aria-expanded={showUserMenu}
              aria-haspopup="true"
            >
              <div className="user-avatar">
                {user.photoURL ? (
                  <img 
                    src={user.photoURL} 
                    alt={getUserDisplayName()}
                    className="avatar-image"
                  />
                ) : (
                  <span className="avatar-initials">
                    {getUserInitials()}
                  </span>
                )}
              </div>
              <span className="user-name">
                {getUserDisplayName()}
              </span>
              <svg 
                className={`dropdown-arrow ${showUserMenu ? 'open' : ''}`}
                width="16" 
                height="16" 
                viewBox="0 0 16 16"
              >
                <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" fill="none"/>
              </svg>
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <>
                <div className="menu-overlay" onClick={closeUserMenu} />
                <div className="user-dropdown">
                  <div className="dropdown-header">
                    <div className="user-info">
                      <div className="user-name-large">
                        {getUserDisplayName()}
                      </div>
                      <div className="user-email">
                        {user.email}
                      </div>
                    </div>
                  </div>
                  
                  <div className="dropdown-divider" />
                  
                  <div className="dropdown-menu">
                    <Link 
                      to={ROUTES.PROFILE} 
                      className="dropdown-item"
                      onClick={closeUserMenu}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" className="dropdown-icon">
                        <path d="M8 8a3 3 0 100-6 3 3 0 000 6zM8 9a5 5 0 00-5 5v1h10v-1a5 5 0 00-5-5z" fill="currentColor"/>
                      </svg>
                      Profile Settings
                    </Link>
                    
                    <button 
                      className="dropdown-item"
                      onClick={handleSignOut}
                      disabled={isSigningOut}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" className="dropdown-icon">
                        <path d="M6 2a1 1 0 000 2h4a1 1 0 000-2H6zM3 6a1 1 0 011-1h8a1 1 0 011 1v6a3 3 0 01-3 3H6a3 3 0 01-3-3V6z" fill="currentColor"/>
                      </svg>
                      {isSigningOut ? 'Signing Out...' : 'Sign Out'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;