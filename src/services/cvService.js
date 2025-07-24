import { firestoreService } from './firebase/firestore';
import { 
  createCV, 
  transformFirestoreData, 
  prepareDataForFirestore 
} from '../types';
import { validateCV, getValidationSummary } from '../utils/dataValidation';
import { offlineService } from './offlineService';

// Auto-save configuration
const AUTO_SAVE_CONFIG = {
  DEBOUNCE_DELAY: 3000, // 3 seconds
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // 1 second
  BATCH_SIZE: 10 // For bulk operations
};

class CVService {
  constructor() {
    this.autoSaveTimers = new Map(); // Track auto-save timers by CV ID
    this.saveQueue = new Map(); // Queue pending saves
    this.retryCount = new Map(); // Track retry attempts
  }

  // Create new CV
  async createCV(userId, cvData = {}) {
    try {
      // Create CV with default structure
      const newCV = createCV({
        ...cvData,
        userId
      });

      // Skip validation for new CV creation - validation will happen during editing
      // This allows users to create CVs with empty personal info and fill it later
      
      // Prepare data for Firestore
      const firestoreData = prepareDataForFirestore(newCV);

      // Create CV in Firestore
      const cvId = await firestoreService.cvs.create(userId, firestoreData);

      return {
        ...newCV,
        id: cvId
      };
    } catch (error) {
      console.error('Error creating CV:', error);
      throw new Error(`Failed to create CV: ${error.message}`);
    }
  }

  // Get single CV
  async getCV(userId, cvId) {
    try {
      // Check for offline data first
      const offlineCV = offlineService.getOfflineCV(userId, cvId);
      if (offlineCV) {
        return offlineCV;
      }

      const cvData = await firestoreService.cvs.get(userId, cvId);
      
      if (!cvData) {
        return null;
      }

      return transformFirestoreData({ 
        id: cvId, 
        exists: () => true, 
        data: () => cvData 
      });
    } catch (error) {
      console.error('Error getting CV:', error);
      
      // If network error, try offline data
      if (error.message.includes('network') || error.message.includes('offline')) {
        const offlineCV = offlineService.getOfflineCV(userId, cvId);
        if (offlineCV) {
          return offlineCV;
        }
      }
      
      throw new Error(`Failed to get CV: ${error.message}`);
    }
  }

  // Get all CVs for user
  async getAllCVs(userId, options = {}) {
    try {
      const {
        sortBy = 'updatedAt',
        sortOrder = 'desc',
        limit = null,
        templateId = null
      } = options;

      let cvs = await firestoreService.cvs.getAll(userId);

      // Filter by template if specified
      if (templateId) {
        cvs = cvs.filter(cv => cv.templateId === templateId);
      }

      // Sort CVs
      cvs.sort((a, b) => {
        const aValue = this.getNestedValue(a, sortBy);
        const bValue = this.getNestedValue(b, sortBy);

        if (sortOrder === 'desc') {
          return bValue > aValue ? 1 : -1;
        } else {
          return aValue > bValue ? 1 : -1;
        }
      });

      // Apply limit if specified
      if (limit) {
        cvs = cvs.slice(0, limit);
      }

      return cvs.map(cv => transformFirestoreData({
        id: cv.id,
        exists: () => true,
        data: () => cv
      }));
    } catch (error) {
      console.error('Error getting all CVs:', error);
      throw new Error(`Failed to get CVs: ${error.message}`);
    }
  }

