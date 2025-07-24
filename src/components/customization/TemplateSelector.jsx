import React, { useState } from 'react';
import { templateService } from '../../services/templateService';

const TemplateSelector = ({ cv, onTemplateChange }) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [validationResult, setValidationResult] = useState(null);

  const templates = templateService.getAvailableTemplates();
  const currentTemplate = templateService.getTemplate(cv.templateId);

  const handleTemplateSelect = (template) => {
    if (template.id === cv.templateId) return;

    // Validate compatibility
    const validation = templateService.validateTemplateCompatibility(cv, template.id);
    setValidationResult(validation);
    setSelectedTemplate(template);

    if (!validation.isCompatible) {
      setShowConfirmDialog(true);
    } else {
      applyTemplate(template);
    }
  };

  const applyTemplate = (template) => {
    try {
      const result = templateService.switchTemplate(cv, template.id);
      onTemplateChange(result.cv, result.warnings);
      setShowConfirmDialog(false);
      setSelectedTemplate(null);
      setValidationResult(null);
    } catch (error) {
      console.error('Error switching template:', error);
      alert('Failed to switch template. Please try again.');
    }
  };

  const handleConfirmSwitch = () => {
    if (selectedTemplate) {
      applyTemplate(selectedTemplate);
    }
  };

  const handleCancelSwitch = () => {
    setShowConfirmDialog(false);
    setSelectedTemplate(null);
    setValidationResult(null);
  };

  const getTemplatePreview = (template) => {
    return (
      <div className="template-preview-mini">
        <div 
          className="template-preview-header"
          style={{ backgroundColor: template.styling.colors.primary }}
        />
        <div className="template-preview-content">
          <div className="template-preview-lines">
            <div className="template-preview-line" />
            <div className="template-preview-line short" />
            <div className="template-preview-line" />
            <div className="template-preview-line medium" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="template-selector">
      <div className="template-section">
        <h4 className="template-section-title">Current Template</h4>
        {currentTemplate && (
          <div className="current-template">
            <div className="current-template-info">
              {getTemplatePreview(currentTemplate)}
              <div className="current-template-details">
                <h5 className="current-template-name">{currentTemplate.name}</h5>
                <p className="current-template-description">{currentTemplate.description}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="template-section">
        <h4 className="template-section-title">Available Templates</h4>
        <div className="template-grid">
          {templates.map((template) => {
            const isActive = template.id === cv.templateId;
            const validation = templateService.validateTemplateCompatibility(cv, template.id);
            
            return (
              <button
                key={template.id}
                className={`template-option ${isActive ? 'active' : ''} ${!validation.isCompatible ? 'incompatible' : ''}`}
                onClick={() => handleTemplateSelect(template)}
                disabled={isActive}
              >
                <div className="template-option-preview">
                  {getTemplatePreview(template)}
                  {isActive && (
                    <div className="template-active-indicator">
                      <svg width="16" height="16" viewBox="0 0 16 16">
                        <path d="M13.854 3.646a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3.5-3.5a.5.5 0 11.708-.708L6.5 10.293l6.646-6.647a.5.5 0 01.708 0z" fill="currentColor"/>
                      </svg>
                    </div>
                  )}
                </div>
                
                <div className="template-option-info">
                  <h5 className="template-option-name">{template.name}</h5>
                  <p className="template-option-description">{template.description}</p>
                  
                  {!validation.isCompatible && (
                    <div className="template-compatibility-warning">
                      <svg width="14" height="14" viewBox="0 0 14 14">
                        <path d="M7 0a7 7 0 100 14A7 7 0 007 0zM6 3a1 1 0 112 0v4a1 1 0 11-2 0V3zM7 9a1 1 0 100 2 1 1 0 000-2z" fill="currentColor"/>
                      </svg>
                      <span>Some sections not supported</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="template-section">
        <h4 className="template-section-title">Template Recommendations</h4>
        <div className="template-recommendations">
          {templateService.getTemplateRecommendations(cv).slice(0, 3).map((template, index) => (
            <div key={template.id} className="template-recommendation">
              <div className="recommendation-rank">#{index + 1}</div>
              <div className="recommendation-info">
                <h6 className="recommendation-name">{template.name}</h6>
                <p className="recommendation-score">
                  {Math.round(template.score * 100)}% compatibility
                </p>
                <p className="recommendation-details">
                  Supports {template.supportedSectionCount} of {template.totalSections} sections
                </p>
              </div>
              <button
                className="btn btn-outline btn-xs"
                onClick={() => handleTemplateSelect(template)}
                disabled={template.id === cv.templateId}
              >
                {template.id === cv.templateId ? 'Current' : 'Apply'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && selectedTemplate && validationResult && (
        <div className="template-confirm-overlay">
          <div className="template-confirm-dialog">
            <div className="template-confirm-header">
              <h4>Switch to {selectedTemplate.name}?</h4>
              <button
                className="template-confirm-close"
                onClick={handleCancelSwitch}
                aria-label="Close dialog"
              >
                <svg width="20" height="20" viewBox="0 0 20 20">
                  <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            
            <div className="template-confirm-content">
              <div className="template-confirm-warning">
                <svg width="24" height="24" viewBox="0 0 24 24">
                  <path d="M12 2a10 10 0 100 20 10 10 0 000-20zM11 7a1 1 0 112 0v6a1 1 0 11-2 0V7zM12 17a1 1 0 100-2 1 1 0 000 2z" fill="currentColor"/>
                </svg>
                <div className="template-confirm-message">
                  <p>This template doesn't support all your current sections.</p>
                  {validationResult.warnings.map((warning, index) => (
                    <p key={index} className="template-warning-detail">{warning}</p>
                  ))}
                  <p><strong>Your content will be preserved</strong> and hidden sections can be restored by switching to a compatible template.</p>
                </div>
              </div>
            </div>
            
            <div className="template-confirm-actions">
              <button
                className="btn btn-secondary"
                onClick={handleCancelSwitch}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleConfirmSwitch}
              >
                Switch Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplateSelector;