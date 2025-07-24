import React, { useState } from 'react';
import { useExport } from '../../hooks/useExport';

const ExportButton = ({ cv }) => {
  const { exportToPDF, exportToDOCX, isExporting, exportProgress, exportError } = useExport();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleExportPDF = async () => {
    try {
      setShowDropdown(false);
      await exportToPDF(cv, {
        filename: `${cv.title || 'CV'}.pdf`,
        quality: 1.0,
        format: 'a4',
        orientation: 'portrait'
      });
    } catch (error) {
      console.error('PDF export failed:', error);
    }
  };

  const handleExportDOCX = async () => {
    try {
      setShowDropdown(false);
      await exportToDOCX(cv, {
        filename: `${cv.title || 'CV'}.docx`
      });
    } catch (error) {
      console.error('DOCX export failed:', error);
    }
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  const closeDropdown = () => {
    setShowDropdown(false);
  };

  return (
    <div className="export-button-container">
      <button
        className={`export-button ${isExporting ? 'exporting' : ''}`}
        onClick={toggleDropdown}
        disabled={isExporting}
        title="Export CV"
      >
        {isExporting ? (
          <>
            <div className="export-spinner" />
            <span>Exporting...</span>
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path d="M8.5 1.5A1.5 1.5 0 0010 0h4a2 2 0 012 2v12a2 2 0 01-2 2H2a2 2 0 01-2-2V2a2 2 0 012-2h4a1.5 1.5 0 001.5 1.5v7a.5.5 0 01-.854.354L4.5 6.707l-1.146 1.147a.5.5 0 01-.708-.708L4.793 5H1.5a.5.5 0 010-1h3.293L2.646 1.854a.5.5 0 11.708-.708L4.5 2.293 6.646.146A.5.5 0 017.5.5v8a.5.5 0 01-.5.5z" fill="currentColor"/>
            </svg>
            <span>Export</span>
            <svg width="12" height="12" viewBox="0 0 12 12" className="dropdown-arrow">
              <path d="M3 4.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
            </svg>
          </>
        )}
      </button>

      {showDropdown && !isExporting && (
        <>
          <div className="export-dropdown-overlay" onClick={closeDropdown} />
          <div className="export-dropdown">
            <div className="export-dropdown-header">
              <h4>Export CV</h4>
            </div>
            
            <div className="export-options">
              <button
                className="export-option"
                onClick={handleExportPDF}
              >
                <div className="export-option-icon">
                  <svg width="20" height="20" viewBox="0 0 20 20">
                    <path d="M4 2a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2H4zm0 2h12v12H4V4z" fill="currentColor"/>
                    <path d="M6 6h8v2H6V6zM6 9h8v2H6V9zM6 12h5v2H6v-2z" fill="currentColor"/>
                  </svg>
                </div>
                <div className="export-option-info">
                  <h5>PDF Document</h5>
                  <p>High-quality PDF for printing and sharing</p>
                </div>
                <div className="export-option-badge">
                  Recommended
                </div>
              </button>

              <button
                className="export-option"
                onClick={handleExportDOCX}
              >
                <div className="export-option-icon">
                  <svg width="20" height="20" viewBox="0 0 20 20">
                    <path d="M4 2a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2H4zm0 2h12v12H4V4z" fill="currentColor"/>
                    <path d="M7 7h6v1H7V7zM7 9h6v1H7V9zM7 11h4v1H7v-1z" fill="currentColor"/>
                  </svg>
                </div>
                <div className="export-option-info">
                  <h5>Word Document</h5>
                  <p>Editable DOCX format for Microsoft Word</p>
                </div>
              </button>
            </div>

            {exportError && (
              <div className="export-error">
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <path d="M8 0a8 8 0 100 16A8 8 0 008 0zM7 3a1 1 0 112 0v4a1 1 0 11-2 0V3zM8 11a1 1 0 100-2 1 1 0 000 2z" fill="currentColor"/>
                </svg>
                <span>{exportError}</span>
              </div>
            )}
          </div>
        </>
      )}

      {isExporting && exportProgress > 0 && (
        <div className="export-progress">
          <div className="export-progress-bar">
            <div 
              className="export-progress-fill"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
          <span className="export-progress-text">{exportProgress}%</span>
        </div>
      )}
    </div>
  );
};

export default ExportButton;