  // Update CV with auto-save
  async updateCV(userId, cvId, updates, options = {}) {
    try {
      const { 
        autoSave = false, 
        validate = true,
        skipQueue = false,
        skipAutoSave = false
      } = options;

      if (autoSave && !skipQueue) {
        return this.queueAutoSave(userId, cvId, updates, validate);
      }

      // Validate updates if required
      if (validate) {
        const currentCV = await this.getCV(userId, cvId);
        if (!currentCV) {
          throw new Error('CV not found');
        }

        const updatedCV = { ...currentCV, ...updates };
        const validation = getValidationSummary(validateCV(updatedCV));
        
        if (!validation.isValid) {
          throw new Error(`Validation failed: ${validation.summary}`);
        }
      }

      // Check if online
      if (!offlineService.getConnectionStatus().isOnline) {
        // Save offline and queue for sync
        const currentCV = await this.getCV(userId, cvId);
        const updatedCV = { ...currentCV, ...updates };
        
        offlineService.saveOfflineCV(userId, cvId, updatedCV);
        offlineService.addToSyncQueue({
          type: 'UPDATE_CV',
          userId,
          cvId,
          data: updates
        });

        return { success: true, cvId, offline: true };
      }

      // Prepare data for Firestore
      const firestoreData = prepareDataForFirestore(updates);

      // Update CV in Firestore
      await firestoreService.cvs.update(userId, cvId, firestoreData);

      return { success: true, cvId };
    } catch (error) {
      console.error('Error updating CV:', error);
      
      // If network error and not already offline, try offline mode
      if (error.message.includes('network') || error.message.includes('offline')) {
        try {
          const currentCV = await this.getCV(userId, cvId);
          const updatedCV = { ...currentCV, ...updates };
          
          offlineService.saveOfflineCV(userId, cvId, updatedCV);
          offlineService.addToSyncQueue({
            type: 'UPDATE_CV',
            userId,
            cvId,
            data: updates
          });

          return { success: true, cvId, offline: true };
        } catch (offlineError) {
          console.error('Offline save also failed:', offlineError);
        }
      }
      
      throw new Error(`Failed to update CV: ${error.message}`);
    }
  }

  // Delete CV
  async deleteCV(userId, cvId) {
    try {
      // Cancel any pending auto-saves
      this.cancelAutoSave(cvId);

      // Delete CV from Firestore
      await firestoreService.cvs.delete(userId, cvId);

      return { success: true, cvId };
    } catch (error) {
      console.error('Error deleting CV:', error);
      throw new Error(`Failed to delete CV: ${error.message}`);
    }
  }

  // Duplicate CV
  async duplicateCV(userId, cvId, newTitle = null) {
    try {
      const originalCV = await this.getCV(userId, cvId);
      
      if (!originalCV) {
        throw new Error('Original CV not found');
      }

      // Create new CV with duplicated data
      const duplicatedCV = {
        ...originalCV,
        title: newTitle || `Copy of ${originalCV.title}`,
        metadata: {
          createdAt: new Date(),
          updatedAt: new Date(),
          version: 1,
          exportCount: 0
        }
      };

      // Remove the original ID
      delete duplicatedCV.id;

      return await this.createCV(userId, duplicatedCV);
    } catch (error) {
      console.error('Error duplicating CV:', error);
      throw new Error(`Failed to duplicate CV: ${error.message}`);
    }
  }

  // Auto-save functionality
  queueAutoSave(userId, cvId, updates, validate = false) {
    return new Promise((resolve, reject) => {
      // Cancel existing timer for this CV
      this.cancelAutoSave(cvId);

      // Store the save operation
      this.saveQueue.set(cvId, {
        userId,
        updates,
        validate,
        resolve,
        reject,
        timestamp: Date.now()
      });

      // Set new timer
      const timerId = setTimeout(async () => {
        await this.executeAutoSave(cvId);
      }, AUTO_SAVE_CONFIG.DEBOUNCE_DELAY);

      this.autoSaveTimers.set(cvId, timerId);
    });
  }

  // Execute auto-save
  async executeAutoSave(cvId) {
    const saveOperation = this.saveQueue.get(cvId);
    
    if (!saveOperation) {
      return;
    }

    const { userId, updates, validate, resolve, reject } = saveOperation;

    try {
      await this.updateCV(userId, cvId, updates, { 
        autoSave: false, 
        validate, 
        skipQueue: true 
      });

      // Clear from queue and reset retry count
      this.saveQueue.delete(cvId);
      this.retryCount.delete(cvId);
      this.autoSaveTimers.delete(cvId);

      resolve({ success: true, cvId, autoSaved: true });
    } catch (error) {
      const currentRetries = this.retryCount.get(cvId) || 0;
      
      if (currentRetries < AUTO_SAVE_CONFIG.MAX_RETRIES) {
        // Retry after delay
        this.retryCount.set(cvId, currentRetries + 1);
        
        setTimeout(() => {
          this.executeAutoSave(cvId);
        }, AUTO_SAVE_CONFIG.RETRY_DELAY * (currentRetries + 1));
      } else {
        // Max retries reached
        this.saveQueue.delete(cvId);
        this.retryCount.delete(cvId);
        this.autoSaveTimers.delete(cvId);

        reject(new Error(`Auto-save failed after ${AUTO_SAVE_CONFIG.MAX_RETRIES} retries: ${error.message}`));
      }
    }
  }

