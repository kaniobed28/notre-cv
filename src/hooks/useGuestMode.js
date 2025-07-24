import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { guestStorageService } from '../services/guestStorage';
import { cvService } from '../services/cvService';

export const useGuestMode = () => {
  const { user } = useAuth();
  const [guestCVs, setGuestCVs] = useState([]);
  const [currentGuestCV, setCurrentGuestCV] = useState(null);
  const [isGuestMode, setIsGuestMode] = useState(!user);
  const [showMigrationPrompt, setShowMigrationPrompt] = useState(false);

  // Load guest data on mount
  useEffect(() => {
    if (!user) {
      const cvs = guestStorageService.getAllGuestCVs();
      const current = guestStorageService.getCurrentGuestCV();
      
      setGuestCVs(cvs);
      setCurrentGuestCV(current);
      setIsGuestMode(true);
    } else {
      setIsGuestMode(false);
      
      // Check if there are guest CVs to migrate
      if (guestStorageService.hasGuestCVs()) {
        setShowMigrationPrompt(true);
      }
    }
  }, [user]);

  // Create new guest CV
  const createGuestCV = useCallback((templateId) => {
    const newCV = guestStorageService.createNewGuestCV(templateId);
    setCurrentGuestCV(newCV);
    
    // Add to guest CVs list
    setGuestCVs(prev => [newCV, ...prev]);
    
    return newCV;
  }, []);

  // Update guest CV
  const updateGuestCV = useCallback((cvData) => {
    const updatedCV = guestStorageService.saveGuestCV(cvData);
    setCurrentGuestCV(updatedCV);
    
    // Update in guest CVs list
    setGuestCVs(prev => 
      prev.map(cv => cv.id === updatedCV.id ? updatedCV : cv)
    );
    
    return updatedCV;
  }, []);

  // Load guest CV for editing
  const loadGuestCV = useCallback((cvId) => {
    const cv = guestStorageService.getGuestCV(cvId);
    if (cv) {
      guestStorageService.setCurrentGuestCV(cv);
      setCurrentGuestCV(cv);
    }
    return cv;
  }, []);

  // Delete guest CV
  const deleteGuestCV = useCallback((cvId) => {
    const success = guestStorageService.deleteGuestCV(cvId);
    if (success) {
      setGuestCVs(prev => prev.filter(cv => cv.id !== cvId));
      
      // Clear current CV if it was deleted
      if (currentGuestCV?.id === cvId) {
        guestStorageService.clearCurrentGuestCV();
        setCurrentGuestCV(null);
      }
    }
    return success;
  }, [currentGuestCV]);

  // Migrate guest CVs to authenticated user
  const migrateGuestCVs = useCallback(async () => {
    if (!user) {
      throw new Error('User must be authenticated to migrate CVs');
    }

    try {
      const migratedCVs = await guestStorageService.migrateGuestCVsToUser(user.uid, cvService);
      
      // Clear guest state
      setGuestCVs([]);
      setCurrentGuestCV(null);
      setShowMigrationPrompt(false);
      
      return migratedCVs;
    } catch (error) {
      console.error('Error migrating guest CVs:', error);
      throw error;
    }
  }, [user]);

  // Dismiss migration prompt
  const dismissMigrationPrompt = useCallback(() => {
    setShowMigrationPrompt(false);
  }, []);

  // Clear all guest data
  const clearGuestData = useCallback(() => {
    guestStorageService.clearAllGuestData();
    setGuestCVs([]);
    setCurrentGuestCV(null);
    setShowMigrationPrompt(false);
  }, []);

  // Get guest CV count
  const getGuestCVCount = useCallback(() => {
    return guestStorageService.getGuestCVCount();
  }, []);

  // Check if there are unsaved changes
  const hasUnsavedChanges = useCallback(() => {
    return !!currentGuestCV;
  }, [currentGuestCV]);

  // Auto-save guest CV (debounced)
  const autoSaveGuestCV = useCallback((cvData) => {
    if (!isGuestMode) return;
    
    // Simple auto-save without debouncing for guest mode
    updateGuestCV(cvData);
  }, [isGuestMode, updateGuestCV]);

  return {
    // State
    isGuestMode,
    guestCVs,
    currentGuestCV,
    showMigrationPrompt,
    
    // Actions
    createGuestCV,
    updateGuestCV,
    loadGuestCV,
    deleteGuestCV,
    migrateGuestCVs,
    dismissMigrationPrompt,
    clearGuestData,
    autoSaveGuestCV,
    
    // Utilities
    getGuestCVCount,
    hasUnsavedChanges
  };
};