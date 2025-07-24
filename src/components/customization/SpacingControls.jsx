import React from 'react';

const SpacingControls = ({ spacing, onChange }) => {
  const handleMarginChange = (side, value) => {
    onChange({
      ...spacing,
      margins: {
        ...spacing.margins,
        [side]: `${value}rem`
      }
    });
  };

  const handlePaddingChange = (type, value) => {
    onChange({
      ...spacing,
      padding: {
        ...spacing.padding,
        [type]: `${value}rem`
      }
    });
  };

  const handleLineHeightChange = (value) => {
    onChange({
      ...spacing,
      lineHeight: value
    });
  };

  const convertRemToNumber = (remValue) => {
    if (typeof remValue === 'string') {
      return parseFloat(remValue.replace('rem', ''));
    }
    return remValue || 1;
  };

  const marginSides = [
    { key: 'top', label: 'Top Margin' },
    { key: 'bottom', label: 'Bottom Margin' },
    { key: 'left', label: 'Left Margin' },
    { key: 'right', label: 'Right Margin' }
  ];

  const paddingTypes = [
    { key: 'section', label: 'Section Padding', description: 'Space around each CV section' },
    { key: 'item', label: 'Item Padding', description: 'Space around individual items' }
  ];

  const presets = [
    {
      name: 'Compact',
      description: 'Minimal spacing for more content',
      spacing: {
        margins: { top: '0.5rem', bottom: '0.5rem', left: '0.75rem', right: '0.75rem' },
        padding: { section: '1rem', item: '0.75rem' },
        lineHeight: 1.4
      }
    },
    {
      name: 'Standard',
      description: 'Balanced spacing for readability',
      spacing: {
        margins: { top: '1rem', bottom: '1rem', left: '1rem', right: '1rem' },
        padding: { section: '1.5rem', item: '1rem' },
        lineHeight: 1.6
      }
    },
    {
      name: 'Spacious',
      description: 'Generous spacing for clean look',
      spacing: {
        margins: { top: '1.5rem', bottom: '1.5rem', left: '1.25rem', right: '1.25rem' },
        padding: { section: '2rem', item: '1.5rem' },
        lineHeight: 1.8
      }
    }
  ];

  return (
    <div className="spacing-controls">
      <div className="spacing-section">
        <h4 className="spacing-section-title">Spacing Presets</h4>
        <div className="spacing-presets">
          {presets.map((preset, index) => (
            <button
              key={index}
              className="spacing-preset"
              onClick={() => onChange(preset.spacing)}
            >
              <div className="spacing-preset-header">
                <h5 className="spacing-preset-name">{preset.name}</h5>
                <div className="spacing-preset-visual">
                  <div 
                    className="spacing-preset-box"
                    style={{
                      padding: `${convertRemToNumber(preset.spacing.padding.section) * 2}px`,
                      margin: `${convertRemToNumber(preset.spacing.margins.top) * 2}px`
                    }}
                  >
                    <div className="spacing-preset-content" />
                  </div>
                </div>
              </div>
              <p className="spacing-preset-description">{preset.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="spacing-section">
        <h4 className="spacing-section-title">Page Margins</h4>
        <div className="spacing-controls-grid">
          {marginSides.map((side) => (
            <div key={side.key} className="spacing-control">
              <label className="spacing-control-label">{side.label}</label>
              <div className="spacing-input-group">
                <input
                  type="range"
                  min="0"
                  max="3"
                  step="0.25"
                  value={convertRemToNumber(spacing.margins?.[side.key])}
                  onChange={(e) => handleMarginChange(side.key, parseFloat(e.target.value))}
                  className="spacing-slider"
                />
                <div className="spacing-value">
                  <input
                    type="number"
                    min="0"
                    max="3"
                    step="0.25"
                    value={convertRemToNumber(spacing.margins?.[side.key])}
                    onChange={(e) => handleMarginChange(side.key, parseFloat(e.target.value))}
                    className="spacing-number"
                  />
                  <span className="spacing-unit">rem</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="spacing-section">
        <h4 className="spacing-section-title">Content Padding</h4>
        <div className="spacing-controls-grid">
          {paddingTypes.map((type) => (
            <div key={type.key} className="spacing-control">
              <div className="spacing-control-header">
                <label className="spacing-control-label">{type.label}</label>
                <span className="spacing-control-description">{type.description}</span>
              </div>
              <div className="spacing-input-group">
                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.25"
                  value={convertRemToNumber(spacing.padding?.[type.key])}
                  onChange={(e) => handlePaddingChange(type.key, parseFloat(e.target.value))}
                  className="spacing-slider"
                />
                <div className="spacing-value">
                  <input
                    type="number"
                    min="0.5"
                    max="3"
                    step="0.25"
                    value={convertRemToNumber(spacing.padding?.[type.key])}
                    onChange={(e) => handlePaddingChange(type.key, parseFloat(e.target.value))}
                    className="spacing-number"
                  />
                  <span className="spacing-unit">rem</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="spacing-section">
        <h4 className="spacing-section-title">Text Spacing</h4>
        <div className="spacing-control">
          <div className="spacing-control-header">
            <label className="spacing-control-label">Line Height</label>
            <span className="spacing-control-description">Space between lines of text</span>
          </div>
          <div className="spacing-input-group">
            <input
              type="range"
              min="1.2"
              max="2.0"
              step="0.1"
              value={spacing.lineHeight || 1.6}
              onChange={(e) => handleLineHeightChange(parseFloat(e.target.value))}
              className="spacing-slider"
            />
            <div className="spacing-value">
              <input
                type="number"
                min="1.2"
                max="2.0"
                step="0.1"
                value={spacing.lineHeight || 1.6}
                onChange={(e) => handleLineHeightChange(parseFloat(e.target.value))}
                className="spacing-number"
              />
              <span className="spacing-unit">×</span>
            </div>
          </div>
        </div>
      </div>

      <div className="spacing-section">
        <h4 className="spacing-section-title">Preview</h4>
        <div className="spacing-preview">
          <div 
            className="spacing-preview-page"
            style={{
              padding: `${convertRemToNumber(spacing.margins?.top || '1rem') * 8}px ${convertRemToNumber(spacing.margins?.right || '1rem') * 8}px ${convertRemToNumber(spacing.margins?.bottom || '1rem') * 8}px ${convertRemToNumber(spacing.margins?.left || '1rem') * 8}px`
            }}
          >
            <div 
              className="spacing-preview-section"
              style={{
                padding: `${convertRemToNumber(spacing.padding?.section || '1.5rem') * 8}px`,
                marginBottom: `${convertRemToNumber(spacing.padding?.item || '1rem') * 8}px`
              }}
            >
              <h3>Work Experience</h3>
              <div 
                className="spacing-preview-item"
                style={{
                  padding: `${convertRemToNumber(spacing.padding?.item || '1rem') * 8}px`,
                  lineHeight: spacing.lineHeight || 1.6
                }}
              >
                <h4>Senior Developer</h4>
                <p>Tech Company • 2020 - Present</p>
                <p>Led development of key features and mentored junior developers. Implemented scalable solutions that improved system performance.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="spacing-section">
        <h4 className="spacing-section-title">Quick Actions</h4>
        <div className="spacing-quick-actions">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              const currentMargins = spacing.margins || {};
              const newMargins = {};
              marginSides.forEach(side => {
                const current = convertRemToNumber(currentMargins[side.key]);
                newMargins[side.key] = `${Math.max(current - 0.25, 0)}rem`;
              });
              onChange({
                ...spacing,
                margins: newMargins
              });
            }}
          >
            Tighten Margins
          </button>
          
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              const currentMargins = spacing.margins || {};
              const newMargins = {};
              marginSides.forEach(side => {
                const current = convertRemToNumber(currentMargins[side.key]);
                newMargins[side.key] = `${Math.min(current + 0.25, 3)}rem`;
              });
              onChange({
                ...spacing,
                margins: newMargins
              });
            }}
          >
            Expand Margins
          </button>
          
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              onChange({
                ...spacing,
                margins: {
                  top: spacing.margins?.top || '1rem',
                  bottom: spacing.margins?.bottom || '1rem',
                  left: spacing.margins?.top || '1rem',
                  right: spacing.margins?.top || '1rem'
                }
              });
            }}
          >
            Make Margins Equal
          </button>
        </div>
      </div>
    </div>
  );
};

export default SpacingControls;