  // Cancel auto-save
  cancelAutoSave(cvId) {
    const timerId = this.autoSaveTimers.get(cvId);
    
    if (timerId) {
      clearTimeout(timerId);
      this.autoSaveTimers.delete(cvId);
    }

    // Clean up queue and retry count
    this.saveQueue.delete(cvId);
    this.retryCount.delete(cvId);
  }

  // Force save (bypass auto-save queue)
  async forceSave(userId, cvId, updates) {
    this.cancelAutoSave(cvId);
    return await this.updateCV(userId, cvId, updates, { 
      autoSave: false, 
      validate: true, 
      skipQueue: true 
    });
  }

  // Get auto-save status
  getAutoSaveStatus(cvId) {
    const hasTimer = this.autoSaveTimers.has(cvId);
    const hasQueuedSave = this.saveQueue.has(cvId);
    const retryCount = this.retryCount.get(cvId) || 0;

    return {
      isPending: hasTimer || hasQueuedSave,
      retryCount,
      queuedAt: hasQueuedSave ? this.saveQueue.get(cvId).timestamp : null
    };
  }

  // Real-time CV updates
  subscribeToCV(userId, cvId, callback) {
    return firestoreService.cvs.onSnapshot(userId, cvId, (cvData) => {
      if (cvData) {
        const transformedData = transformFirestoreData({
          id: cvId,
          exists: () => true,
          data: () => cvData
        });
        callback(transformedData);
      } else {
        callback(null);
      }
    });
  }

  // Subscribe to all CVs
  subscribeToAllCVs(userId, callback) {
    return firestoreService.cvs.onSnapshotAll(userId, (cvs) => {
      const transformedCVs = cvs.map(cv => transformFirestoreData({
        id: cv.id,
        exists: () => true,
        data: () => cv
      }));
      callback(transformedCVs);
    });
  }

  // Bulk operations
  async bulkUpdateCVs(userId, updates) {
    try {
      const results = [];
      
      // Process in batches
      for (let i = 0; i < updates.length; i += AUTO_SAVE_CONFIG.BATCH_SIZE) {
        const batch = updates.slice(i, i + AUTO_SAVE_CONFIG.BATCH_SIZE);
        
        const batchPromises = batch.map(({ cvId, data }) => 
          this.updateCV(userId, cvId, data, { validate: false })
        );

        const batchResults = await Promise.allSettled(batchPromises);
        results.push(...batchResults);
      }

      return results;
    } catch (error) {
      console.error('Error in bulk update:', error);
      throw new Error(`Bulk update failed: ${error.message}`);
    }
  }

  // Search CVs
  async searchCVs(userId, searchTerm, options = {}) {
    try {
      const { 
        searchFields = ['title', 'personalInfo.fullName'],
        limit = 10 
      } = options;

      const allCVs = await this.getAllCVs(userId);
      
      if (!searchTerm || searchTerm.trim() === '') {
        return allCVs.slice(0, limit);
      }

      const searchTermLower = searchTerm.toLowerCase();
      
      const filteredCVs = allCVs.filter(cv => {
        return searchFields.some(field => {
          const value = this.getNestedValue(cv, field);
          return value && value.toString().toLowerCase().includes(searchTermLower);
        });
      });

      return filteredCVs.slice(0, limit);
    } catch (error) {
      console.error('Error searching CVs:', error);
      throw new Error(`Search failed: ${error.message}`);
    }
  }

  // Utility methods
  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null;
    }, obj);
  }

  // Clean up resources
  cleanup() {
    // Cancel all pending auto-saves
    this.autoSaveTimers.forEach((timerId, cvId) => {
      clearTimeout(timerId);
    });

    this.autoSaveTimers.clear();
    this.saveQueue.clear();
    this.retryCount.clear();
  }
}

// Create singleton instance
export const cvService = new CVService();

// Export class for testing
export { CVService };