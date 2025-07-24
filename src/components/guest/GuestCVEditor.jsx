import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useGuestMode } from '../../hooks/useGuestMode';
import { useAuth } from '../../contexts/AuthContext';
import { ROUTES } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorBoundary from '../common/ErrorBoundary';
import SectionManager from '../editor/SectionManager';
import CVPreview from '../preview/CVPreview';
import GuestHeader from './GuestHeader';
import SavePromptModal from './SavePromptModal';

const GuestCVEditor = () => {
  const { cvId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    currentGuestCV, 
    loadGuestCV, 
    updateGuestCV, 
    autoSaveGuestCV,
    isGuestMode 
  } = useGuestMode();
  
  const [cv, setCV] = useState(null);
  const [activeSection, setActiveSection] = useState(null);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [showPreview, setShowPreview] = useState(true);
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Redirect authenticated users to regular editor
  useEffect(() => {
    if (user) {
      navigate(ROUTES.DASHBOARD);
    }
  }, [user, navigate]);

  // Load guest CV on mount
  useEffect(() => {
    if (cvId && isGuestMode) {
      const guestCV = loadGuestCV(cvId);
      if (guestCV) {
        setCV(guestCV);
      } else {
        // CV not found, redirect to landing
        navigate('/');
      }
    } else if (currentGuestCV) {
      setCV(currentGuestCV);
    }
  }, [cvId, isGuestMode, loadGuestCV, currentGuestCV, navigate]);

  // Auto-save functionality
  useEffect(() => {
    if (cv && hasUnsavedChanges) {
      const timer = setTimeout(() => {
        autoSaveGuestCV(cv);
        setLastSaved(new Date());
        setHasUnsavedChanges(false);
      }, 2000); // 2 second delay for guest mode

      return () => clearTimeout(timer);
    }
  }, [cv, hasUnsavedChanges, autoSaveGuestCV]);

  // Show save prompt periodically
  useEffect(() => {
    if (cv && !user) {
      const timer = setInterval(() => {
        setShowSavePrompt(true);
      }, 5 * 60 * 1000); // Show every 5 minutes

      return () => clearInterval(timer);
    }
  }, [cv, user]);

  // Handle CV updates
  const handleCVUpdate = (updates) => {
    const updatedCV = { ...cv, ...updates };
    setCV(updatedCV);
    setHasUnsavedChanges(true);
  };

  // Handle section reordering
  const handleSectionReorder = (dragIndex, dropIndex) => {
    if (!cv || !cv.sections) return;

    const newSections = [...cv.sections];
    const draggedSection = newSections[dragIndex];
    
    newSections.splice(dragIndex, 1);
    newSections.splice(dropIndex, 0, draggedSection);
    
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

  // Handle back to home
  const handleBackToHome = () => {
    if (hasUnsavedChanges && !window.confirm('You have unsaved changes. Are you sure you want to leave?')) {
      return;
    }
    navigate('/');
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
  if (!cv) {
    return (
      <div className="cv-editor-layout">
        <GuestHeader />
        <LoadingSpinner fullScreen message="Loading CV editor..." />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <DndProvider backend={HTML5Backend}>
        <div className="cv-editor-layout guest-mode">
          <GuestHeader />
          
          {/* Guest Editor Toolbar */}
          <div className="cv-editor-toolbar guest-toolbar">
            <div className="toolbar-left">
              <button 
                className="btn btn-secondary btn-back"
                onClick={handleBackToHome}
              >
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <path d="M8 0a8 8 0 100 16A8 8 0 008 0zM5.354 7.646L7.646 5.354a.5.5 0 11.708.708L6.707 7.5H10.5a.5.5 0 010 1H6.707l1.647 1.646a.5.5 0 01-.708.708L5.354 8.646a.5.5 0 010-.708z" fill="currentColor"/>
                </svg>
                Back to Home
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
                {hasUnsavedChanges ? (
                  <span className="save-indicator unsaved">
                    <div className="unsaved-dot" />
                    Saving locally...
                  </span>
                ) : lastSaved ? (
                  <span className="save-indicator saved">
                    <svg width="16" height="16" viewBox="0 0 16 16">
                      <path d="M13.854 3.646a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3.5-3.5a.5.5 0 11.708-.708L6.5 10.293l6.646-6.647a.5.5 0 01.708 0z" fill="currentColor"/>
                    </svg>
                    Saved locally
                  </span>
                ) : null}
              </div>
            </div>

            <div className="toolbar-right">
              <div className="guest-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => setShowSavePrompt(true)}
                >
                  Save Permanently
                </button>
              </div>

              <div className="preview-controls">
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
          <div className={`cv-editor-main ${showPreview ? 'with-preview' : 'full-width'}`}>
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

            {/* Preview Panel */}
            {showPreview && (
              <div className="cv-preview-panel">
                <CVPreview
                  cv={cv}
                  previewMode={previewMode}
                  activeSection={activeSection}
                />
              </div>
            )}
          </div>

          {/* Save Prompt Modal */}
          {showSavePrompt && (
            <SavePromptModal
              cv={cv}
              onClose={() => setShowSavePrompt(false)}
            />
          )}
        </div>
      </DndProvider>
    </ErrorBoundary>
  );
};

export default GuestCVEditor;