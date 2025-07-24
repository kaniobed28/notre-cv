import React, { useState } from 'react';
import { useGuestMode } from '../../hooks/useGuestMode';
import LoadingSpinner from './LoadingSpinner';

const MigrationPrompt = ({ onComplete, onDismiss }) => {
  const { migrateGuestCVs, getGuestCVCount, clearGuestData } = useGuestMode();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const guestCVCount = getGuestCVCount();

  const handleMigrate = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const migratedCVs = await migrateGuestCVs();
      
      onComplete(migratedCVs);
    } catch (error) {
      console.error('Migration failed:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    // Keep guest CVs for now, user can migrate later
    onDismiss();
  };

  const handleDiscard = () => {
    if (window.confirm('Are you sure you want to discard your guest CVs? This action cannot be undone.')) {
      clearGuestData();
      onDismiss();
    }
  };

  if (isLoading) {
    return (
      <div className="migration-prompt-overlay">
        <div className="migration-prompt">
          <LoadingSpinner message="Migrating your CVs..." />
        </div>
      </div>
    );
  }

  return (
    <div className="migration-prompt-overlay">
      <div className="migration-prompt">
        <div className="migration-header">
          <div className="migration-icon">📄</div>
          <h3>Save Your Guest CVs</h3>
          <p>
            You have {guestCVCount} CV{guestCVCount > 1 ? 's' : ''} created in guest mode. 
            Would you like to save them to your account?
          </p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="migration-benefits">
          <div className="benefit-item">
            <svg width="16" height="16" viewBox="0 0 16 16" className="benefit-icon">
              <path d="M13.854 3.646a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3.5-3.5a.5.5 0 11.708-.708L6.5 10.293l6.646-6.647a.5.5 0 01.708 0z" fill="currentColor"/>
            </svg>
            <span>Keep all your work safe</span>
          </div>
          <div className="benefit-item">
            <svg width="16" height="16" viewBox="0 0 16 16" className="benefit-icon">
              <path d="M13.854 3.646a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3.5-3.5a.5.5 0 11.708-.708L6.5 10.293l6.646-6.647a.5.5 0 01.708 0z" fill="currentColor"/>
            </svg>
            <span>Access from any device</span>
          </div>
          <div className="benefit-item">
            <svg width="16" height="16" viewBox="0 0 16 16" className="benefit-icon">
              <path d="M13.854 3.646a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3.5-3.5a.5.5 0 11.708-.708L6.5 10.293l6.646-6.647a.5.5 0 01.708 0z" fill="currentColor"/>
            </svg>
            <span>Never lose your CVs again</span>
          </div>
        </div>

        <div className="migration-actions">
          <button
            className="btn btn-primary"
            onClick={handleMigrate}
            disabled={isLoading}
          >
            Save My CVs
          </button>
          
          <div className="secondary-actions">
            <button
              className="btn btn-outline btn-sm"
              onClick={handleSkip}
              disabled={isLoading}
            >
              Skip for Now
            </button>
            
            <button
              className="btn btn-text btn-sm"
              onClick={handleDiscard}
              disabled={isLoading}
            >
              Discard Guest CVs
            </button>
          </div>
        </div>

        <div className="migration-note">
          <p>
            Your guest CVs will remain in your browser until you clear your data or migrate them.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MigrationPrompt;