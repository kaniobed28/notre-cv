import React, { memo } from 'react';
import TemplateRenderer from './TemplateRenderer';

const CVPreview = memo(({ cv, previewMode = 'desktop', activeSection }) => {
  if (!cv) {
    return (
      <div className="cv-preview-container">
        <div className="cv-preview-placeholder">
          <p>Loading preview...</p>
        </div>
      </div>
    );
  }

  const getPreviewScale = () => {
    switch (previewMode) {
      case 'tablet':
        return 0.8;
      case 'mobile':
        return 0.6;
      default:
        return 1;
    }
  };

  const getPreviewWidth = () => {
    switch (previewMode) {
      case 'tablet':
        return '768px';
      case 'mobile':
        return '375px';
      default:
        return '210mm'; // A4 width
    }
  };

  return (
    <div className="cv-preview-container">
      <div className="cv-preview-header">
        <h3>Preview</h3>
        <div className="preview-info">
          <span className="preview-mode">{previewMode}</span>
          <span className="preview-scale">{Math.round(getPreviewScale() * 100)}%</span>
        </div>
      </div>
      
      <div className="cv-preview-wrapper">
        <div 
          className={`cv-preview cv-preview-${previewMode}`}
          style={{
            transform: `scale(${getPreviewScale()})`,
            width: getPreviewWidth(),
            transformOrigin: 'top center'
          }}
        >
          <TemplateRenderer 
            cv={cv} 
            activeSection={activeSection}
            previewMode={previewMode}
          />
        </div>
      </div>
    </div>
  );
});

export default CVPreview;