import { useState, useEffect, useCallback } from 'react';
import { offlineService } from '../services/offlineService';

export const useOffline = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState({
    isSyncing: false,
    lastSync: null,
    pendingOperations: 0
  });

  // Update connection status
  const updateConnectionStatus = useCallback(() => {
    const status = offlineService.getConnectionStatus();
    setIsOnline(status.isOnline);
  }, []);

  // Update sync status
  const updateSyncStatus = useCallback(() => {
    const stats = offlineService.getOfflineStats();
    setSyncStatus({
      isSyncing: offlineService.syncInProgress,
      lastSync: stats.lastSync,
      pendingOperations: stats.pendingSyncOperations
    });
  }, []);

  // Setup event listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      updateSyncStatus();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    // Override offline service event handlers to update state
    const originalOnConnectionRestored = offlineService.onConnectionRestored;
    const originalOnConnectionLost = offlineService.onConnectionLost;
    const originalOnSyncCompleted = offlineService.onSyncCompleted;

    offlineService.onConnectionRestored = () => {
      originalOnConnectionRestored.call(offlineService);
      updateConnectionStatus();
      updateSyncStatus();
    };

    offlineService.onConnectionLost = () => {
      originalOnConnectionLost.call(offlineService);
      updateConnectionStatus();
    };

    offlineService.onSyncCompleted = (successCount, failureCount) => {
      originalOnSyncCompleted.call(offlineService, successCount, failureCount);
      updateSyncStatus();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial status update
    updateConnectionStatus();
    updateSyncStatus();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      
      // Restore original handlers
      offlineService.onConnectionRestored = originalOnConnectionRestored;
      offlineService.onConnectionLost = originalOnConnectionLost;
      offlineService.onSyncCompleted = originalOnSyncCompleted;
    };
  }, [updateConnectionStatus, updateSyncStatus]);

  // Save CV offline
  const saveOfflineCV = useCallback((userId, cvId, cvData) => {
    return offlineService.saveOfflineCV(userId, cvId, cvData);
  }, []);

  // Get offline CV
  const getOfflineCV = useCallback((userId, cvId) => {
    return offlineService.getOfflineCV(userId, cvId);
  }, []);

  // Get all offline CVs
  const getAllOfflineCVs = useCallback((userId) => {
    return offlineService.getAllOfflineCVs(userId);
  }, []);

  // Add to sync queue
  const addToSyncQueue = useCallback((operation) => {
    const result = offlineService.addToSyncQueue(operation);
    updateSyncStatus();
    return result;
  }, [updateSyncStatus]);

  // Force sync
  const forceSync = useCallback(async () => {
    if (isOnline) {
      await offlineService.processSyncQueue();
      updateSyncStatus();
    }
  }, [isOnline, updateSyncStatus]);

  // Clear offline data
  const clearOfflineData = useCallback(() => {
    offlineService.clearOfflineData();
    updateSyncStatus();
  }, [updateSyncStatus]);

  // Get offline stats
  const getOfflineStats = useCallback(() => {
    return offlineService.getOfflineStats();
  }, []);

  return {
    isOnline,
    syncStatus,
    saveOfflineCV,
    getOfflineCV,
    getAllOfflineCVs,
    addToSyncQueue,
    forceSync,
    clearOfflineData,
    getOfflineStats
  };
};

export default useOffline;