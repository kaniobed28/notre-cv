import React, { useState } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import PersonalInfoSection from './PersonalInfoSection';
import WorkExperienceSection from './WorkExperienceSection';
import EducationSection from './EducationSection';
import SkillsSection from './SkillsSection';
import { SectionType } from '../../types';

const SectionManager = ({
  cv,
  activeSection,
  onSectionSelect,
  onSectionReorder,
  onAddSection,
  onDeleteSection,
  onToggleSectionVisibility,
  onUpdateSectionTitle,
  onUpdateSectionData,
  onUpdatePersonalInfo
}) => {
  const [showAddMenu, setShowAddMenu] = useState(false);

  const availableSections = [
    { type: SectionType.WORK_EXPERIENCE, label: 'Work Experience', icon: '💼' },
    { type: SectionType.EDUCATION, label: 'Education', icon: '🎓' },
    { type: SectionType.SKILLS, label: 'Skills', icon: '⚡' },
    { type: SectionType.PROJECTS, label: 'Projects', icon: '🚀' },
    { type: SectionType.AWARDS, label: 'Awards', icon: '🏆' },
    { type: SectionType.LANGUAGES, label: 'Languages', icon: '🌍' },
    { type: SectionType.CERTIFICATIONS, label: 'Certifications', icon: '📜' },
    { type: SectionType.HOBBIES, label: 'Hobbies', icon: '🎨' }
  ];

  const handleAddSection = (sectionType) => {
    onAddSection(sectionType);
    setShowAddMenu(false);
  };

  const renderSectionEditor = (section) => {
    const commonProps = {
      section,
      onUpdate: (data) => onUpdateSectionData(section.id, data),
      isActive: activeSection === section.id
    };

    switch (section.type) {
      case SectionType.WORK_EXPERIENCE:
        return <WorkExperienceSection {...commonProps} />;
      case SectionType.EDUCATION:
        return <EducationSection {...commonProps} />;
      case SectionType.SKILLS:
        return <SkillsSection {...commonProps} />;
      default:
        return (
          <div className="section-placeholder">
            <p>Section editor for {section.type} will be implemented soon.</p>
          </div>
        );
    }
  };

  if (!cv) return null;

  return (
    <div className="section-manager">
      {/* Personal Information Section */}
      <div className="section-group">
        <div className="section-header">
          <h3>Personal Information</h3>
        </div>
        <PersonalInfoSection
          personalInfo={cv.personalInfo}
          onUpdate={onUpdatePersonalInfo}
          isActive={activeSection === 'personal-info'}
          onSelect={() => onSectionSelect('personal-info')}
        />
      </div>

      {/* CV Sections */}
      <div className="section-group">
        <div className="section-header">
          <h3>CV Sections</h3>
          <button
            className="btn btn-secondary btn-add-section"
            onClick={() => setShowAddMenu(!showAddMenu)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path d="M8 4v8M4 8h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            Add Section
          </button>
        </div>

        {/* Add Section Menu */}
        {showAddMenu && (
          <div className="add-section-menu">
            <div className="menu-overlay" onClick={() => setShowAddMenu(false)} />
            <div className="add-section-dropdown">
              {availableSections.map((sectionType) => (
                <button
                  key={sectionType.type}
                  className="add-section-item"
                  onClick={() => handleAddSection(sectionType.type)}
                >
                  <span className="section-icon">{sectionType.icon}</span>
                  <span className="section-label">{sectionType.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Section List */}
        <div className="sections-list">
          {cv.sections
            .sort((a, b) => a.order - b.order)
            .map((section, index) => (
              <SectionItem
                key={section.id}
                section={section}
                index={index}
                isActive={activeSection === section.id}
                onSelect={() => onSectionSelect(section.id)}
                onReorder={onSectionReorder}
                onDelete={() => onDeleteSection(section.id)}
                onToggleVisibility={() => onToggleSectionVisibility(section.id)}
                onUpdateTitle={(title) => onUpdateSectionTitle(section.id, title)}
              >
                {renderSectionEditor(section)}
              </SectionItem>
            ))}
        </div>
      </div>
    </div>
  );
};

// Draggable Section Item Component
const SectionItem = ({
  section,
  index,
  isActive,
  onSelect,
  onReorder,
  onDelete,
  onToggleVisibility,
  onUpdateTitle,
  children
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempTitle, setTempTitle] = useState(section.title);

  const [{ isDragging }, drag] = useDrag({
    type: 'section',
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  });

  const [, drop] = useDrop({
    accept: 'section',
    hover: (draggedItem) => {
      if (draggedItem.index !== index) {
        onReorder(draggedItem.index, index);
        draggedItem.index = index;
      }
    }
  });

  const handleTitleSubmit = () => {
    onUpdateTitle(tempTitle);
    setIsEditing(false);
  };

  const handleTitleCancel = () => {
    setTempTitle(section.title);
    setIsEditing(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleTitleSubmit();
    } else if (e.key === 'Escape') {
      handleTitleCancel();
    }
  };

  return (
    <div
      ref={(node) => drag(drop(node))}
      className={`section-item ${isActive ? 'active' : ''} ${isDragging ? 'dragging' : ''} ${!section.visible ? 'hidden' : ''}`}
    >
      <div className="section-item-header" onClick={onSelect}>
        <div className="section-drag-handle">
          <svg width="12" height="12" viewBox="0 0 12 12">
            <circle cx="2" cy="2" r="1" fill="currentColor"/>
            <circle cx="6" cy="2" r="1" fill="currentColor"/>
            <circle cx="10" cy="2" r="1" fill="currentColor"/>
            <circle cx="2" cy="6" r="1" fill="currentColor"/>
            <circle cx="6" cy="6" r="1" fill="currentColor"/>
            <circle cx="10" cy="6" r="1" fill="currentColor"/>
            <circle cx="2" cy="10" r="1" fill="currentColor"/>
            <circle cx="6" cy="10" r="1" fill="currentColor"/>
            <circle cx="10" cy="10" r="1" fill="currentColor"/>
          </svg>
        </div>

        <div className="section-title-container">
          {isEditing ? (
            <input
              type="text"
              value={tempTitle}
              onChange={(e) => setTempTitle(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={handleKeyPress}
              className="section-title-input"
              autoFocus
            />
          ) : (
            <h4 className="section-title" onDoubleClick={() => setIsEditing(true)}>
              {section.title}
            </h4>
          )}
        </div>

        <div className="section-actions">
          <button
            className={`section-visibility-btn ${section.visible ? 'visible' : 'hidden'}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleVisibility();
            }}
            title={section.visible ? 'Hide section' : 'Show section'}
          >
            {section.visible ? (
              <svg width="16" height="16" viewBox="0 0 16 16">
                <path d="M8 2C4.5 2 1.5 4.5 0 8c1.5 3.5 4.5 6 8 6s6.5-2.5 8-6c-1.5-3.5-4.5-6-8-6zM8 12c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4zM8 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" fill="currentColor"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 16 16">
                <path d="M2.5 2.5l11 11M8 2C4.5 2 1.5 4.5 0 8c.5 1.2 1.3 2.3 2.3 3.2M8 14c3.5 0 6.5-2.5 8-6-.5-1.2-1.3-2.3-2.3-3.2M6.5 6.5C6.8 6.2 7.4 6 8 6c2.2 0 4 1.8 4 4 0 .6-.2 1.2-.5 1.5" stroke="currentColor" strokeWidth="1.5" fill="none"/>
              </svg>
            )}
          </button>

          <button
            className="section-delete-btn"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            title="Delete section"
          >
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path d="M6 2a1 1 0 00-1 1v1H3a1 1 0 000 2h1v7a2 2 0 002 2h4a2 2 0 002-2V6h1a1 1 0 100-2h-2V3a1 1 0 00-1-1H6z" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>

      {isActive && (
        <div className="section-content">
          {children}
        </div>
      )}
    </div>
  );
};

export default SectionManager;