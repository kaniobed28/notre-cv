import React, { useState } from 'react';
import ColorPicker from './ColorPicker';
import FontSelector from './FontSelector';
import SpacingControls from './SpacingControls';
import TemplateSelector from './TemplateSelector';

const StylePanel = ({ cv, onStyleUpdate, onTemplateChange, isOpen, onToggle }) => {
  const [activeTab, setActiveTab] = useState('template');

  if (!cv) return null;

  const currentStyling = cv.styling || {
    colors: {
      primary: '#2563eb',
      secondary: '#64748b',
      accent: '#3b82f6'
    },
    fonts: {
      heading: 'Inter',
      body: 'Inter',
      sizes: {
        heading: '1.5rem',
        subheading: '1.25rem',
        body: '1rem',
        small: '0.875rem'
      }
    },
    spacing: {
      margins: {
        top: '1rem',
        bottom: '1rem',
        left: '1rem',
        right: '1rem'
      },
      padding: {
        section: '1.5rem',
        item: '1rem'
      },
      lineHeight: 1.6
    }
  };

  const handleStyleChange = (category, updates) => {
    const newStyling = {
      ...currentStyling,
      [category]: {
        ...currentStyling[category],
        ...updates
      }
    };
    
    onStyleUpdate(newStyling);
  };

  const tabs = [
    {
      id: 'template',
      label: 'Template',
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16">
          <path d="M2 2h12v2H2V2zM2 5h4v9H2V5zM7 5h7v4H7V5zM7 10h7v4H7v-4z" fill="currentColor"/>
        </svg>
      )
    },
    {
      id: 'colors',
      label: 'Colors',
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16">
          <path d="M8 0a8 8 0 100 16A8 8 0 008 0zM8 2a6 6 0 110 12A6 6 0 018 2z" fill="currentColor"/>
          <path d="M8 2a6 6 0 016 6H8V2z" fill="currentColor" opacity="0.5"/>
        </svg>
      )
    },
    {
      id: 'fonts',
      label: 'Typography',
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16">
          <path d="M2 2h12v2H2V2zM2 6h8v2H2V6zM2 10h10v2H2v-2zM2 14h6v2H2v-2z" fill="currentColor"/>
        </svg>
      )
    },
    {
      id: 'spacing',
      label: 'Layout',
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16">
          <path d="M2 2h12v12H2V2zm1 1v10h10V3H3z" fill="none" stroke="currentColor" strokeWidth="1"/>
          <path d="M5 5h6v6H5V5z" fill="currentColor" opacity="0.3"/>
        </svg>
      )
    }
  ];

  if (!isOpen) {
    return (
      <div className="style-panel-collapsed">
        <button
          className="style-panel-toggle"
          onClick={onToggle}
          title="Open styling panel"
        >
          <svg width="20" height="20" viewBox="0 0 20 20">
            <path d="M10 2a8 8 0 100 16 8 8 0 000-16zM10 4a6 6 0 110 12 6 6 0 010-12z" fill="currentColor"/>
            <path d="M10 4a6 6 0 016 6h-6V4z" fill="currentColor" opacity="0.5"/>
          </svg>
          <span>Customize</span>
        </button>
      </div>
    );
  }

  return (
    <div className="style-panel">
      <div className="style-panel-header">
        <h3 className="style-panel-title">Customize CV</h3>
        <button
          className="style-panel-close"
          onClick={onToggle}
          aria-label="Close styling panel"
        >
          <svg width="20" height="20" viewBox="0 0 20 20">
            <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      <div className="style-panel-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`style-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="style-tab-icon">{tab.icon}</span>
            <span className="style-tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="style-panel-content">
        {activeTab === 'template' && (
          <TemplateSelector
            cv={cv}
            onTemplateChange={onTemplateChange}
          />
        )}

        {activeTab === 'colors' && (
          <ColorPicker
            colors={currentStyling.colors}
            onChange={(colors) => handleStyleChange('colors', colors)}
          />
        )}

        {activeTab === 'fonts' && (
          <FontSelector
            fonts={currentStyling.fonts}
            onChange={(fonts) => handleStyleChange('fonts', fonts)}
          />
        )}

        {activeTab === 'spacing' && (
          <SpacingControls
            spacing={currentStyling.spacing}
            onChange={(spacing) => handleStyleChange('spacing', spacing)}
          />
        )}
      </div>

      <div className="style-panel-footer">
        <button
          className="btn btn-outline btn-sm"
          onClick={() => {
            // Reset to default styling
            const defaultStyling = {
              colors: {
                primary: '#2563eb',
                secondary: '#64748b',
                accent: '#3b82f6'
              },
              fonts: {
                heading: 'Inter',
                body: 'Inter',
                sizes: {
                  heading: '1.5rem',
                  subheading: '1.25rem',
                  body: '1rem',
                  small: '0.875rem'
                }
              },
              spacing: {
                margins: {
                  top: '1rem',
                  bottom: '1rem',
                  left: '1rem',
                  right: '1rem'
                },
                padding: {
                  section: '1.5rem',
                  item: '1rem'
                },
                lineHeight: 1.6
              }
            };
            onStyleUpdate(defaultStyling);
          }}
        >
          Reset to Default
        </button>
      </div>
    </div>
  );
};

export default StylePanel;