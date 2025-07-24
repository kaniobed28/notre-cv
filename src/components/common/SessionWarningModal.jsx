import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const SessionWarningModal = ({ isOpen, onExtend, onSignOut, timeRemaining = 300 }) => {
  const [countdown, setCountdown] = useState(timeRemaining);
  const { signOut } = useAuth();

  useEffect(() => {
    if (!isOpen) return;

    setCountdown(timeRemaining);
    
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSignOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, timeRemaining]);

  const handleExtend = () => {
    onExtend();
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      onSignOut();
    } catch (error) {
      console.error('Error signing out:', error);
      onSignOut();
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="session-modal-overlay">
      <div className="session-modal">
        <div className="session-modal-header">
          <h3>Session Expiring Soon</h3>
          <div className="session-countdown">
            <span className="countdown-time">{formatTime(countdown)}</span>
          </div>
        </div>
        
        <div className="session-modal-body">
          <p>
            Your session will expire in <strong>{formatTime(countdown)}</strong> due to inactivity.
          </p>
          <p>
            Would you like to extend your session or sign out?
          </p>
        </div>
        
        <div className="session-modal-actions">
          <button 
            className="btn btn-secondary"
            onClick={handleSignOut}
          >
            Sign Out
          </button>
          <button 
            className="btn btn-primary"
            onClick={handleExtend}
          >
            Stay Signed In
          </button>
        </div>
      </div>
    </div>
  );
};

export default SessionWarningModal;