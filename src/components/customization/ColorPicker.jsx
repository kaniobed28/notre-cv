import React, { useState } from 'react';

const ColorPicker = ({ colors, onChange }) => {
  const [activeColorType, setActiveColorType] = useState('primary');

  const colorPresets = [
    // Blue theme
    { primary: '#2563eb', secondary: '#64748b', accent: '#3b82f6', name: 'Professional Blue' },
    // Green theme
    { primary: '#059669', secondary: '#6b7280', accent: '#10b981', name: 'Fresh Green' },
    // Purple theme
    { primary: '#7c3aed', secondary: '#6b7280', accent: '#8b5cf6', name: 'Creative Purple' },
    // Red theme
    { primary: '#dc2626', secondary: '#6b7280', accent: '#ef4444', name: 'Bold Red' },
    // Orange theme
    { primary: '#ea580c', secondary: '#6b7280', accent: '#f97316', name: 'Energetic Orange' },
    // Teal theme
    { primary: '#0d9488', secondary: '#6b7280', accent: '#14b8a6', name: 'Modern Teal' },
    // Indigo theme
    { primary: '#4f46e5', secondary: '#6b7280', accent: '#6366f1', name: 'Deep Indigo' },
    // Gray theme
    { primary: '#374151', secondary: '#6b7280', accent: '#4b5563', name: 'Classic Gray' }
  ];

  const handleColorChange = (colorType, value) => {
    onChange({
      ...colors,
      [colorType]: value
    });
  };

  const handlePresetSelect = (preset) => {
    onChange({
      primary: preset.primary,
      secondary: preset.secondary,
      accent: preset.accent
    });
  };

  const colorTypes = [
    {
      key: 'primary',
      label: 'Primary Color',
      description: 'Headers and main accents'
    },
    {
      key: 'secondary',
      label: 'Secondary Color',
      description: 'Dates and supporting text'
    },
    {
      key: 'accent',
      label: 'Accent Color',
      description: 'Links and highlights'
    }
  ];

  return (
    <div className="color-picker">
      <div className="color-section">
        <h4 className="color-section-title">Color Presets</h4>
        <div className="color-presets">
          {colorPresets.map((preset, index) => (
            <button
              key={index}
              className="color-preset"
              onClick={() => handlePresetSelect(preset)}
              title={preset.name}
            >
              <div className="color-preset-colors">
                <div 
                  className="color-preset-swatch"
                  style={{ backgroundColor: preset.primary }}
                />
                <div 
                  className="color-preset-swatch"
                  style={{ backgroundColor: preset.secondary }}
                />
                <div 
                  className="color-preset-swatch"
                  style={{ backgroundColor: preset.accent }}
                />
              </div>
              <span className="color-preset-name">{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="color-section">
        <h4 className="color-section-title">Custom Colors</h4>
        <div className="color-controls">
          {colorTypes.map((colorType) => (
            <div key={colorType.key} className="color-control">
              <div className="color-control-header">
                <label className="color-control-label">
                  {colorType.label}
                </label>
                <span className="color-control-description">
                  {colorType.description}
                </span>
              </div>
              
              <div className="color-input-group">
                <div 
                  className="color-swatch"
                  style={{ backgroundColor: colors[colorType.key] }}
                />
                <input
                  type="color"
                  value={colors[colorType.key]}
                  onChange={(e) => handleColorChange(colorType.key, e.target.value)}
                  className="color-input"
                />
                <input
                  type="text"
                  value={colors[colorType.key]}
                  onChange={(e) => handleColorChange(colorType.key, e.target.value)}
                  className="color-hex-input"
                  placeholder="#000000"
                  pattern="^#[0-9A-Fa-f]{6}$"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="color-section">
        <h4 className="color-section-title">Preview</h4>
        <div className="color-preview">
          <div className="color-preview-card">
            <div 
              className="color-preview-header"
              style={{ backgroundColor: colors.primary, color: 'white' }}
            >
              <h3>John Doe</h3>
              <p>Software Engineer</p>
            </div>
            <div className="color-preview-content">
              <div className="color-preview-section">
                <h4 style={{ color: colors.primary }}>Work Experience</h4>
                <div className="color-preview-item">
                  <h5>Senior Developer</h5>
                  <p style={{ color: colors.secondary }}>Tech Company • 2020 - Present</p>
                  <p>Led development of key features...</p>
                </div>
              </div>
              <div className="color-preview-section">
                <h4 style={{ color: colors.primary }}>Skills</h4>
                <div className="color-preview-skills">
                  <span 
                    className="color-preview-skill"
                    style={{ backgroundColor: colors.accent, color: 'white' }}
                  >
                    React
                  </span>
                  <span 
                    className="color-preview-skill"
                    style={{ backgroundColor: colors.accent, color: 'white' }}
                  >
                    JavaScript
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;