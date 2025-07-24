// User types
export const UserPreferences = {
  defaultTemplate: 'modern-template',
  autoSave: true,
  exportFormat: 'pdf'
};

// Section types enum
export const SectionType = {
  PERSONAL_INFO: 'personal_info',
  WORK_EXPERIENCE: 'work_experience',
  EDUCATION: 'education',
  SKILLS: 'skills',
  PROJECTS: 'projects',
  AWARDS: 'awards',
  LANGUAGES: 'languages',
  CERTIFICATIONS: 'certifications',
  PUBLICATIONS: 'publications',
  HOBBIES: 'hobbies',
  CUSTOM: 'custom'
};

// Proficiency levels
export const ProficiencyLevel = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
  EXPERT: 'expert'
};

// Template categories
export const TemplateCategory = {
  MODERN: 'modern',
  CLASSIC: 'classic',
  CREATIVE: 'creative',
  MINIMAL: 'minimal',
  PROFESSIONAL: 'professional'
};

// Export formats
export const ExportFormat = {
  PDF: 'pdf',
  DOCX: 'docx'
};

// Data model factories
export const createUser = (userData = {}) => ({
  uid: userData.uid || '',
  email: userData.email || '',
  displayName: userData.displayName || '',
  photoURL: userData.photoURL || '',
  emailVerified: userData.emailVerified || false,
  createdAt: userData.createdAt || new Date(),
  updatedAt: userData.updatedAt || new Date(),
  preferences: {
    ...UserPreferences,
    ...userData.preferences
  }
});

export const createPersonalInfo = (data = {}) => ({
  fullName: data.fullName || '',
  email: data.email || '',
  phone: data.phone || '',
  linkedin: data.linkedin || '',
  portfolio: data.portfolio || '',
  address: data.address || '',
  photoURL: data.photoURL || '',
  professionalTitle: data.professionalTitle || ''
});

export const createWorkExperience = (data = {}) => ({
  id: data.id || `work_${Date.now()}`,
  jobTitle: data.jobTitle || '',
  company: data.company || '',
  location: data.location || '',
  startDate: data.startDate || null,
  endDate: data.endDate || null,
  isCurrent: data.isCurrent || false,
  responsibilities: data.responsibilities || [],
  achievements: data.achievements || [],
  order: data.order || 0
});

export const createEducation = (data = {}) => ({
  id: data.id || `edu_${Date.now()}`,
  institution: data.institution || '',
  degree: data.degree || '',
  fieldOfStudy: data.fieldOfStudy || '',
  graduationDate: data.graduationDate || null,
  location: data.location || '',
  gpa: data.gpa || '',
  honors: data.honors || [],
  coursework: data.coursework || [],
  order: data.order || 0
});

export const createSkill = (data = {}) => ({
  id: data.id || `skill_${Date.now()}`,
  name: data.name || '',
  proficiency: data.proficiency || ProficiencyLevel.INTERMEDIATE,
  order: data.order || 0
});

export const createSkillCategory = (data = {}) => ({
  id: data.id || `category_${Date.now()}`,
  name: data.name || '',
  skills: data.skills || [],
  order: data.order || 0
});

export const createProject = (data = {}) => ({
  id: data.id || `project_${Date.now()}`,
  title: data.title || '',
  description: data.description || '',
  technologies: data.technologies || [],
  url: data.url || '',
  githubUrl: data.githubUrl || '',
  startDate: data.startDate || null,
  endDate: data.endDate || null,
  isCurrent: data.isCurrent || false,
  order: data.order || 0
});

export const createAward = (data = {}) => ({
  id: data.id || `award_${Date.now()}`,
  title: data.title || '',
  issuer: data.issuer || '',
  date: data.date || null,
  description: data.description || '',
  url: data.url || '',
  order: data.order || 0
});

export const createLanguage = (data = {}) => ({
  id: data.id || `lang_${Date.now()}`,
  name: data.name || '',
  proficiency: data.proficiency || ProficiencyLevel.INTERMEDIATE,
  order: data.order || 0
});

export const createCertification = (data = {}) => ({
  id: data.id || `cert_${Date.now()}`,
  name: data.name || '',
  issuer: data.issuer || '',
  issueDate: data.issueDate || null,
  expiryDate: data.expiryDate || null,
  credentialId: data.credentialId || '',
  url: data.url || '',
  order: data.order || 0
});

export const createSection = (type, data = {}) => ({
  id: data.id || `section_${type}_${Date.now()}`,
  type: type,
  title: data.title || getSectionDefaultTitle(type),
  order: data.order || 0,
  visible: data.visible !== undefined ? data.visible : true,
  data: data.data || getSectionDefaultData(type)
});

export const createCV = (data = {}) => ({
  id: data.id || '',
  userId: data.userId || '',
  title: data.title || 'My CV',
  templateId: data.templateId || 'modern-template',
  personalInfo: createPersonalInfo(data.personalInfo),
  sections: data.sections || getDefaultSections(),
  styling: createStyling(data.styling),
  metadata: {
    createdAt: data.metadata?.createdAt || new Date(),
    updatedAt: data.metadata?.updatedAt || new Date(),
    version: data.metadata?.version || 1,
    exportCount: data.metadata?.exportCount || 0
  }
});

