import { useState } from 'react';
import { exportService } from '../services/exportService';

export const useExport = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportError, setExportError] = useState(null);

  // Export CV as PDF
  const exportToPDF = async (cv, options = {}) => {
    try {
      setIsExporting(true);
      setExportError(null);
      setExportProgress(0);

      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setExportProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const result = await exportService.exportToPDF(cv, options);
      
      clearInterval(progressInterval);
      setExportProgress(100);
      
      // Reset progress after a short delay
      setTimeout(() => {
        setExportProgress(0);
      }, 1000);

      return result;
    } catch (error) {
      setExportError(error.message);
      throw error;
    } finally {
      setIsExporting(false);
    }
  };

  // Export CV as DOCX
  const exportToDOCX = async (cv, options = {}) => {
    try {
      setIsExporting(true);
      setExportError(null);
      setExportProgress(0);

      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setExportProgress(prev => Math.min(prev + 15, 90));
      }, 150);

      const result = await exportService.exportToDOCX(cv, options);
      
      clearInterval(progressInterval);
      setExportProgress(100);
      
      // Reset progress after a short delay
      setTimeout(() => {
        setExportProgress(0);
      }, 1000);

      return result;
    } catch (error) {
      setExportError(error.message);
      throw error;
    } finally {
      setIsExporting(false);
    }
  };

  // Clear export error
  const clearExportError = () => {
    setExportError(null);
  };

  // Get export status
  const getExportStatus = () => {
    return exportService.getExportStatus();
  };

  return {
    // State
    isExporting,
    exportProgress,
    exportError,
    
    // Actions
    exportToPDF,
    exportToDOCX,
    clearExportError,
    getExportStatus
  };
};