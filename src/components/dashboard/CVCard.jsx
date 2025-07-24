import React, { useState } from 'react';
import { formatDate } from '../../utils/dateHelpers';

const CVCard = ({ cv, viewMode = 'grid', onEdit, onDelete, onDuplicate }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleEdit = () => {
    setShowMenu(false);
    onEdit();
  };

  const handleDuplicate = async () => {
    setShowMenu(false);
    setIsLoading(true);
    try {
      await onDuplicate();
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    setShowMenu(false);
    onDelete();
  };

  const toggleMenu = (e) => {
    e.stopPropagation();
    setShowMenu(!showMenu);
  };

  const closeMenu = () => {
    setShowMenu(false);
  };

  // Get template display name
  const getTemplateName = (templateId) => {
    const templateNames = {
      'modern-template': 'Modern',
      'classic-template': 'Classic',
      'creative-template': 'Creative',
      'minimal-template': 'Minimal',
      'professional-template': 'Professional'
    };
    return templateNames[templateId] || 'Custom';
  };

  // Get primary color for template preview
  const getPrimaryColor = () => {
    return cv.styling?.colors?.primary || '#2563eb';
  };

  if (viewMode === 'list') {
    return (
      <div className="cv-card cv-card-list" onClick={handleEdit}>
        <div className="cv-card-content">
          <div className="cv-info">
            <div className="cv-preview-mini">
              <div 
                className="preview-header" 
                style={{ backgroundColor: getPrimaryColor() }}
              />
              <div className="preview-lines">
                <div className="preview-line" />
                <div className="preview-line short" />
                <div className="preview-line" />
              </div>
            </div>
            
            <div className="cv-details">
              <h3 className="cv-title">{cv.title}</h3>
              <div className="cv-meta">
                <span className="cv-template">
                  {getTemplateName(cv.templateId)} Template
                </span>
                <span className="cv-separator">•</span>
                <span className="cv-updated">
                  Updated {formatDate(cv.metadata?.updatedAt, 'MMM d, yyyy')}
                </span>
              </div>
              {cv.personalInfo?.fullName && (
                <div className="cv-author">
                  {cv.personalInfo.fullName}
                </div>
              )}
            </div>
          </div>

          <div className="cv-actions">
            <div className="cv-menu-container">
              <button 
                className="cv-menu-trigger"
                onClick={toggleMenu}
                aria-label="CV options"
              >
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <path d="M8 4a1 1 0 100-2 1 1 0 000 2zM8 9a1 1 0 100-2 1 1 0 000 2zM8 14a1 1 0 100-2 1 1 0 000 2z" fill="currentColor"/>
                </svg>
              </button>

              {showMenu && (
                <>
                  <div className="menu-overlay" onClick={closeMenu} />
                  <div className="cv-menu">
                    <button className="menu-item" onClick={handleEdit}>
                      <svg width="16" height="16" viewBox="0 0 16 16" className="menu-icon">
                        <path d="M11.293 1.293a1 1 0 011.414 0l2 2a1 1 0 010 1.414l-9 9A1 1 0 015 14H3a1 1 0 01-1-1v-2a1 1 0 01.293-.707l9-9z" fill="currentColor"/>
                      </svg>
                      Edit
                    </button>
                    <button className="menu-item" onClick={handleDuplicate} disabled={isLoading}>
                      <svg width="16" height="16" viewBox="0 0 16 16" className="menu-icon">
                        <path d="M4 2a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2V4a2 2 0 00-2-2H4zM2 4a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V4z" fill="currentColor"/>
                      </svg>
                      {isLoading ? 'Duplicating...' : 'Duplicate'}
                    </button>
                    <button className="menu-item danger" onClick={handleDelete}>
                      <svg width="16" height="16" viewBox="0 0 16 16" className="menu-icon">
                        <path d="M6 2a1 1 0 00-1 1v1H3a1 1 0 000 2h1v7a2 2 0 002 2h4a2 2 0 002-2V6h1a1 1 0 100-2h-2V3a1 1 0 00-1-1H6z" fill="currentColor"/>
                      </svg>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div className="cv-card cv-card-grid" onClick={handleEdit}>
      <div className="cv-card-header">
        <div className="cv-preview">
          <div 
            className="preview-header" 
            style={{ backgroundColor: getPrimaryColor() }}
          />
          <div className="preview-content">
            <div className="preview-lines">
              <div className="preview-line" />
              <div className="preview-line short" />
              <div className="preview-line" />
              <div className="preview-line medium" />
            </div>
          </div>
        </div>
        
        <div className="cv-menu-container">
          <button 
            className="cv-menu-trigger"
            onClick={toggleMenu}
            aria-label="CV options"
          >
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path d="M8 4a1 1 0 100-2 1 1 0 000 2zM8 9a1 1 0 100-2 1 1 0 000 2zM8 14a1 1 0 100-2 1 1 0 000 2z" fill="currentColor"/>
            </svg>
          </button>

          {showMenu && (
            <>
              <div className="menu-overlay" onClick={closeMenu} />
              <div className="cv-menu">
                <button className="menu-item" onClick={handleEdit}>
                  <svg width="16" height="16" viewBox="0 0 16 16" className="menu-icon">
                    <path d="M11.293 1.293a1 1 0 011.414 0l2 2a1 1 0 010 1.414l-9 9A1 1 0 015 14H3a1 1 0 01-1-1v-2a1 1 0 01.293-.707l9-9z" fill="currentColor"/>
                  </svg>
                  Edit
                </button>
                <button className="menu-item" onClick={handleDuplicate} disabled={isLoading}>
                  <svg width="16" height="16" viewBox="0 0 16 16" className="menu-icon">
                    <path d="M4 2a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2V4a2 2 0 00-2-2H4zM2 4a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V4z" fill="currentColor"/>
                  </svg>
                  {isLoading ? 'Duplicating...' : 'Duplicate'}
                </button>
                <button className="menu-item danger" onClick={handleDelete}>
                  <svg width="16" height="16" viewBox="0 0 16 16" className="menu-icon">
                    <path d="M6 2a1 1 0 00-1 1v1H3a1 1 0 000 2h1v7a2 2 0 002 2h4a2 2 0 002-2V6h1a1 1 0 100-2h-2V3a1 1 0 00-1-1H6z" fill="currentColor"/>
                  </svg>
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="cv-card-body">
        <h3 className="cv-title">{cv.title}</h3>
        <div className="cv-meta">
          <span className="cv-template">
            {getTemplateName(cv.templateId)}
          </span>
          <span className="cv-separator">•</span>
          <span className="cv-updated">
            {formatDate(cv.metadata?.updatedAt, 'MMM d')}
          </span>
        </div>
        {cv.personalInfo?.fullName && (
          <div className="cv-author">
            {cv.personalInfo.fullName}
          </div>
        )}
      </div>
    </div>
  );
};

export default CVCard;