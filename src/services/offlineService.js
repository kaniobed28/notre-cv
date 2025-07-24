import { createCV } from '../types';

class OfflineService {
  constructor() {
    this.storageKey = 'cv_creator_offline_data';
    this.syncQueueKey = 'cv_creator_sync_queue';
    this.isOnline = navigator.onLine;
    this.syncInProgress = false;
    
    // Listen for online/offline events
    this.setupConnectionListeners();
  }

  // Setup connection event listeners
  setupConnectionListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.onConnectionRestored();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.onConnectionLost();
    });
  }

  // Get connection status
  getConnectionStatus() {
    return {
      isOnline: this.isOnline,
      lastChecked: Date.now()
    };
  }

  // Save CV data locally for offline editing
  saveOfflineCV(userId, cvId, cvData) {
    try {
      const offlineData = this.getOfflineData();
      
      if (!offlineData[userId]) {
        offlineData[userId] = {};
      }
      
      offlineData[userId][cvId] = {
        ...cvData,
        lastModified: Date.now(),
        isOffline: true
      };
      
      localStorage.setItem(this.storageKey, JSON.stringify(offlineData));
      return true;
    } catch (error) {
      console.error('Error saving offline CV:', error);
      return false;
    }
  }

  // Get offline CV data
  getOfflineCV(userId, cvId) {
    try {
      const offlineData = this.getOfflineData();
      return offlineData[userId]?.[cvId] || null;
    } catch (error) {
      console.error('Error getting offline CV:', error);
      return null;
    }
  }

  // Get all offline CVs for a user
  getAllOfflineCVs(userId) {
    try {
      const offlineData = this.getOfflineData();
      return offlineData[userId] || {};
    } catch (error) {
      console.error('Error getting offline CVs:', error);
      return {};
    }
  }

  // Get all offline data
  getOfflineData() {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error('Error parsing offline data:', error);
      return {};
    }
  }

  // Add operation to sync queue
  addToSyncQueue(operation) {
    try {
      const queue = this.getSyncQueue();
      queue.push({
        ...operation,
        id: `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
        retryCount: 0
      });
      
      localStorage.setItem(this.syncQueueKey, JSON.stringify(queue));
      
      // Try to sync immediately if online
      if (this.isOnline) {
        this.processSyncQueue();
      }
      
      return true;
    } catch (error) {
      console.error('Error adding to sync queue:', error);
      return false;
    }
  }

  // Get sync queue
  getSyncQueue() {
    try {
      const data = localStorage.getItem(this.syncQueueKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting sync queue:', error);
      return [];
    }
  }

  // Process sync queue
  async processSyncQueue() {
    if (this.syncInProgress || !this.isOnline) {
      return;
    }

    this.syncInProgress = true;
    const queue = this.getSyncQueue();
    const processedOperations = [];
    const failedOperations = [];

    for (const operation of queue) {
      try {
        await this.processSyncOperation(operation);
        processedOperations.push(operation.id);
      } catch (error) {
        console.error('Sync operation failed:', error);
        
        // Increment retry count
        operation.retryCount = (operation.retryCount || 0) + 1;
        
        // If max retries reached, remove from queue
        if (operation.retryCount >= 3) {
          console.error('Max retries reached for operation:', operation);
          processedOperations.push(operation.id);
        } else {
          failedOperations.push(operation);
        }
      }
    }

    // Update sync queue
    const remainingQueue = queue.filter(op => !processedOperations.includes(op.id));
    localStorage.setItem(this.syncQueueKey, JSON.stringify(remainingQueue));

    this.syncInProgress = false;

    // Notify about sync completion
    this.onSyncCompleted(processedOperations.length, failedOperations.length);
  }

  // Process individual sync operation
  async processSyncOperation(operation) {
    const { type, userId, cvId, data } = operation;

    switch (type) {
      case 'UPDATE_CV':
        // Import cvService dynamically to avoid circular dependency
        const { cvService } = await import('./cvService');
        await cvService.updateCV(userId, cvId, data, { skipAutoSave: true });
        
        // Remove from offline storage after successful sync
        this.removeOfflineCV(userId, cvId);
        break;
        
      case 'CREATE_CV':
        const { cvService: createCvService } = await import('./cvService');
        await createCvService.createCV(userId, data);
        
        // Remove from offline storage after successful sync
        this.removeOfflineCV(userId, cvId);
        break;
        
      case 'DELETE_CV':
        const { cvService: deleteCvService } = await import('./cvService');
        await deleteCvService.deleteCV(userId, cvId);
        break;
        
      default:
        throw new Error(`Unknown sync operation type: ${type}`);
    }
  }

  // Remove offline CV after successful sync
  removeOfflineCV(userId, cvId) {
    try {
      const offlineData = this.getOfflineData();
      
      if (offlineData[userId] && offlineData[userId][cvId]) {
        delete offlineData[userId][cvId];
        
        // Clean up empty user objects
        if (Object.keys(offlineData[userId]).length === 0) {
          delete offlineData[userId];
        }
        
        localStorage.setItem(this.storageKey, JSON.stringify(offlineData));
      }
    } catch (error) {
      console.error('Error removing offline CV:', error);
    }
  }

  // Clear all offline data
  clearOfflineData() {
    try {
      localStorage.removeItem(this.storageKey);
      localStorage.removeItem(this.syncQueueKey);
    } catch (error) {
      console.error('Error clearing offline data:', error);
    }
  }

  // Get offline storage stats
  getOfflineStats() {
    const offlineData = this.getOfflineData();
    const syncQueue = this.getSyncQueue();
    
    let totalCVs = 0;
    let totalUsers = Object.keys(offlineData).length;
    
    Object.values(offlineData).forEach(userCVs => {
      totalCVs += Object.keys(userCVs).length;
    });
    
    return {
      totalUsers,
      totalCVs,
      pendingSyncOperations: syncQueue.length,
      isOnline: this.isOnline,
      lastSync: this.getLastSyncTime()
    };
  }

  // Get last sync time
  getLastSyncTime() {
    try {
      return localStorage.getItem('cv_creator_last_sync') || null;
    } catch (error) {
      return null;
    }
  }

  // Set last sync time
  setLastSyncTime() {
    try {
      localStorage.setItem('cv_creator_last_sync', Date.now().toString());
    } catch (error) {
      console.error('Error setting last sync time:', error);
    }
  }

  // Event handlers (can be overridden)
  onConnectionRestored() {
    console.log('Connection restored, processing sync queue...');
    this.processSyncQueue();
  }

  onConnectionLost() {
    console.log('Connection lost, switching to offline mode...');
  }

  onSyncCompleted(successCount, failureCount) {
    console.log(`Sync completed: ${successCount} successful, ${failureCount} failed`);
    if (successCount > 0) {
      this.setLastSyncTime();
    }
  }
}

// Create singleton instance
export const offlineService = new OfflineService();
export default offlineService;