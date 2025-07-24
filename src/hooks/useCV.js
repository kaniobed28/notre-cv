import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { cvService } from '../services/cvService';
import { useOffline } from './useOffline';

// Custom hook for CV operations
export const useCV = (cvId = null) => {
  const { user } = useAuth();
  const { isOnline, getAllOfflineCVs } = useOffline();
  const [cv, setCV] = useState(null);
  const [cvs, setCVs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [autoSaveStatus, setAutoSaveStatus] = useState({ isPending: false });
  
  // Refs for cleanup
  const unsubscribeRef = useRef(null);
  const unsubscribeAllRef = useRef(null);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Create new CV
  const createCV = useCallback(async (cvData = {}) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      setLoading(true);
      setError(null);
      
      const newCV = await cvService.createCV(user.uid, cvData);
      return newCV;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Load single CV
  const loadCV = useCallback(async (targetCvId) => {
    if (!user || !targetCvId) return;

    try {
      setLoading(true);
      setError(null);
      
      const cvData = await cvService.getCV(user.uid, targetCvId);
      setCV(cvData);
      return cvData;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Load all CVs
  const loadAllCVs = useCallback(async (options = {}) => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);
      
      let allCVs = [];
      
      try {
        // Try to get CVs from server
        allCVs = await cvService.getAllCVs(user.uid, options);
      } catch (error) {
        // If network error, fall back to offline CVs
        if (error.message.includes('network') || error.message.includes('offline')) {
          console.warn('Loading offline CVs due to network error');
          const offlineCVs = getAllOfflineCVs(user.uid);
          allCVs = Object.values(offlineCVs);
        } else {
          throw error;
        }
      }
      
      // If offline or has offline data, merge with offline CVs
      if (!isOnline) {
        const offlineCVs = getAllOfflineCVs(user.uid);
        const offlineCVsArray = Object.values(offlineCVs);
        
        // Merge online and offline CVs, prioritizing offline versions
        const mergedCVs = [...allCVs];
        offlineCVsArray.forEach(offlineCV => {
          const existingIndex = mergedCVs.findIndex(cv => cv.id === offlineCV.id);
          if (existingIndex >= 0) {
            // Replace with offline version (more recent)
            mergedCVs[existingIndex] = offlineCV;
          } else {
            // Add new offline CV
            mergedCVs.push(offlineCV);
          }
        });
        
        allCVs = mergedCVs;
      }
      
      setCVs(allCVs);
      return allCVs;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user, isOnline, getAllOfflineCVs]);

  // Update CV with immediate local state update for real-time preview
  const updateCV = useCallback(async (updates, options = {}) => {
    if (!user || !cvId) {
      throw new Error('User not authenticated or CV ID not provided');
    }

    try {
      setError(null);
      
      // Update local state immediately for real-time preview
      if (options.immediate !== false) {
        setCV(prevCV => prevCV ? { ...prevCV, ...updates } : null);
      }
      
      const result = await cvService.updateCV(user.uid, cvId, updates, options);
      
      return result;
    } catch (error) {
      setError(error.message);
      // Revert local changes on error if immediate update was applied
      if (options.immediate !== false) {
        // Reload CV from server to revert changes
        loadCV(cvId).catch(console.error);
      }
      throw error;
    }
  }, [user, cvId]);

  // Auto-save CV
  const autoSaveCV = useCallback(async (updates) => {
    if (!user || !cvId) return;

    try {
      setAutoSaveStatus({ isPending: true });
      
      // Update local state immediately for real-time preview
      setCV(prevCV => prevCV ? { ...prevCV, ...updates } : null);
      
      const result = await cvService.updateCV(user.uid, cvId, updates, { 
        autoSave: true, 
        validate: false 
      });
      
      setAutoSaveStatus({ isPending: false, lastSaved: new Date() });
      return result;
    } catch (error) {
      setAutoSaveStatus({ isPending: false, error: error.message });
      // Don't throw error for auto-save failures to avoid disrupting user experience
      console.warn('Auto-save failed:', error.message);
    }
  }, [user, cvId]);

  // Force save CV
  const forceSaveCV = useCallback(async (updates) => {
    if (!user || !cvId) {
      throw new Error('User not authenticated or CV ID not provided');
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await cvService.forceSave(user.uid, cvId, updates);
      setCV(prevCV => prevCV ? { ...prevCV, ...updates } : null);
      
      return result;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user, cvId]);

  // Delete CV
  const deleteCV = useCallback(async (targetCvId) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    const cvIdToDelete = targetCvId || cvId;
    if (!cvIdToDelete) {
      throw new Error('CV ID not provided');
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await cvService.deleteCV(user.uid, cvIdToDelete);
      
      // Update local state
      if (cvIdToDelete === cvId) {
        setCV(null);
      }
      setCVs(prevCVs => prevCVs.filter(cv => cv.id !== cvIdToDelete));
      
      return result;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user, cvId]);

  // Duplicate CV
  const duplicateCV = useCallback(async (targetCvId, newTitle) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    const cvIdToDuplicate = targetCvId || cvId;
    if (!cvIdToDuplicate) {
      throw new Error('CV ID not provided');
    }

    try {
      setLoading(true);
      setError(null);
      
      const duplicatedCV = await cvService.duplicateCV(user.uid, cvIdToDuplicate, newTitle);
      
      // Add to local CVs list
      setCVs(prevCVs => [duplicatedCV, ...prevCVs]);
      
      return duplicatedCV;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user, cvId]);

  // Search CVs
  const searchCVs = useCallback(async (searchTerm, options = {}) => {
    if (!user) return [];

    try {
      setLoading(true);
      setError(null);
      
      const results = await cvService.searchCVs(user.uid, searchTerm, options);
      return results;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Subscribe to CV changes
  useEffect(() => {
    if (!user || !cvId) return;

    const unsubscribe = cvService.subscribeToCV(user.uid, cvId, (cvData) => {
      setCV(cvData);
    });

    unsubscribeRef.current = unsubscribe;

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [user, cvId]);

  // Subscribe to all CVs changes
  useEffect(() => {
    if (!user) return;

    const unsubscribe = cvService.subscribeToAllCVs(user.uid, (allCVs) => {
      setCVs(allCVs);
    });

    unsubscribeAllRef.current = unsubscribe;

    return () => {
      if (unsubscribeAllRef.current) {
        unsubscribeAllRef.current();
      }
    };
  }, [user]);

  // Update auto-save status
  useEffect(() => {
    if (!cvId) return;

    const interval = setInterval(() => {
      const status = cvService.getAutoSaveStatus(cvId);
      setAutoSaveStatus(prevStatus => ({
        ...prevStatus,
        ...status
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [cvId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
      if (unsubscribeAllRef.current) {
        unsubscribeAllRef.current();
      }
    };
  }, []);

  return {
    // State
    cv,
    cvs,
    loading,
    error,
    autoSaveStatus,
    
    // Actions
    createCV,
    loadCV,
    loadAllCVs,
    updateCV,
    autoSaveCV,
    forceSaveCV,
    deleteCV,
    duplicateCV,
    searchCVs,
    clearError
  };
};

// Hook for auto-save functionality
export const useAutoSave = (cvId, data, options = {}) => {
  const { autoSaveCV } = useCV(cvId);
  const [lastSaved, setLastSaved] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const timeoutRef = useRef(null);
  const previousDataRef = useRef(null);

  const {
    delay = 3000,
    enabled = true,
    onSave = null,
    onError = null
  } = options;

  const triggerAutoSave = useCallback(async () => {
    if (!enabled || !data || !cvId) return;

    // Check if data has actually changed
    const currentDataString = JSON.stringify(data);
    const previousDataString = JSON.stringify(previousDataRef.current);
    
    if (currentDataString === previousDataString) {
      return;
    }

    try {
      setIsSaving(true);
      await autoSaveCV(data);
      setLastSaved(new Date());
      previousDataRef.current = data;
      
      if (onSave) {
        onSave(data);
      }
    } catch (error) {
      if (onError) {
        onError(error);
      }
    } finally {
      setIsSaving(false);
    }
  }, [enabled, data, cvId, autoSaveCV, onSave, onError]);

  // Debounced auto-save
  useEffect(() => {
    if (!enabled || !data) return;

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout
    timeoutRef.current = setTimeout(triggerAutoSave, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [data, delay, enabled, triggerAutoSave]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    lastSaved,
    isSaving,
    triggerAutoSave
  };
};