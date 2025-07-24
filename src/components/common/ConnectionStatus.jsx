import React from 'react';
import { useOffline } from '../../hooks/useOffline';

const ConnectionStatus = ({ className = '' }) => {
  const { isOnline, syncStatus } = useOffline();

  if (isOnline && syncStatus.pendingOperations === 0) {
    return null; // Don't show anything when online and synced
  }

  const getStatusInfo = () => {
    if (!isOnline) {
      return {
        type: 'offline',
        icon: (
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M8 0a8 8 0 100 16A8 8 0 008 0zM7 3a1 1 0 112 0v4a1 1 0 11-2 0V3zM8 11a1 1 0 100-2 1 1 0 000 2z" fill="currentColor"/>
          </svg>
        ),
        message: 'Working offline',
        description: 'Changes will sync when connection is restored'
      };
    }

    if (syncStatus.isSyncing) {
      return {
        type: 'syncing',
        icon: (
          <svg width="16" height="16" viewBox="0 0 16 16" className="animate-spin">
            <path d="M8 0a8 8 0 100 16A8 8 0 008 0zM8 2a6 6 0 110 12A6 6 0 018 2z" fill="none" stroke="currentColor" strokeWidth="2"/>
            <path d="M8 2a6 6 0 016 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        ),
        message: 'Syncing changes...',
        description: `${syncStatus.pendingOperations} operation${syncStatus.pendingOperations !== 1 ? 's' : ''} pending`
      };
    }

    if (syncStatus.pendingOperations > 0) {
      return {
        type: 'pending',
        icon: (
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M8 0a8 8 0 100 16A8 8 0 008 0zM8 2a6 6 0 110 12A6 6 0 018 2z" fill="none" stroke="currentColor" strokeWidth="2"/>
            <path d="M8 5v3l2 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        ),
        message: 'Changes pending sync',
        description: `${syncStatus.pendingOperations} operation${syncStatus.pendingOperations !== 1 ? 's' : ''} waiting`
      };
    }

    return null;
  };

  const statusInfo = getStatusInfo();
  
  if (!statusInfo) return null;

  return (
    <div className={`connection-status connection-status-${statusInfo.type} ${className}`}>
      <div className="connection-status-content">
        <div className="connection-status-icon">
          {statusInfo.icon}
        </div>
        <div className="connection-status-text">
          <span className="connection-status-message">
            {statusInfo.message}
          </span>
          {statusInfo.description && (
            <span className="connection-status-description">
              {statusInfo.description}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConnectionStatus;