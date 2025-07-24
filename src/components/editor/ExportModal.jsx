import React, { useState, useRef } from 'react';
import { useExport } from '../../hooks/useExport';
import LoadingSpinner from '../common/LoadingSpinner';

const ExportModal = ({ isOpen, onClose, cv, templateElement }) => {
  const { 
    exportCV, 
    isExporting, 
    exportProgress, 
    exportError, 
    clearExportError,
    getSupportedFormats,
    formatFileSize,
    lastExport
  } = useExport();
  
  const [selectedFormat, setSelectedFormat] = useState('pdf');
  const [customFilename, setCustomFilename] = useState('');
  const [exportOptions, setExportOptions] = useState({
    quality: 0.95,
    includePhoto: true
  });

  const supportedFormats = getSupportedFormats();

  const handleExport = async () => {
    try {
      clearExportError();
      
      const options = {
        ...exportOptions,
        filename: customFilename || undefined
      };

      await exportCV(cv, selectedFormat, templateElement, options);
      
      // Close modal after successful export
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Export failed:', error);
      // Error is handled by the hook
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !isExporting) {
      onClose();
    }
  };

  const getPreviewFilename = () => {
    if (customFilename) {
      const extension = supportedFormats.find(f => f.id === selectedFormat)?.extension || '';
      return customFilename.endsWith(extension) ? customFilename : `${customFilename}${extension}`;
    }
    
    const name = cv?.personalInfo?.fullName || cv?.title || 'CV';
    const sanitizedName = name.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '_');
    const timestamp = new Date().toISOString().split('T')[0];
    const extension = supportedFormats.find(f => f.id === selectedFormat)?.extension || '';
    
    return `${sanitizedName}_${timestamp}${extension}`;
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-container export-modal">
        <div className="modal-header">
          <h2>Export CV</h2>
          {!isExporting && (
            <button 
              className="modal-close"
              onClick={onClose}
              aria-label="Close modal"
            >
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
          )}
        </div>

        <div className="modal-body">
          {isExporting ? (
            <div className="export-progress">
              <div className="progress-header">
                <h3>Exporting your CV...</h3>
                <p>Please wait while we generate your {selectedFormat.toUpperCase()} file.</p>
              </div>
              
              <div className="progress-bar-container">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
                <span className="progress-text">{exportProgress}%</span>
              </div>
              
              <div className="progress-status">
                {exportProgress < 25 && <span>Preparing export...</span>}
                {exportProgress >= 25 && exportProgress < 50 && <span>Processing CV data...</span>}
                {exportProgress >= 50 && exportProgress < 100 && <span>Generating {selectedFormat.toUpperCase()} file...</span>}
                {exportProgress === 100 && <span>Export complete!</span>}
              </div>
            </div>
          ) : (
            <>
              {/* Export Error */}
              {exportError && (
                <div className="error-message">
                  <svg width="20" height="20" viewBox="0 0 20 20">
                    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" fill="currentColor"/>
                  </svg>
                  <span>{exportError}</span>
                  <button onClick={clearExportError} className="error-dismiss">×</button>
                </div>
              )}

              {/* Format Selection */}
              <div className="form-group">
                <label className="form-label">Export Format</label>
                <div className="format-options">
                  {supportedFormats.map((format) => (
                    <div
                      key={format.id}
                      className={`format-option ${selectedFormat === format.id ? 'selected' : ''}`}
                      onClick={() => setSelectedFormat(format.id)}
                    >
                      <div className="format-icon">
                        {format.id === 'pdf' ? (
                          <svg width="24" height="24" viewBox="0 0 24 24">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" fill="none" stroke="currentColor" strokeWidth="2"/>
                            <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                        ) : (
                          <svg width="24" height="24" viewBox="0 0 24 24">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" fill="none" stroke="currentColor" strokeWidth="2"/>
                            <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                        )}
                      </div>
                      <div className="format-info">
                        <h4 className="format-name">{format.name}</h4>
                        <p className="format-description">{format.description}</p>
                      </div>
                      {selectedFormat === format.id && (
                        <div className="format-selected">
                          <svg width="20" height="20" viewBox="0 0 20 20">
                            <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" fill="currentColor"/>
                          </svg>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Filename */}
              <div className="form-group">
                <label htmlFor="filename" className="form-label">
                  Filename (optional)
                </label>
                <input
                  id="filename"
                  type="text"
                  className="form-input"
                  placeholder="Leave empty for auto-generated name"
                  value={customFilename}
                  onChange={(e) => setCustomFilename(e.target.value)}
                />
                <div className="filename-preview">
                  <span className="preview-label">Preview:</span>
                  <span className="preview-filename">{getPreviewFilename()}</span>
                </div>
              </div>

              {/* Export Options */}
              {selectedFormat === 'pdf' && (
                <div className="form-group">
                  <label className="form-label">PDF Options</label>
                  <div className="export-options">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={exportOptions.includePhoto}
                        onChange={(e) => setExportOptions(prev => ({
                          ...prev,
                          includePhoto: e.target.checked
                        }))}
                      />
                      <span className="checkbox-text">Include profile photo</span>
                    </label>
                    
                    <div className="quality-control">
                      <label className="form-label">Quality: {Math.round(exportOptions.quality * 100)}%</label>
                      <input
                        type="range"
                        min="0.5"
                        max="1"
                        step="0.05"
                        value={exportOptions.quality}
                        onChange={(e) => setExportOptions(prev => ({
                          ...prev,
                          quality: parseFloat(e.target.value)
                        }))}
                        className="quality-slider"
                      />
                      <div className="quality-labels">
                        <span>Smaller file</span>
                        <span>Better quality</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Last Export Info */}
              {lastExport && (
                <div className="last-export-info">
                  <h4>Last Export</h4>
                  <div className="export-details">
                    <span className="export-format">{lastExport.format.toUpperCase()}</span>
                    <span className="export-filename">{lastExport.filename}</span>
                    <span className="export-size">{formatFileSize(lastExport.size)}</span>
                    <span className="export-time">
                      {new Date(lastExport.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {!isExporting && (
          <div className="modal-footer">
            <button 
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="button"
              className="btn btn-primary"
              onClick={handleExport}
              disabled={!cv}
            >
              <svg width="16" height="16" viewBox="0 0 16 16">
                <path d="M8.5 1.5V11M5 8.5l3.5 3.5L12 8.5M2.5 13.5h11" stroke="currentColor" strokeWidth="1.5" fill="none"/>
              </svg>
              Export {selectedFormat.toUpperCase()}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExportModal;