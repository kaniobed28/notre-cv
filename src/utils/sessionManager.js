// Session management utilities
export class SessionManager {
  constructor() {
    this.sessionTimeout = 30 * 60 * 1000; // 30 minutes in milliseconds
    this.warningTimeout = 5 * 60 * 1000; // 5 minutes warning
    this.timeoutId = null;
    this.warningId = null;
    this.onSessionExpired = null;
    this.onSessionWarning = null;
  }

  // Start session monitoring
  startSession(onExpired, onWarning) {
    this.onSessionExpired = onExpired;
    this.onSessionWarning = onWarning;
    this.resetSession();
  }

  // Reset session timer
  resetSession() {
    this.clearTimers();
    
    // Set warning timer (25 minutes)
    this.warningId = setTimeout(() => {
      if (this.onSessionWarning) {
        this.onSessionWarning();
      }
    }, this.sessionTimeout - this.warningTimeout);

    // Set expiration timer (30 minutes)
    this.timeoutId = setTimeout(() => {
      if (this.onSessionExpired) {
        this.onSessionExpired();
      }
    }, this.sessionTimeout);
  }

  // Clear all timers
  clearTimers() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    if (this.warningId) {
      clearTimeout(this.warningId);
      this.warningId = null;
    }
  }

  // End session monitoring
  endSession() {
    this.clearTimers();
    this.onSessionExpired = null;
    this.onSessionWarning = null;
  }

  // Extend session
  extendSession() {
    this.resetSession();
  }
}

// Activity tracker for session management
export class ActivityTracker {
  constructor(sessionManager) {
    this.sessionManager = sessionManager;
    this.events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    this.throttleDelay = 30000; // 30 seconds
    this.lastActivity = Date.now();
    this.isTracking = false;
  }

  // Start tracking user activity
  startTracking() {
    if (this.isTracking) return;
    
    this.isTracking = true;
    this.events.forEach(event => {
      document.addEventListener(event, this.handleActivity, true);
    });
  }

  // Stop tracking user activity
  stopTracking() {
    if (!this.isTracking) return;
    
    this.isTracking = false;
    this.events.forEach(event => {
      document.removeEventListener(event, this.handleActivity, true);
    });
  }

  // Handle user activity
  handleActivity = () => {
    const now = Date.now();
    
    // Throttle activity updates
    if (now - this.lastActivity > this.throttleDelay) {
      this.lastActivity = now;
      if (this.sessionManager) {
        this.sessionManager.resetSession();
      }
    }
  }
}

// Local storage utilities for session data
export const sessionStorage = {
  // Set session data
  setItem(key, value) {
    try {
      const serializedValue = JSON.stringify({
        value,
        timestamp: Date.now()
      });
      localStorage.setItem(`cv_creator_${key}`, serializedValue);
    } catch (error) {
      console.error('Error saving to session storage:', error);
    }
  },

  // Get session data
  getItem(key, maxAge = 24 * 60 * 60 * 1000) { // 24 hours default
    try {
      const item = localStorage.getItem(`cv_creator_${key}`);
      if (!item) return null;

      const { value, timestamp } = JSON.parse(item);
      
      // Check if item has expired
      if (Date.now() - timestamp > maxAge) {
        this.removeItem(key);
        return null;
      }

      return value;
    } catch (error) {
      console.error('Error reading from session storage:', error);
      return null;
    }
  },

  // Remove session data
  removeItem(key) {
    try {
      localStorage.removeItem(`cv_creator_${key}`);
    } catch (error) {
      console.error('Error removing from session storage:', error);
    }
  },

  // Clear all session data
  clear() {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('cv_creator_')) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Error clearing session storage:', error);
    }
  }
};

// Remember me functionality
export const rememberMeManager = {
  // Save remember me preference
  setRememberMe(email, remember = true) {
    if (remember) {
      sessionStorage.setItem('remembered_email', email);
      sessionStorage.setItem('remember_me', true);
    } else {
      sessionStorage.removeItem('remembered_email');
      sessionStorage.removeItem('remember_me');
    }
  },

  // Get remembered email
  getRememberedEmail() {
    const rememberMe = sessionStorage.getItem('remember_me');
    if (rememberMe) {
      return sessionStorage.getItem('remembered_email');
    }
    return null;
  },

  // Clear remember me data
  clearRememberMe() {
    sessionStorage.removeItem('remembered_email');
    sessionStorage.removeItem('remember_me');
  }
};

// Create singleton instances
export const sessionManager = new SessionManager();
export const activityTracker = new ActivityTracker(sessionManager);