import { 
  SectionType, 
  ProficiencyLevel, 
  isValidEmail, 
  isValidUrl, 
  isValidDate, 
  isValidDateRange 
} from '../types';

// Validation error class
export class ValidationError extends Error {
  constructor(message, field = null, code = null) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
    this.code = code;
  }
}

// Personal information validation
export const validatePersonalInfo = (personalInfo) => {
  const errors = [];

  // Only validate if fields are not empty (allow empty fields during editing)
  if (personalInfo.fullName && personalInfo.fullName.trim().length > 0 && personalInfo.fullName.trim().length < 2) {
    errors.push(new ValidationError('Full name must be at least 2 characters long', 'fullName', 'INVALID_NAME'));
  }

  if (personalInfo.email && personalInfo.email.trim().length > 0 && !isValidEmail(personalInfo.email)) {
    errors.push(new ValidationError('Please enter a valid email address', 'email', 'INVALID_EMAIL'));
  }

  if (personalInfo.phone && personalInfo.phone.length > 0) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(personalInfo.phone.replace(/[\s\-\(\)]/g, ''))) {
      errors.push(new ValidationError('Please enter a valid phone number', 'phone', 'INVALID_PHONE'));
    }
  }

  if (personalInfo.linkedin && !isValidUrl(personalInfo.linkedin)) {
    errors.push(new ValidationError('Please enter a valid LinkedIn URL', 'linkedin', 'INVALID_URL'));
  }

  if (personalInfo.portfolio && !isValidUrl(personalInfo.portfolio)) {
    errors.push(new ValidationError('Please enter a valid portfolio URL', 'portfolio', 'INVALID_URL'));
  }

  if (personalInfo.fullName && personalInfo.fullName.length > 100) {
    errors.push(new ValidationError('Full name must be less than 100 characters', 'fullName', 'NAME_TOO_LONG'));
  }

  return errors;
};

// Work experience validation
export const validateWorkExperience = (workExp) => {
  const errors = [];

  // Only validate if fields are not empty (allow empty fields during editing)
  if (workExp.jobTitle && workExp.jobTitle.trim().length > 0 && workExp.jobTitle.trim().length < 2) {
    errors.push(new ValidationError('Job title must be at least 2 characters', 'jobTitle', 'INVALID_JOB_TITLE'));
  }

  if (workExp.company && workExp.company.trim().length > 0 && workExp.company.trim().length < 2) {
    errors.push(new ValidationError('Company name must be at least 2 characters', 'company', 'INVALID_COMPANY'));
  }

  if (workExp.startDate && !isValidDate(workExp.startDate)) {
    errors.push(new ValidationError('Please enter a valid start date', 'startDate', 'INVALID_START_DATE'));
  }

  if (workExp.endDate && !isValidDate(workExp.endDate)) {
    errors.push(new ValidationError('Please enter a valid end date', 'endDate', 'INVALID_END_DATE'));
  }

  if (workExp.startDate && workExp.endDate && !workExp.isCurrent) {
    if (!isValidDateRange(workExp.startDate, workExp.endDate)) {
      errors.push(new ValidationError('End date must be after start date', 'endDate', 'INVALID_DATE_RANGE'));
    }
  }

  if (workExp.responsibilities && workExp.responsibilities.length > 15) {
    errors.push(new ValidationError('Maximum 15 responsibilities allowed per job', 'responsibilities', 'TOO_MANY_RESPONSIBILITIES'));
  }

  // Validate each responsibility
  if (workExp.responsibilities) {
    workExp.responsibilities.forEach((resp, index) => {
      if (resp && resp.length > 500) {
        errors.push(new ValidationError(`Responsibility ${index + 1} must be less than 500 characters`, `responsibilities[${index}]`, 'RESPONSIBILITY_TOO_LONG'));
      }
    });
  }

  return errors;
};

// Education validation
export const validateEducation = (education) => {
  const errors = [];

  // Only validate if fields are not empty (allow empty fields during editing)
  if (education.institution && education.institution.trim().length > 0 && education.institution.trim().length < 2) {
    errors.push(new ValidationError('Institution name must be at least 2 characters', 'institution', 'INVALID_INSTITUTION'));
  }

  if (education.degree && education.degree.trim().length > 0 && education.degree.trim().length < 2) {
    errors.push(new ValidationError('Degree must be at least 2 characters', 'degree', 'INVALID_DEGREE'));
  }

  if (education.fieldOfStudy && education.fieldOfStudy.trim().length > 0 && education.fieldOfStudy.trim().length < 2) {
    errors.push(new ValidationError('Field of study must be at least 2 characters', 'fieldOfStudy', 'INVALID_FIELD_OF_STUDY'));
  }

  if (education.graduationDate && !isValidDate(education.graduationDate)) {
    errors.push(new ValidationError('Please enter a valid graduation date', 'graduationDate', 'INVALID_GRADUATION_DATE'));
  }

  if (education.gpa && education.gpa.length > 10) {
    errors.push(new ValidationError('GPA must be less than 10 characters', 'gpa', 'GPA_TOO_LONG'));
  }

  return errors;
};

// Skills validation
export const validateSkill = (skill) => {
  const errors = [];

  // Only validate if skill name is provided and not empty
  if (skill.name && skill.name.trim().length > 0 && skill.name.length > 50) {
    errors.push(new ValidationError('Skill name must be less than 50 characters', 'name', 'SKILL_NAME_TOO_LONG'));
  }

  // Only validate proficiency if skill has a name
  if (skill.name && skill.name.trim().length > 0 && skill.proficiency && !Object.values(ProficiencyLevel).includes(skill.proficiency)) {
    errors.push(new ValidationError('Please select a valid proficiency level', 'proficiency', 'INVALID_PROFICIENCY'));
  }

  return errors;
};

export const validateSkillCategory = (category) => {
  const errors = [];

  // Only validate if category name is provided and not empty
  if (category.name && category.name.trim().length > 0 && category.name.length > 50) {
    errors.push(new ValidationError('Category name must be less than 50 characters', 'name', 'CATEGORY_NAME_TOO_LONG'));
  }

  // Allow empty skills during editing - only validate if skills exist and have content

  // Validate each skill in the category
  if (category.skills) {
    category.skills.forEach((skill, index) => {
      const skillErrors = validateSkill(skill);
      skillErrors.forEach(error => {
        error.field = `skills[${index}].${error.field}`;
        errors.push(error);
      });
    });
  }

  return errors;
};

// Project validation
export const validateProject = (project) => {
  const errors = [];

  if (!project.title || project.title.trim().length < 2) {
    errors.push(new ValidationError('Project title is required and must be at least 2 characters', 'title', 'INVALID_PROJECT_TITLE'));
  }

  if (!project.description || project.description.trim().length < 10) {
    errors.push(new ValidationError('Project description is required and must be at least 10 characters', 'description', 'INVALID_PROJECT_DESCRIPTION'));
  }

  if (project.url && !isValidUrl(project.url)) {
    errors.push(new ValidationError('Please enter a valid project URL', 'url', 'INVALID_PROJECT_URL'));
  }

  if (project.githubUrl && !isValidUrl(project.githubUrl)) {
    errors.push(new ValidationError('Please enter a valid GitHub URL', 'githubUrl', 'INVALID_GITHUB_URL'));
  }

  if (project.startDate && !isValidDate(project.startDate)) {
    errors.push(new ValidationError('Please enter a valid start date', 'startDate', 'INVALID_START_DATE'));
  }

  if (project.endDate && !isValidDate(project.endDate)) {
    errors.push(new ValidationError('Please enter a valid end date', 'endDate', 'INVALID_END_DATE'));
  }

  if (project.startDate && project.endDate && !project.isCurrent) {
    if (!isValidDateRange(project.startDate, project.endDate)) {
      errors.push(new ValidationError('End date must be after start date', 'endDate', 'INVALID_DATE_RANGE'));
    }
  }

  return errors;
};

