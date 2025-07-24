import { format, parseISO, isValid, differenceInMonths, differenceInYears } from 'date-fns';

// Format date for display
export const formatDate = (date, formatString = 'MMM yyyy') => {
  if (!date) return '';
  
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return '';
    
    return format(dateObj, formatString);
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
};

// Format date for form inputs (YYYY-MM)
export const formatDateForInput = (date) => {
  if (!date) return '';
  
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return '';
    
    return format(dateObj, 'yyyy-MM');
  } catch (error) {
    console.error('Error formatting date for input:', error);
    return '';
  }
};

// Parse date from form input (YYYY-MM)
export const parseDateFromInput = (dateString) => {
  if (!dateString) return null;
  
  try {
    // Add day to make it a valid date
    const fullDateString = `${dateString}-01`;
    const date = parseISO(fullDateString);
    
    return isValid(date) ? date : null;
  } catch (error) {
    console.error('Error parsing date from input:', error);
    return null;
  }
};

// Calculate duration between two dates
export const calculateDuration = (startDate, endDate = new Date()) => {
  if (!startDate) return '';
  
  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
    
    if (!isValid(start) || !isValid(end)) return '';
    
    const years = differenceInYears(end, start);
    const months = differenceInMonths(end, start) % 12;
    
    if (years === 0 && months === 0) {
      return 'Less than a month';
    } else if (years === 0) {
      return `${months} month${months > 1 ? 's' : ''}`;
    } else if (months === 0) {
      return `${years} year${years > 1 ? 's' : ''}`;
    } else {
      return `${years} year${years > 1 ? 's' : ''}, ${months} month${months > 1 ? 's' : ''}`;
    }
  } catch (error) {
    console.error('Error calculating duration:', error);
    return '';
  }
};

// Format date range for display
export const formatDateRange = (startDate, endDate, isCurrent = false) => {
  const start = formatDate(startDate);
  
  if (isCurrent) {
    return `${start} - Present`;
  }
  
  const end = formatDate(endDate);
  return `${start} - ${end}`;
};

// Check if date is in the future
export const isFutureDate = (date) => {
  if (!date) return false;
  
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return isValid(dateObj) && dateObj > new Date();
  } catch (error) {
    return false;
  }
};

// Get current date in YYYY-MM format for form inputs
export const getCurrentDateForInput = () => {
  return format(new Date(), 'yyyy-MM');
};

// Validate date range
export const isValidDateRange = (startDate, endDate) => {
  if (!startDate) return false;
  
  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    
    if (!isValid(start)) return false;
    
    if (!endDate) return true; // End date is optional
    
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
    
    if (!isValid(end)) return false;
    
    return start <= end;
  } catch (error) {
    return false;
  }
};

// Sort dates in descending order (most recent first)
export const sortByDateDesc = (items, dateField = 'startDate') => {
  return [...items].sort((a, b) => {
    const dateA = a[dateField] ? new Date(a[dateField]) : new Date(0);
    const dateB = b[dateField] ? new Date(b[dateField]) : new Date(0);
    
    return dateB - dateA;
  });
};

// Sort dates in ascending order (oldest first)
export const sortByDateAsc = (items, dateField = 'startDate') => {
  return [...items].sort((a, b) => {
    const dateA = a[dateField] ? new Date(a[dateField]) : new Date(0);
    const dateB = b[dateField] ? new Date(b[dateField]) : new Date(0);
    
    return dateA - dateB;
  });
};