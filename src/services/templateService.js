import { createStyling } from '../types';

class TemplateService {
  constructor() {
    this.templates = this.getAvailableTemplates();
  }

  // Get all available templates
  getAvailableTemplates() {
    return [
      {
        id: 'modern-template',
        name: 'Modern',
        description: 'Clean and contemporary design with accent colors',
        category: 'modern',
        previewImage: '/templates/modern-preview.png',
        styling: createStyling({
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
        }),
        supportedSections: [
          'personal_info',
          'work_experience',
          'education',
          'skills',
          'projects',
          'awards',
          'languages',
          'certifications'
        ]
      },
      {
        id: 'classic-template',
        name: 'Classic',
        description: 'Traditional professional layout',
        category: 'classic',
        previewImage: '/templates/classic-preview.png',
        styling: createStyling({
          colors: {
            primary: '#1f2937',
            secondary: '#6b7280',
            accent: '#374151'
          },
          fonts: {
            heading: 'Merriweather',
            body: 'Open Sans',
            sizes: {
              heading: '1.5rem',
              subheading: '1.25rem',
              body: '1rem',
              small: '0.875rem'
            }
          },
          spacing: {
            margins: {
              top: '1.25rem',
              bottom: '1.25rem',
              left: '1.25rem',
              right: '1.25rem'
            },
            padding: {
              section: '1.75rem',
              item: '1.25rem'
            },
            lineHeight: 1.7
          }
        }),
        supportedSections: [
          'personal_info',
          'work_experience',
          'education',
          'skills',
          'projects',
          'awards'
        ]
      },
      {
        id: 'creative-template',
        name: 'Creative',
        description: 'Bold design for creative professionals',
        category: 'creative',
        previewImage: '/templates/creative-preview.png',
        styling: createStyling({
          colors: {
            primary: '#7c3aed',
            secondary: '#6b7280',
            accent: '#8b5cf6'
          },
          fonts: {
            heading: 'Poppins',
            body: 'Lato',
            sizes: {
              heading: '1.625rem',
              subheading: '1.375rem',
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
            lineHeight: 1.5
          }
        }),
        supportedSections: [
          'personal_info',
          'work_experience',
          'education',
          'skills',
          'projects',
          'awards',
          'languages'
        ]
      },
      {
        id: 'minimal-template',
        name: 'Minimal',
        description: 'Simple and elegant with lots of white space',
        category: 'minimal',
        previewImage: '/templates/minimal-preview.png',
        styling: createStyling({
          colors: {
            primary: '#374151',
            secondary: '#9ca3af',
            accent: '#6b7280'
          },
          fonts: {
            heading: 'Inter',
            body: 'Inter',
            sizes: {
              heading: '1.375rem',
              subheading: '1.125rem',
              body: '0.9375rem',
              small: '0.8125rem'
            }
          },
          spacing: {
            margins: {
              top: '1.5rem',
              bottom: '1.5rem',
              left: '1.5rem',
              right: '1.5rem'
            },
            padding: {
              section: '2rem',
              item: '1.5rem'
            },
            lineHeight: 1.8
          }
        }),
        supportedSections: [
          'personal_info',
          'work_experience',
          'education',
          'skills'
        ]
      }
    ];
  }

  // Get template by ID
  getTemplate(templateId) {
    return this.templates.find(template => template.id === templateId);
  }

  // Get templates by category
  getTemplatesByCategory(category) {
    return this.templates.filter(template => template.category === category);
  }

  // Switch template while preserving content
  switchTemplate(currentCV, newTemplateId) {
    const newTemplate = this.getTemplate(newTemplateId);
    
    if (!newTemplate) {
      throw new Error(`Template with ID ${newTemplateId} not found`);
    }

    // Preserve all content but update template ID and styling
    const updatedCV = {
      ...currentCV,
      templateId: newTemplateId,
      styling: {
        ...newTemplate.styling,
        // Preserve any custom styling the user might have applied
        ...(currentCV.styling || {})
      }
    };

    // Filter sections to only include those supported by the new template
    const supportedSections = updatedCV.sections.filter(section => 
      newTemplate.supportedSections.includes(section.type)
    );

    // Add warning about unsupported sections
    const unsupportedSections = updatedCV.sections.filter(section => 
      !newTemplate.supportedSections.includes(section.type)
    );

    updatedCV.sections = supportedSections;

    return {
      cv: updatedCV,
      warnings: unsupportedSections.length > 0 ? {
        unsupportedSections: unsupportedSections.map(s => s.title),
        message: `The following sections are not supported by the ${newTemplate.name} template and will be hidden: ${unsupportedSections.map(s => s.title).join(', ')}`
      } : null
    };
  }

  // Validate template compatibility
  validateTemplateCompatibility(cv, templateId) {
    const template = this.getTemplate(templateId);
    
    if (!template) {
      return {
        isCompatible: false,
        errors: [`Template with ID ${templateId} not found`]
      };
    }

    const unsupportedSections = cv.sections.filter(section => 
      !template.supportedSections.includes(section.type)
    );

    return {
      isCompatible: unsupportedSections.length === 0,
      warnings: unsupportedSections.length > 0 ? [
        `${unsupportedSections.length} section(s) will be hidden: ${unsupportedSections.map(s => s.title).join(', ')}`
      ] : [],
      unsupportedSections
    };
  }

  // Get template recommendations based on CV content
  getTemplateRecommendations(cv) {
    const sectionTypes = cv.sections.map(s => s.type);
    
    // Score templates based on how many sections they support
    const scoredTemplates = this.templates.map(template => {
      const supportedCount = sectionTypes.filter(type => 
        template.supportedSections.includes(type)
      ).length;
      
      const supportPercentage = supportedCount / sectionTypes.length;
      
      return {
        ...template,
        score: supportPercentage,
        supportedSectionCount: supportedCount,
        totalSections: sectionTypes.length
      };
    });

    // Sort by score (highest first)
    return scoredTemplates.sort((a, b) => b.score - a.score);
  }

  // Apply template styling to CV
  applyTemplateStyling(cv, templateId, preserveCustomizations = true) {
    const template = this.getTemplate(templateId);
    
    if (!template) {
      throw new Error(`Template with ID ${templateId} not found`);
    }

    let newStyling = { ...template.styling };

    // If preserving customizations, merge with existing styling
    if (preserveCustomizations && cv.styling) {
      newStyling = {
        colors: { ...template.styling.colors, ...cv.styling.colors },
        fonts: { 
          ...template.styling.fonts, 
          ...cv.styling.fonts,
          sizes: { ...template.styling.fonts.sizes, ...cv.styling.fonts?.sizes }
        },
        spacing: {
          margins: { ...template.styling.spacing.margins, ...cv.styling.spacing?.margins },
          padding: { ...template.styling.spacing.padding, ...cv.styling.spacing?.padding },
          lineHeight: cv.styling.spacing?.lineHeight || template.styling.spacing.lineHeight
        }
      };
    }

    return {
      ...cv,
      templateId,
      styling: newStyling
    };
  }

  // Reset styling to template defaults
  resetToTemplateDefaults(cv) {
    const template = this.getTemplate(cv.templateId);
    
    if (!template) {
      throw new Error(`Template with ID ${cv.templateId} not found`);
    }

    return {
      ...cv,
      styling: { ...template.styling }
    };
  }
}

// Create singleton instance
export const templateService = new TemplateService();
export default templateService;