// Award validation
export const validateAward = (award) => {
  const errors = [];

  if (!award.title || award.title.trim().length < 2) {
    errors.push(new ValidationError('Award title is required and must be at least 2 characters', 'title', 'INVALID_AWARD_TITLE'));
  }

  if (!award.issuer || award.issuer.trim().length < 2) {
    errors.push(new ValidationError('Award issuer is required and must be at least 2 characters', 'issuer', 'INVALID_AWARD_ISSUER'));
  }

  if (!award.date || !isValidDate(award.date)) {
    errors.push(new ValidationError('Please enter a valid award date', 'date', 'INVALID_AWARD_DATE'));
  }

  if (award.url && !isValidUrl(award.url)) {
    errors.push(new ValidationError('Please enter a valid award URL', 'url', 'INVALID_AWARD_URL'));
  }

  return errors;
};

// Language validation
export const validateLanguage = (language) => {
  const errors = [];

  if (!language.name || language.name.trim().length < 2) {
    errors.push(new ValidationError('Language name is required and must be at least 2 characters', 'name', 'INVALID_LANGUAGE_NAME'));
  }

  if (!language.proficiency || !Object.values(ProficiencyLevel).includes(language.proficiency)) {
    errors.push(new ValidationError('Please select a valid proficiency level', 'proficiency', 'INVALID_PROFICIENCY'));
  }

  return errors;
};

// Certification validation
export const validateCertification = (certification) => {
  const errors = [];

  if (!certification.name || certification.name.trim().length < 2) {
    errors.push(new ValidationError('Certification name is required and must be at least 2 characters', 'name', 'INVALID_CERT_NAME'));
  }

  if (!certification.issuer || certification.issuer.trim().length < 2) {
    errors.push(new ValidationError('Certification issuer is required and must be at least 2 characters', 'issuer', 'INVALID_CERT_ISSUER'));
  }

  if (!certification.issueDate || !isValidDate(certification.issueDate)) {
    errors.push(new ValidationError('Please enter a valid issue date', 'issueDate', 'INVALID_ISSUE_DATE'));
  }

  if (certification.expiryDate && !isValidDate(certification.expiryDate)) {
    errors.push(new ValidationError('Please enter a valid expiry date', 'expiryDate', 'INVALID_EXPIRY_DATE'));
  }

  if (certification.issueDate && certification.expiryDate) {
    if (!isValidDateRange(certification.issueDate, certification.expiryDate)) {
      errors.push(new ValidationError('Expiry date must be after issue date', 'expiryDate', 'INVALID_DATE_RANGE'));
    }
  }

  if (certification.url && !isValidUrl(certification.url)) {
    errors.push(new ValidationError('Please enter a valid certification URL', 'url', 'INVALID_CERT_URL'));
  }

  return errors;
};

// Section validation
export const validateSection = (section) => {
  const errors = [];

  if (!section.type || !Object.values(SectionType).includes(section.type)) {
    errors.push(new ValidationError('Invalid section type', 'type', 'INVALID_SECTION_TYPE'));
  }

  if (!section.title || section.title.trim().length < 1) {
    errors.push(new ValidationError('Section title is required', 'title', 'INVALID_SECTION_TITLE'));
  }

  if (section.title && section.title.length > 50) {
    errors.push(new ValidationError('Section title must be less than 50 characters', 'title', 'SECTION_TITLE_TOO_LONG'));
  }

  // Validate section data based on type
  if (section.data) {
    switch (section.type) {
      case SectionType.WORK_EXPERIENCE:
        if (Array.isArray(section.data)) {
          section.data.forEach((item, index) => {
            const itemErrors = validateWorkExperience(item);
            itemErrors.forEach(error => {
              error.field = `data[${index}].${error.field}`;
              errors.push(error);
            });
          });
        }
        break;

      case SectionType.EDUCATION:
        if (Array.isArray(section.data)) {
          section.data.forEach((item, index) => {
            const itemErrors = validateEducation(item);
            itemErrors.forEach(error => {
              error.field = `data[${index}].${error.field}`;
              errors.push(error);
            });
          });
        }
        break;

      case SectionType.SKILLS:
        if (section.data.categories && Array.isArray(section.data.categories)) {
          section.data.categories.forEach((category, index) => {
            const categoryErrors = validateSkillCategory(category);
            categoryErrors.forEach(error => {
              error.field = `data.categories[${index}].${error.field}`;
              errors.push(error);
            });
          });
        }
        break;

      case SectionType.PROJECTS:
        if (Array.isArray(section.data)) {
          section.data.forEach((item, index) => {
            const itemErrors = validateProject(item);
            itemErrors.forEach(error => {
              error.field = `data[${index}].${error.field}`;
              errors.push(error);
            });
          });
        }
        break;

      case SectionType.AWARDS:
        if (Array.isArray(section.data)) {
          section.data.forEach((item, index) => {
            const itemErrors = validateAward(item);
            itemErrors.forEach(error => {
              error.field = `data[${index}].${error.field}`;
              errors.push(error);
            });
          });
        }
        break;

      case SectionType.LANGUAGES:
        if (Array.isArray(section.data)) {
          section.data.forEach((item, index) => {
            const itemErrors = validateLanguage(item);
            itemErrors.forEach(error => {
              error.field = `data[${index}].${error.field}`;
              errors.push(error);
            });
          });
        }
        break;

      case SectionType.CERTIFICATIONS:
        if (Array.isArray(section.data)) {
          section.data.forEach((item, index) => {
            const itemErrors = validateCertification(item);
            itemErrors.forEach(error => {
              error.field = `data[${index}].${error.field}`;
              errors.push(error);
            });
          });
        }
        break;
    }
  }

  return errors;
};

// CV validation
export const validateCV = (cv) => {
  const errors = [];

  if (!cv.title || cv.title.trim().length < 1) {
    errors.push(new ValidationError('CV title is required', 'title', 'INVALID_CV_TITLE'));
  }

  if (cv.title && cv.title.length > 100) {
    errors.push(new ValidationError('CV title must be less than 100 characters', 'title', 'CV_TITLE_TOO_LONG'));
  }

  if (!cv.templateId || cv.templateId.trim().length < 1) {
    errors.push(new ValidationError('Template selection is required', 'templateId', 'INVALID_TEMPLATE'));
  }

  // Validate personal information
  if (cv.personalInfo) {
    const personalInfoErrors = validatePersonalInfo(cv.personalInfo);
    personalInfoErrors.forEach(error => {
      error.field = `personalInfo.${error.field}`;
      errors.push(error);
    });
  } else {
    errors.push(new ValidationError('Personal information is required', 'personalInfo', 'MISSING_PERSONAL_INFO'));
  }

  // Validate sections
  if (!cv.sections || cv.sections.length === 0) {
    errors.push(new ValidationError('At least one section is required', 'sections', 'NO_SECTIONS'));
  } else {
    cv.sections.forEach((section, index) => {
      const sectionErrors = validateSection(section);
      sectionErrors.forEach(error => {
        error.field = `sections[${index}].${error.field}`;
        errors.push(error);
      });
    });
  }

  return errors;
};

// Validation summary
export const getValidationSummary = (errors) => {
  if (errors.length === 0) {
    return { isValid: true, errorCount: 0, errors: [] };
  }

  const errorsByField = {};
  errors.forEach(error => {
    if (!errorsByField[error.field]) {
      errorsByField[error.field] = [];
    }
    errorsByField[error.field].push(error);
  });

  return {
    isValid: false,
    errorCount: errors.length,
    errors: errors,
    errorsByField: errorsByField,
    summary: `Found ${errors.length} validation error${errors.length > 1 ? 's' : ''}`
  };
};

// Quick validation functions
export const isValidPersonalInfo = (personalInfo) => {
  return validatePersonalInfo(personalInfo).length === 0;
};

export const isValidWorkExperience = (workExp) => {
  return validateWorkExperience(workExp).length === 0;
};

export const isValidEducation = (education) => {
  return validateEducation(education).length === 0;
};

export const isValidCV = (cv) => {
  return validateCV(cv).length === 0;
};