import * as yup from 'yup';
import { VALIDATION_RULES } from './constants';

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password validation - at least 8 chars, 1 uppercase, 1 lowercase, 1 number
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;

// Phone number validation (international format)
const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;

// URL validation
const urlRegex = /^https?:\/\/.+\..+/;

// Authentication schemas
export const loginSchema = yup.object({
  email: yup
    .string()
    .required('Email is required')
    .matches(emailRegex, 'Please enter a valid email address'),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters')
});

export const registerSchema = yup.object({
  displayName: yup
    .string()
    .required('Full name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be less than 50 characters'),
  email: yup
    .string()
    .required('Email is required')
    .matches(emailRegex, 'Please enter a valid email address'),
  password: yup
    .string()
    .required('Password is required')
    .min(VALIDATION_RULES.PASSWORD_MIN_LENGTH, `Password must be at least ${VALIDATION_RULES.PASSWORD_MIN_LENGTH} characters`)
    .matches(passwordRegex, 'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  confirmPassword: yup
    .string()
    .required('Please confirm your password')
    .oneOf([yup.ref('password')], 'Passwords must match')
});

export const passwordResetSchema = yup.object({
  email: yup
    .string()
    .required('Email is required')
    .matches(emailRegex, 'Please enter a valid email address')
});

// Personal information schema
export const personalInfoSchema = yup.object({
  fullName: yup
    .string()
    .required('Full name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  email: yup
    .string()
    .required('Email is required')
    .matches(emailRegex, 'Please enter a valid email address'),
  phone: yup
    .string()
    .nullable()
    .matches(phoneRegex, 'Please enter a valid phone number'),
  linkedin: yup
    .string()
    .nullable()
    .matches(urlRegex, 'Please enter a valid LinkedIn URL'),
  portfolio: yup
    .string()
    .nullable()
    .matches(urlRegex, 'Please enter a valid portfolio URL'),
  address: yup
    .string()
    .nullable()
    .max(200, 'Address must be less than 200 characters')
});

// Work experience schema
export const workExperienceSchema = yup.object({
  jobTitle: yup
    .string()
    .required('Job title is required')
    .max(100, 'Job title must be less than 100 characters'),
  company: yup
    .string()
    .required('Company name is required')
    .max(100, 'Company name must be less than 100 characters'),
  location: yup
    .string()
    .nullable()
    .max(100, 'Location must be less than 100 characters'),
  startDate: yup
    .date()
    .required('Start date is required')
    .max(new Date(), 'Start date cannot be in the future'),
  endDate: yup
    .date()
    .nullable()
    .min(yup.ref('startDate'), 'End date must be after start date')
    .max(new Date(), 'End date cannot be in the future'),
  isCurrent: yup.boolean(),
  responsibilities: yup
    .array()
    .of(yup.string().max(500, 'Each responsibility must be less than 500 characters'))
    .max(VALIDATION_RULES.MAX_RESPONSIBILITIES_PER_JOB, `Maximum ${VALIDATION_RULES.MAX_RESPONSIBILITIES_PER_JOB} responsibilities allowed`)
});

// Education schema
export const educationSchema = yup.object({
  institution: yup
    .string()
    .required('Institution name is required')
    .max(100, 'Institution name must be less than 100 characters'),
  degree: yup
    .string()
    .required('Degree is required')
    .max(100, 'Degree must be less than 100 characters'),
  fieldOfStudy: yup
    .string()
    .required('Field of study is required')
    .max(100, 'Field of study must be less than 100 characters'),
  graduationDate: yup
    .date()
    .required('Graduation date is required'),
  location: yup
    .string()
    .nullable()
    .max(100, 'Location must be less than 100 characters'),
  gpa: yup
    .string()
    .nullable()
    .max(10, 'GPA must be less than 10 characters'),
  honors: yup
    .array()
    .of(yup.string().max(100, 'Each honor must be less than 100 characters'))
});

// Skills schema
export const skillSchema = yup.object({
  name: yup
    .string()
    .required('Skill name is required')
    .max(50, 'Skill name must be less than 50 characters'),
  proficiency: yup
    .string()
    .required('Proficiency level is required')
    .oneOf(['beginner', 'intermediate', 'advanced', 'expert'], 'Invalid proficiency level')
});

export const skillCategorySchema = yup.object({
  name: yup
    .string()
    .required('Category name is required')
    .max(50, 'Category name must be less than 50 characters'),
  skills: yup
    .array()
    .of(skillSchema)
    .min(1, 'At least one skill is required')
});

// CV schema
export const cvSchema = yup.object({
  title: yup
    .string()
    .required('CV title is required')
    .max(VALIDATION_RULES.MAX_CV_TITLE_LENGTH, `Title must be less than ${VALIDATION_RULES.MAX_CV_TITLE_LENGTH} characters`),
  templateId: yup
    .string()
    .required('Template is required'),
  personalInfo: personalInfoSchema,
  sections: yup
    .array()
    .min(1, 'At least one section is required')
});

// Section schema
export const sectionSchema = yup.object({
  title: yup
    .string()
    .required('Section title is required')
    .max(VALIDATION_RULES.MAX_SECTION_TITLE_LENGTH, `Title must be less than ${VALIDATION_RULES.MAX_SECTION_TITLE_LENGTH} characters`),
  type: yup
    .string()
    .required('Section type is required'),
  visible: yup.boolean(),
  order: yup.number().min(0)
});

// File validation
export const validateImageFile = (file) => {
  if (!file) {
    throw new Error('No file provided');
  }

  if (file.size > VALIDATION_RULES.MAX_FILE_SIZE) {
    throw new Error('File size must be less than 5MB');
  }

  if (!VALIDATION_RULES.ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('File must be a JPEG, PNG, or WebP image');
  }

  return true;
};

// Utility validation functions
export const isValidEmail = (email) => {
  return emailRegex.test(email);
};

export const isValidPassword = (password) => {
  return passwordRegex.test(password);
};

export const isValidPhone = (phone) => {
  return !phone || phoneRegex.test(phone);
};

export const isValidUrl = (url) => {
  return !url || urlRegex.test(url);
};

// Sanitize HTML input to prevent XSS
export const sanitizeHtml = (html) => {
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
};

// Validate and sanitize text input
export const sanitizeText = (text) => {
  if (typeof text !== 'string') return '';
  
  return text
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, ''); // Remove event handlers
};