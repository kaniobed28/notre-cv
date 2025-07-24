import { createCV, DEFAULT_CV_STRUCTURE } from '../types';

// Guest storage service for managing CVs in localStorage
class GuestStorageService {
  constructor() {
    this.storageKey = 'cv_creator_guest_data';
    this.currentCVKey = 'cv_creator_current_guest_cv';
  }

  // Get all guest CVs from localStorage
  getAllGuestCVs() {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading guest CVs:', error);
      return [];
    }
  }

  // Save guest CV to localStorage
  saveGuestCV(cvData) {
    try {
      const existingCVs = this.getAllGuestCVs();
      const cvId = cvData.id || `guest_cv_${Date.now()}`;
      
      // Create CV with guest-specific structure
      const guestCV = {
        ...createCV(cvData),
        id: cvId,
        isGuest: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Update existing CV or add new one
      const existingIndex = existingCVs.findIndex(cv => cv.id === cvId);
      if (existingIndex >= 0) {
        existingCVs[existingIndex] = guestCV;
      } else {
        existingCVs.push(guestCV);
      }

      localStorage.setItem(this.storageKey, JSON.stringify(existingCVs));
      return guestCV;
    } catch (error) {
      console.error('Error saving guest CV:', error);
      throw new Error('Failed to save CV locally');
    }
  }

  // Get specific guest CV
  getGuestCV(cvId) {
    try {
      const cvs = this.getAllGuestCVs();
      return cvs.find(cv => cv.id === cvId) || null;
    } catch (error) {
      console.error('Error getting guest CV:', error);
      return null;
    }
  }

  // Delete guest CV
  deleteGuestCV(cvId) {
    try {
      const cvs = this.getAllGuestCVs();
      const filteredCVs = cvs.filter(cv => cv.id !== cvId);
      localStorage.setItem(this.storageKey, JSON.stringify(filteredCVs));
      return true;
    } catch (error) {
      console.error('Error deleting guest CV:', error);
      return false;
    }
  }

  // Set current guest CV (for the editor)
  setCurrentGuestCV(cvData) {
    try {
      localStorage.setItem(this.currentCVKey, JSON.stringify(cvData));
    } catch (error) {
      console.error('Error setting current guest CV:', error);
    }
  }

  // Get current guest CV
  getCurrentGuestCV() {
    try {
      const data = localStorage.getItem(this.currentCVKey);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting current guest CV:', error);
      return null;
    }
  }

  // Clear current guest CV
  clearCurrentGuestCV() {
    try {
      localStorage.removeItem(this.currentCVKey);
    } catch (error) {
      console.error('Error clearing current guest CV:', error);
    }
  }

  // Create new guest CV
  createNewGuestCV(templateId = 'modern-template') {
    const newCV = {
      ...DEFAULT_CV_STRUCTURE,
      id: `guest_cv_${Date.now()}`,
      templateId,
      title: 'My CV (Guest)',
      isGuest: true
    };

    this.setCurrentGuestCV(newCV);
    return newCV;
  }

  // Migrate guest CVs to authenticated user
  async migrateGuestCVsToUser(userId, cvService) {
    try {
      const guestCVs = this.getAllGuestCVs();
      const migratedCVs = [];

      for (const guestCV of guestCVs) {
        try {
          // Remove guest-specific properties
          const { isGuest, id, ...cvData } = guestCV;
          
          // Create authenticated CV
          const authenticatedCV = await cvService.createCV(userId, {
            ...cvData,
            title: cvData.title.replace(' (Guest)', '')
          });
          
          migratedCVs.push(authenticatedCV);
        } catch (error) {
          console.error('Error migrating guest CV:', error);
          // Continue with other CVs even if one fails
        }
      }

      // Clear guest data after successful migration
      if (migratedCVs.length > 0) {
        this.clearAllGuestData();
      }

      return migratedCVs;
    } catch (error) {
      console.error('Error migrating guest CVs:', error);
      throw new Error('Failed to migrate guest CVs');
    }
  }

  // Clear all guest data
  clearAllGuestData() {
    try {
      localStorage.removeItem(this.storageKey);
      localStorage.removeItem(this.currentCVKey);
    } catch (error) {
      console.error('Error clearing guest data:', error);
    }
  }

  // Check if there are any guest CVs
  hasGuestCVs() {
    return this.getAllGuestCVs().length > 0;
  }

  // Get guest CV count
  getGuestCVCount() {
    return this.getAllGuestCVs().length;
  }

  // Export guest CV data (for backup before auth)
  exportGuestData() {
    return {
      cvs: this.getAllGuestCVs(),
      currentCV: this.getCurrentGuestCV(),
      exportedAt: new Date().toISOString()
    };
  }

  // Import guest CV data
  importGuestData(data) {
    try {
      if (data.cvs && Array.isArray(data.cvs)) {
        localStorage.setItem(this.storageKey, JSON.stringify(data.cvs));
      }
      
      if (data.currentCV) {
        localStorage.setItem(this.currentCVKey, JSON.stringify(data.currentCV));
      }
      
      return true;
    } catch (error) {
      console.error('Error importing guest data:', error);
      return false;
    }
  }
}

// Create singleton instance
export const guestStorageService = new GuestStorageService();

// Export class for testing
export { GuestStorageService };