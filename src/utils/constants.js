// Section types
export const SECTION_TYPES = {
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
export const PROFICIENCY_LEVELS = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
  EXPERT: 'expert'
};

// Template categories
export const TEMPLATE_CATEGORIES = {
  MODERN: 'modern',
  CLASSIC: 'classic',
  CREATIVE: 'creative',
  MINIMAL: 'minimal',
  PROFESSIONAL: 'professional'
};

// Export formats
export const EXPORT_FORMATS = {
  PDF: 'pdf',
  DOCX: 'docx'
};

// Auto-save settings
export const AUTO_SAVE = {
  DEBOUNCE_DELAY: 3000, // 3 seconds
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000 // 1 second
};

// Validation rules
export const VALIDATION_RULES = {
  PASSWORD_MIN_LENGTH: 8,
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  MAX_RESPONSIBILITIES_PER_JOB: 15,
  MAX_CV_TITLE_LENGTH: 100,
  MAX_SECTION_TITLE_LENGTH: 50
};

// Default CV structure
export const DEFAULT_CV_STRUCTURE = {
  title: 'My CV',
  templateId: 'modern-template',
  personalInfo: {
    fullName: '',
    email: '',
    phone: '',
    linkedin: '',
    portfolio: '',
    address: '',
    photoURL: ''
  },
  sections: [
    {
      id: 'work-experience',
      type: SECTION_TYPES.WORK_EXPERIENCE,
      title: 'Work Experience',
      order: 1,
      visible: true,
      data: []
    },
    {
      id: 'education',
      type: SECTION_TYPES.EDUCATION,
      title: 'Education',
      order: 2,
      visible: true,
      data: []
    },
    {
      id: 'skills',
      type: SECTION_TYPES.SKILLS,
      title: 'Skills',
      order: 3,
      visible: true,
      data: {
        categories: []
      }
    }
  ],
  styling: {
    colors: {
      primary: '#2563eb',
      secondary: '#64748b',
      accent: '#3b82f6'
    },
    fonts: {
      heading: 'Inter',
      body: 'Inter',
      sizes: {
        heading: 24,
        subheading: 18,
        body: 14
      }
    },
    spacing: {
      margins: {
        top: 20,
        bottom: 20,
        left: 20,
        right: 20
      },
      padding: {
        section: 16,
        element: 8
      },
      lineHeight: 1.5
    }
  }
};

// Available fonts
export const AVAILABLE_FONTS = [
  { name: 'Inter', label: 'Inter' },
  { name: 'Roboto', label: 'Roboto' },
  { name: 'Open Sans', label: 'Open Sans' },
  { name: 'Lato', label: 'Lato' },
  { name: 'Merriweather', label: 'Merriweather' },
  { name: 'Playfair Display', label: 'Playfair Display' },
  { name: 'Source Sans Pro', label: 'Source Sans Pro' }
];

// Color presets
export const COLOR_PRESETS = [
  { name: 'Blue', primary: '#2563eb', secondary: '#64748b', accent: '#3b82f6' },
  { name: 'Green', primary: '#059669', secondary: '#6b7280', accent: '#10b981' },
  { name: 'Purple', primary: '#7c3aed', secondary: '#6b7280', accent: '#8b5cf6' },
  { name: 'Red', primary: '#dc2626', secondary: '#6b7280', accent: '#ef4444' },
  { name: 'Orange', primary: '#ea580c', secondary: '#6b7280', accent: '#f97316' },
  { name: 'Teal', primary: '#0d9488', secondary: '#6b7280', accent: '#14b8a6' },
  { name: 'Gray', primary: '#374151', secondary: '#6b7280', accent: '#4b5563' }
];

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  CV_EDITOR: '/editor/:cvId',
  CV_PREVIEW: '/preview/:cvId',
  PROFILE: '/profile',
  GUEST_EDITOR: '/guest-editor'
};