export const createStyling = (data = {}) => ({
  colors: {
    primary: data.colors?.primary || '#2563eb',
    secondary: data.colors?.secondary || '#64748b',
    accent: data.colors?.accent || '#3b82f6'
  },
  fonts: {
    heading: data.fonts?.heading || 'Inter',
    body: data.fonts?.body || 'Inter',
    sizes: {
      heading: data.fonts?.sizes?.heading || 24,
      subheading: data.fonts?.sizes?.subheading || 18,
      body: data.fonts?.sizes?.body || 14
    }
  },
  spacing: {
    margins: {
      top: data.spacing?.margins?.top || 20,
      bottom: data.spacing?.margins?.bottom || 20,
      left: data.spacing?.margins?.left || 20,
      right: data.spacing?.margins?.right || 20
    },
    padding: {
      section: data.spacing?.padding?.section || 16,
      element: data.spacing?.padding?.element || 8
    },
    lineHeight: data.spacing?.lineHeight || 1.5
  }
});

export const createTemplate = (data = {}) => ({
  id: data.id || '',
  name: data.name || '',
  description: data.description || '',
  previewImage: data.previewImage || '',
  category: data.category || TemplateCategory.MODERN,
  styling: createStyling(data.styling),
  supportedSections: data.supportedSections || Object.values(SectionType)
});

// Helper functions
export const getSectionDefaultTitle = (type) => {
  const titles = {
    [SectionType.PERSONAL_INFO]: 'Personal Information',
    [SectionType.WORK_EXPERIENCE]: 'Work Experience',
    [SectionType.EDUCATION]: 'Education',
    [SectionType.SKILLS]: 'Skills',
    [SectionType.PROJECTS]: 'Projects',
    [SectionType.AWARDS]: 'Awards & Achievements',
    [SectionType.LANGUAGES]: 'Languages',
    [SectionType.CERTIFICATIONS]: 'Certifications',
    [SectionType.PUBLICATIONS]: 'Publications',
    [SectionType.HOBBIES]: 'Hobbies & Interests',
    [SectionType.CUSTOM]: 'Custom Section'
  };
  return titles[type] || 'Section';
};

export const getSectionDefaultData = (type) => {
  switch (type) {
    case SectionType.WORK_EXPERIENCE:
      return [];
    case SectionType.EDUCATION:
      return [];
    case SectionType.SKILLS:
      return { categories: [] };
    case SectionType.PROJECTS:
      return [];
    case SectionType.AWARDS:
      return [];
    case SectionType.LANGUAGES:
      return [];
    case SectionType.CERTIFICATIONS:
      return [];
    case SectionType.PUBLICATIONS:
      return [];
    case SectionType.HOBBIES:
      return [];
    case SectionType.CUSTOM:
      return { content: '' };
    default:
      return {};
  }
};

export const getDefaultSections = () => [
  createSection(SectionType.WORK_EXPERIENCE, { order: 1 }),
  createSection(SectionType.EDUCATION, { order: 2 }),
  createSection(SectionType.SKILLS, { order: 3 })
];

// Default CV structure
export const DEFAULT_CV_STRUCTURE = {
  title: 'My CV',
  templateId: 'modern-template',
  personalInfo: createPersonalInfo(),
  sections: getDefaultSections(),
  styling: createStyling()
};

// Validation helpers
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidUrl = (url) => {
  if (!url) return true; // Optional field
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const isValidDate = (date) => {
  if (!date) return true; // Optional field
  return date instanceof Date && !isNaN(date.getTime());
};

export const isValidDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return true;
  return new Date(startDate) <= new Date(endDate);
};

// Data transformation helpers
export const transformFirestoreData = (doc) => {
  if (!doc.exists()) return null;
  
  const data = doc.data();
  
  // Convert Firestore timestamps to Date objects
  const transformTimestamps = (obj) => {
    if (!obj) return obj;
    
    const transformed = { ...obj };
    
    Object.keys(transformed).forEach(key => {
      const value = transformed[key];
      
      if (value && typeof value === 'object') {
        if (value.toDate && typeof value.toDate === 'function') {
          // Firestore Timestamp
          transformed[key] = value.toDate();
        } else if (Array.isArray(value)) {
          // Array of objects
          transformed[key] = value.map(item => 
            typeof item === 'object' ? transformTimestamps(item) : item
          );
        } else {
          // Nested object
          transformed[key] = transformTimestamps(value);
        }
      }
    });
    
    return transformed;
  };
  
  return {
    id: doc.id,
    ...transformTimestamps(data)
  };
};

export const prepareDataForFirestore = (data) => {
  // Remove undefined values and prepare data for Firestore
  const cleanData = JSON.parse(JSON.stringify(data, (key, value) => {
    if (value === undefined) return null;
    if (value instanceof Date) return value;
    return value;
  }));
  
  // Remove the id field as it's handled separately
  const { id, ...dataWithoutId } = cleanData;
  
  return dataWithoutId;
};