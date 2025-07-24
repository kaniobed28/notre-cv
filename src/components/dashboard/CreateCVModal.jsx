import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { DEFAULT_CV_STRUCTURE } from '../../utils/constants';

const createCVSchema = yup.object({
  title: yup
    .string()
    .required('CV title is required')
    .min(1, 'Title must be at least 1 character')
    .max(100, 'Title must be less than 100 characters'),
  templateId: yup
    .string()
    .required('Please select a template')
});

const CreateCVModal = ({ onClose, onCreate }) => {
  const [selectedTemplate, setSelectedTemplate] = useState('modern-template');
  const [isCreating, setIsCreating] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm({
    resolver: yupResolver(createCVSchema),
    defaultValues: {
      title: 'My CV',
      templateId: 'modern-template'
    }
  });

  const watchedTitle = watch('title');

  const templates = [
    {
      id: 'modern-template',
      name: 'Modern',
      description: 'Clean and contemporary design with accent colors',
      preview: {
        primaryColor: '#2563eb',
        layout: 'single-column'
      }
    },
    {
      id: 'classic-template',
      name: 'Classic',
      description: 'Traditional professional layout',
      preview: {
        primaryColor: '#1f2937',
        layout: 'two-column'
      }
    },
    {
      id: 'creative-template',
      name: 'Creative',
      description: 'Bold design for creative professionals',
      preview: {
        primaryColor: '#7c3aed',
        layout: 'asymmetric'
      }
    },
    {
      id: 'minimal-template',
      name: 'Minimal',
      description: 'Simple and elegant with lots of white space',
      preview: {
        primaryColor: '#374151',
        layout: 'minimal'
      }
    }
  ];

  const handleTemplateSelect = (templateId) => {
    setSelectedTemplate(templateId);
    setValue('templateId', templateId);
  };

  const onSubmit = async (data) => {
    try {
      setIsCreating(true);
      
      const cvData = {
        ...DEFAULT_CV_STRUCTURE,
        title: data.title,
        templateId: data.templateId
      };

      await onCreate(cvData);
    } catch (error) {
      console.error('Error creating CV:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-container create-cv-modal">
        <div className="modal-header">
          <h2>Create New CV</h2>
          <button 
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <svg width="24" height="24" viewBox="0 0 24 24">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="modal-body">
          {/* CV Title */}
          <div className="form-group">
            <label htmlFor="cvTitle" className="form-label">
              CV Title
            </label>
            <input
              id="cvTitle"
              type="text"
              className={`form-input ${errors.title ? 'error' : ''}`}
              placeholder="Enter CV title"
              {...register('title')}
            />
            {errors.title && (
              <span className="field-error">{errors.title.message}</span>
            )}
          </div>

          {/* Template Selection */}
          <div className="form-group">
            <label className="form-label">
              Choose Template
            </label>
            <div className="template-grid">
              {templates.map((template) => (
                <div
                  key={template.id}
                  className={`template-card ${selectedTemplate === template.id ? 'selected' : ''}`}
                  onClick={() => handleTemplateSelect(template.id)}
                >
                  <div className="template-preview">
                    <div 
                      className="template-header"
                      style={{ backgroundColor: template.preview.primaryColor }}
                    />
                    <div className={`template-body ${template.preview.layout}`}>
                      <div className="template-lines">
                        <div className="template-line" />
                        <div className="template-line short" />
                        <div className="template-line" />
                        <div className="template-line medium" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="template-info">
                    <h4 className="template-name">{template.name}</h4>
                    <p className="template-description">{template.description}</p>
                  </div>

                  {selectedTemplate === template.id && (
                    <div className="template-selected-indicator">
                      <svg width="16" height="16" viewBox="0 0 16 16">
                        <path d="M13.854 3.646a.5.5 0 010 .708l-7 7a.5.5 0 01-.708 0l-3.5-3.5a.5.5 0 11.708-.708L6.5 10.293l6.646-6.647a.5.5 0 01.708 0z" fill="currentColor"/>
                      </svg>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {errors.templateId && (
              <span className="field-error">{errors.templateId.message}</span>
            )}
          </div>

          {/* Preview */}
          <div className="cv-preview-section">
            <h4>Preview: {watchedTitle}</h4>
            <div className="cv-preview-mini">
              <div 
                className="preview-header"
                style={{ 
                  backgroundColor: templates.find(t => t.id === selectedTemplate)?.preview.primaryColor 
                }}
              />
              <div className="preview-content">
                <div className="preview-title">{watchedTitle}</div>
                <div className="preview-lines">
                  <div className="preview-line" />
                  <div className="preview-line short" />
                  <div className="preview-line" />
                </div>
              </div>
            </div>
          </div>
        </form>

        <div className="modal-footer">
          <button 
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isCreating}
          >
            Cancel
          </button>
          <button 
            type="submit"
            className="btn btn-primary"
            onClick={handleSubmit(onSubmit)}
            disabled={isCreating}
          >
            {isCreating ? 'Creating...' : 'Create CV'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateCVModal;