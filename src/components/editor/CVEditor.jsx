import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useCV, useAutoSave } from '../../hooks/useCV';
import { useAuthOperations } from '../../hooks/useAuth';
import { ROUTES } from '../../utils/constants';
import Header from '../common/Header';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorBoundary from '../common/ErrorBoundary';
import SectionManager from './SectionManager';
import CVPreview from '../preview/CVPreview';
import StylePanel from '../customization/StylePanel';
import ExportButton from './ExportButton';
import { useExport } from '../../hooks/useExport';

const CVEditor = () => {
  const { cvId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthOperations();
  const { cv, loading, error, loadCV, updateCV, clearError } = useCV(cvId);
  const [activeSection, setActiveSection] = useState(null);
  const [previewMode, setPreviewMode] = useState('desktop'); // desktop, tablet, mobile
  const [showPreview, setShowPreview] = useState(true);
  const [showStylePanel, setShowStylePanel] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);

  // Auto-save functionality
  const { lastSaved, isSaving } = useAutoSave(cvId, cv, {
    enabled: true,
    delay: 3000,
    onSave: () => setUnsavedChanges(false),
    onError: (error) => console.warn('Auto-save failed:', error)
  });

  // Load CV on component mount
  useEffect(() => {
    if (user && cvId) {
      loadCV(cvId).catch((error) => {
        console.error('Failed to load CV:', error);
        navigate(ROUTES.DASHBOARD);
      });
    }
  }, [user, cvId, loadCV, navigate]);

  // Clear errors when component mounts
  useEffect(() => {
    clearError();
  }, [clearError]);

  // Handle CV updates with immediate local state update for real-time preview
  const handleCVUpdate = async (updates) => {
    try {
      setUnsavedChanges(true);
      
      // The useCV hook now handles immediate local updates by default
      await updateCV(updates, { autoSave: true, validate: false });
    } catch (error) {
      console.error('Error updating CV:', error);
      // Error is already handled by the useCV hook
    }
  };

  // Handle section reordering
  const handleSectionReorder = (dragIndex, dropIndex) => {
    if (!cv || !cv.sections) return;

    const newSections = [...cv.sections];
    const draggedSection = newSections[dragIndex];
    
    // Remove dragged section and insert at new position
    newSections.splice(dragIndex, 1);
    newSections.splice(dropIndex, 0, draggedSection);
    
    // Update order values
    const updatedSections = newSections.map((section, index) => ({
      ...section,
      order: index
    }));

    handleCVUpdate({ sections: updatedSections });
  };

  // Handle section addition
  const handleAddSection = (sectionType) => {
    if (!cv) return;

    const newSection = {
      id: `section_${sectionType}_${Date.now()}`,
      type: sectionType,
      title: getSectionDefaultTitle(sectionType),
      order: cv.sections.length,
      visible: true,
      data: getSectionDefaultData(sectionType)
    };

    const updatedSections = [...cv.sections, newSection];
    handleCVUpdate({ sections: updatedSections });
    setActiveSection(newSection.id);
  };

  // Handle section deletion
  const handleDeleteSection = (sectionId) => {
    if (!cv || !window.confirm('Are you sure you want to delete this section?')) return;

    const updatedSections = cv.sections
      .filter(section => section.id !== sectionId)
      .map((section, index) => ({ ...section, order: index }));

    handleCVUpdate({ sections: updatedSections });
    
    if (activeSection === sectionId) {
      setActiveSection(null);
    }
  };

  // Handle section visibility toggle
  const handleToggleSectionVisibility = (sectionId) => {
    if (!cv) return;

    const updatedSections = cv.sections.map(section =>
      section.id === sectionId
        ? { ...section, visible: !section.visible }
        : section
    );

    handleCVUpdate({ sections: updatedSections });
  };

  // Handle section title update
  const handleUpdateSectionTitle = (sectionId, newTitle) => {
    if (!cv) return;

    const updatedSections = cv.sections.map(section =>
      section.id === sectionId
        ? { ...section, title: newTitle }
        : section
    );

    handleCVUpdate({ sections: updatedSections });
  };

  // Handle section data update
  const handleUpdateSectionData = (sectionId, newData) => {
    if (!cv) return;

    const updatedSections = cv.sections.map(section =>
      section.id === sectionId
        ? { ...section, data: newData }
        : section
    );

    handleCVUpdate({ sections: updatedSections });
  };

  // Handle CV title update
  const handleUpdateCVTitle = (newTitle) => {
    handleCVUpdate({ title: newTitle });
  };

  // Handle personal info update
  const handleUpdatePersonalInfo = (personalInfo) => {
    handleCVUpdate({ personalInfo });
  };

  // Handle template change
  const handleTemplateChange = (newCV, warnings) => {
    handleCVUpdate(newCV);
    
    // Show warnings if any
    if (warnings) {
      // You could show a toast notification here
      console.warn('Template switch warnings:', warnings);
    }
  };

  // Handle back to dashboard
  const handleBackToDashboard = () => {
    if (unsavedChanges && !window.confirm('You have unsaved changes. Are you sure you want to leave?')) {
      return;
    }
    navigate(ROUTES.DASHBOARD);
  };

  // Helper functions
  const getSectionDefaultTitle = (type) => {
    const titles = {
      work_experience: 'Work Experience',
      education: 'Education',
      skills: 'Skills',
      projects: 'Projects',
      awards: 'Awards',
      languages: 'Languages',
      certifications: 'Certifications',
      hobbies: 'Hobbies'
    };
    return titles[type] || 'Section';
  };

  const getSectionDefaultData = (type) => {
    switch (type) {
      case 'work_experience':
      case 'education':
      case 'projects':
      case 'awards':
      case 'languages':
      case 'certifications':
      case 'hobbies':
        return [];
      case 'skills':
        return { categories: [] };
      default:
        return {};
    }
  };

  // Loading state
  if (loading && !cv) {
    return (
      <div className="cv-editor-layout">
        <Header />
        <LoadingSpinner fullScreen message="Loading CV editor..." />
      </div>
    );
  }

  // Error state
  if (error && !cv) {
    return (
      <div className="cv-editor-layout">
        <Header />
        <div className="cv-editor-error">
          <div className="error-container">
            <h2>Failed to Load CV</h2>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={handleBackToDashboard}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // CV not found
  if (!cv) {
    return (
      <div className="cv-editor-layout">
        <Header />
        <div className="cv-editor-error">
          <div className="error-container">
            <h2>CV Not Found</h2>
            <p>The CV you're looking for doesn't exist or you don't have permission to access it.</p>
            <button className="btn btn-primary" onClick={handleBackToDashboard}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <DndProvider backend={HTML5Backend}>
        <div className="cv-editor-layout">
          <Header />
          
          {/* Editor Toolbar */}
          <div className="cv-editor-toolbar">
            <div className="toolbar-left">
              <button 
                className="btn btn-secondary btn-back"
                onClick={handleBackToDashboard}
              >
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <path d="M8 0a8 8 0 100 16A8 8 0 008 0zM5.354 7.646L7.646 5.354a.5.5 0 11.708.708L6.707 7.5H10.5a.5.5 0 010 1H6.707l1.647 1.646a.5.5 0 01-.708.708L5.354 8.646a.5.5 0 010-.708z" fill="currentColor"/>
                </svg>
                Back to Dashboard
              </button>
              
              <div className="cv-title-editor">
                <input
                  type="text"
                  value={cv.title}
                  onChange={(e) => handleUpdateCVTitle(e.target.value)}
                  className="cv-title-input"
                  placeholder="CV Title"
                />
              </div>
            </div>

            <div className="toolbar-center">
              <div className="save-status">
                {isSaving ? (
                  <span className="save-indicator saving">
                    <div className="save-spinner" />
                    Saving...
                  </span>
                ) : lastSaved ? (
                  <span className="save-indicator saved">
                    <svg width="16" height="16" viewBox="0 0 16 16">
                      <path d="M13.854 3.646a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3.5-3.5a.5.5 0 11.708-.708L6.5 10.293l6.646-6.647a.5.5 0 01.708 0z" fill="currentColor"/>
                    </svg>
                    Saved {formatTimeAgo(lastSaved)}
                  </span>
                ) : unsavedChanges ? (
                  <span className="save-indicator unsaved">
                    <div className="unsaved-dot" />
                    Unsaved changes
                  </span>
                ) : null}
              </div>
            </div>

            <div className="toolbar-right">
              <div className="preview-controls">
                <ExportButton cv={cv} />
                
                <button
                  className={`preview-toggle ${showStylePanel ? 'active' : ''}`}
                  onClick={() => setShowStylePanel(!showStylePanel)}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16">
                    <path d="M8 0a8 8 0 100 16A8 8 0 008 0zM5.5 4.5a2.5 2.5 0 015 0v.5a.5.5 0 01-1 0v-.5a1.5 1.5 0 00-3 0v.5a.5.5 0 01-1 0v-.5z" fill="currentColor"/>
                  </svg>
                  {showStylePanel ? 'Hide Styles' : 'Customize'}
                </button>

                <button
                  className={`preview-toggle ${showPreview ? 'active' : ''}`}
                  onClick={() => setShowPreview(!showPreview)}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16">
                    <path d="M8 2C4.5 2 1.5 4.5 0 8c1.5 3.5 4.5 6 8 6s6.5-2.5 8-6c-1.5-3.5-4.5-6-8-6zM8 12c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4zM8 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" fill="currentColor"/>
                  </svg>
                  {showPreview ? 'Hide Preview' : 'Show Preview'}
                </button>

                {showPreview && (
                  <div className="preview-mode-selector">
                    <button
                      className={`preview-mode-btn ${previewMode === 'desktop' ? 'active' : ''}`}
                      onClick={() => setPreviewMode('desktop')}
                      title="Desktop view"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16">
                        <path d="M1.5 2A1.5 1.5 0 000 3.5v7A1.5 1.5 0 001.5 12H6v1H4.5a.5.5 0 000 1h7a.5.5 0 000-1H10v-1h4.5a1.5 1.5 0 001.5-1.5v-7A1.5 1.5 0 0014.5 2h-13z" fill="currentColor"/>
                      </svg>
                    </button>
                    <button
                      className={`preview-mode-btn ${previewMode === 'tablet' ? 'active' : ''}`}
                      onClick={() => setPreviewMode('tablet')}
                      title="Tablet view"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16">
                        <path d="M12 1a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V2a1 1 0 011-1h8zM4 0a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V2a2 2 0 00-2-2H4z" fill="currentColor"/>
                      </svg>
                    </button>
                    <button
                      className={`preview-mode-btn ${previewMode === 'mobile' ? 'active' : ''}`}
                      onClick={() => setPreviewMode('mobile')}
                      title="Mobile view"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16">
                        <path d="M11 1a1 1 0 011 1v12a1 1 0 01-1 1H5a1 1 0 01-1-1V2a1 1 0 011-1h6zM5 0a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2V2a2 2 0 00-2-2H5z" fill="currentColor"/>
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Editor Content */}
          <div className={`cv-editor-main ${showPreview ? 'with-preview' : 'full-width'} ${showStylePanel ? 'with-style-panel' : ''}`}>
            {/* Editor Panel */}
            <div className="cv-editor-panel">
              <SectionManager
                cv={cv}
                activeSection={activeSection}
                onSectionSelect={setActiveSection}
                onSectionReorder={handleSectionReorder}
                onAddSection={handleAddSection}
                onDeleteSection={handleDeleteSection}
                onToggleSectionVisibility={handleToggleSectionVisibility}
                onUpdateSectionTitle={handleUpdateSectionTitle}
                onUpdateSectionData={handleUpdateSectionData}
                onUpdatePersonalInfo={handleUpdatePersonalInfo}
              />
            </div>

            {/* Style Panel */}
            {showStylePanel && (
              <div className="cv-style-panel">
                <StylePanel
                  cv={cv}
                  onStyleUpdate={(styling) => handleCVUpdate({ styling })}
                  onTemplateChange={handleTemplateChange}
                  isOpen={showStylePanel}
                  onToggle={() => setShowStylePanel(!showStylePanel)}
                />
              </div>
            )}

            {/* Preview Panel */}
            {showPreview && (
              <div className="cv-preview-panel">
                <CVPreview
                  cv={cv}
                  previewMode={previewMode}
                  activeSection={activeSection}
                  key={cv?.id} // Force re-render when CV changes
                />
              </div>
            )}
          </div>
        </div>
      </DndProvider>
    </ErrorBoundary>
  );
};

// Helper function to format time ago
const formatTimeAgo = (date) => {
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  
  if (minutes < 1) return 'just now';
  if (minutes === 1) return '1 minute ago';
  if (minutes < 60) return `${minutes} minutes ago`;
  
  const hours = Math.floor(minutes / 60);
  if (hours === 1) return '1 hour ago';
  if (hours < 24) return `${hours} hours ago`;
  
  return date.toLocaleDateString();
};

export default CVEditor;