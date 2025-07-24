import React from 'react';

const FontSelector = ({ fonts, onChange }) => {
  const fontOptions = [
    { value: 'Inter', label: 'Inter', category: 'Sans-serif', description: 'Modern and clean' },
    { value: 'Roboto', label: 'Roboto', category: 'Sans-serif', description: 'Google\'s signature font' },
    { value: 'Open Sans', label: 'Open Sans', category: 'Sans-serif', description: 'Friendly and readable' },
    { value: 'Lato', label: 'Lato', category: 'Sans-serif', description: 'Professional and warm' },
    { value: 'Source Sans Pro', label: 'Source Sans Pro', category: 'Sans-serif', description: 'Adobe\'s clean design' },
    { value: 'Poppins', label: 'Poppins', category: 'Sans-serif', description: 'Geometric and modern' },
    { value: 'Montserrat', label: 'Montserrat', category: 'Sans-serif', description: 'Urban and stylish' },
    { value: 'Nunito', label: 'Nunito', category: 'Sans-serif', description: 'Rounded and friendly' },
    { value: 'Merriweather', label: 'Merriweather', category: 'Serif', description: 'Traditional and elegant' },
    { value: 'Playfair Display', label: 'Playfair Display', category: 'Serif', description: 'Distinctive and sophisticated' },
    { value: 'Crimson Text', label: 'Crimson Text', category: 'Serif', description: 'Classic book typography' },
    { value: 'Lora', label: 'Lora', category: 'Serif', description: 'Contemporary serif' }
  ];

  const sizeOptions = [
    { key: 'heading', label: 'Main Heading', default: '1.5rem', min: '1.25rem', max: '2rem' },
    { key: 'subheading', label: 'Section Headings', default: '1.25rem', min: '1rem', max: '1.5rem' },
    { key: 'body', label: 'Body Text', default: '1rem', min: '0.875rem', max: '1.125rem' },
    { key: 'small', label: 'Small Text', default: '0.875rem', min: '0.75rem', max: '1rem' }
  ];

  const handleFontChange = (fontType, value) => {
    onChange({
      ...fonts,
      [fontType]: value
    });
  };

  const handleSizeChange = (sizeType, value) => {
    onChange({
      ...fonts,
      sizes: {
        ...fonts.sizes,
        [sizeType]: value
      }
    });
  };

  const convertRemToPx = (remValue) => {
    const numValue = parseFloat(remValue);
    return Math.round(numValue * 16);
  };

  const convertPxToRem = (pxValue) => {
    return `${(pxValue / 16).toFixed(3)}rem`;
  };

  return (
    <div className="font-selector">
      <div className="font-section">
        <h4 className="font-section-title">Font Families</h4>
        
        <div className="font-control">
          <label className="font-control-label">Heading Font</label>
          <select
            value={fonts.heading}
            onChange={(e) => handleFontChange('heading', e.target.value)}
            className="font-select"
          >
            {fontOptions.map((font) => (
              <option key={font.value} value={font.value}>
                {font.label} ({font.category})
              </option>
            ))}
          </select>
          <p className="font-control-description">
            {fontOptions.find(f => f.value === fonts.heading)?.description}
          </p>
        </div>

        <div className="font-control">
          <label className="font-control-label">Body Font</label>
          <select
            value={fonts.body}
            onChange={(e) => handleFontChange('body', e.target.value)}
            className="font-select"
          >
            {fontOptions.map((font) => (
              <option key={font.value} value={font.value}>
                {font.label} ({font.category})
              </option>
            ))}
          </select>
          <p className="font-control-description">
            {fontOptions.find(f => f.value === fonts.body)?.description}
          </p>
        </div>
      </div>

      <div className="font-section">
        <h4 className="font-section-title">Font Sizes</h4>
        
        {sizeOptions.map((sizeOption) => (
          <div key={sizeOption.key} className="font-size-control">
            <div className="font-size-header">
              <label className="font-control-label">{sizeOption.label}</label>
              <span className="font-size-value">
                {fonts.sizes?.[sizeOption.key] || sizeOption.default} 
                ({convertRemToPx(fonts.sizes?.[sizeOption.key] || sizeOption.default)}px)
              </span>
            </div>
            
            <div className="font-size-input-group">
              <input
                type="range"
                min={convertRemToPx(sizeOption.min)}
                max={convertRemToPx(sizeOption.max)}
                step="1"
                value={convertRemToPx(fonts.sizes?.[sizeOption.key] || sizeOption.default)}
                onChange={(e) => handleSizeChange(sizeOption.key, convertPxToRem(parseInt(e.target.value)))}
                className="font-size-slider"
              />
              <input
                type="number"
                min={convertRemToPx(sizeOption.min)}
                max={convertRemToPx(sizeOption.max)}
                value={convertRemToPx(fonts.sizes?.[sizeOption.key] || sizeOption.default)}
                onChange={(e) => handleSizeChange(sizeOption.key, convertPxToRem(parseInt(e.target.value)))}
                className="font-size-number"
              />
              <span className="font-size-unit">px</span>
            </div>
          </div>
        ))}
      </div>

      <div className="font-section">
        <h4 className="font-section-title">Preview</h4>
        <div className="font-preview">
          <div className="font-preview-content">
            <h1 
              style={{ 
                fontFamily: fonts.heading, 
                fontSize: fonts.sizes?.heading || '1.5rem',
                margin: '0 0 0.5rem 0'
              }}
            >
              John Doe
            </h1>
            <h2 
              style={{ 
                fontFamily: fonts.heading, 
                fontSize: fonts.sizes?.subheading || '1.25rem',
                margin: '1rem 0 0.5rem 0'
              }}
            >
              Work Experience
            </h2>
            <h3 
              style={{ 
                fontFamily: fonts.body, 
                fontSize: fonts.sizes?.body || '1rem',
                margin: '0.5rem 0 0.25rem 0',
                fontWeight: '600'
              }}
            >
              Senior Software Engineer
            </h3>
            <p 
              style={{ 
                fontFamily: fonts.body, 
                fontSize: fonts.sizes?.small || '0.875rem',
                margin: '0 0 0.5rem 0',
                color: '#6b7280'
              }}
            >
              Tech Company • 2020 - Present
            </p>
            <p 
              style={{ 
                fontFamily: fonts.body, 
                fontSize: fonts.sizes?.body || '1rem',
                margin: '0',
                lineHeight: '1.6'
              }}
            >
              Led development of key features and mentored junior developers. 
              Implemented scalable solutions that improved system performance by 40%.
            </p>
          </div>
        </div>
      </div>

      <div className="font-section">
        <h4 className="font-section-title">Quick Actions</h4>
        <div className="font-quick-actions">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              onChange({
                ...fonts,
                heading: fonts.body,
                body: fonts.body
              });
            }}
          >
            Use Same Font for All
          </button>
          
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              const newSizes = {};
              sizeOptions.forEach(option => {
                const currentPx = convertRemToPx(fonts.sizes?.[option.key] || option.default);
                newSizes[option.key] = convertPxToRem(currentPx + 2);
              });
              onChange({
                ...fonts,
                sizes: newSizes
              });
            }}
          >
            Increase All Sizes
          </button>
          
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              const newSizes = {};
              sizeOptions.forEach(option => {
                const currentPx = convertRemToPx(fonts.sizes?.[option.key] || option.default);
                newSizes[option.key] = convertPxToRem(Math.max(currentPx - 2, convertRemToPx(option.min)));
              });
              onChange({
                ...fonts,
                sizes: newSizes
              });
            }}
          >
            Decrease All Sizes
          </button>
        </div>
      </div>
    </div>
  );
};

export default FontSelector;