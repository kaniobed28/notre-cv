import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase/config';
import { authService } from '../services/firebase/auth';
import { firestoreService } from '../services/firebase/firestore';
import { sessionManager, activityTracker, sessionStorage } from '../utils/sessionManager';
import SessionWarningModal from '../components/common/SessionWarningModal';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSessionWarning, setShowSessionWarning] = useState(false);

  // Initialize auth state listener
  useEffect(() => {
    console.log('AuthContext: Setting up auth state listener');
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('AuthContext: Auth state changed', { firebaseUser: !!firebaseUser, email: firebaseUser?.email });
      
      try {
        if (firebaseUser) {
          // User is signed in
          const userData = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
            emailVerified: firebaseUser.emailVerified
          };

          console.log('AuthContext: Setting user data', userData);
          setUser(userData);
          
          // Create or update user document in Firestore (non-blocking)
          firestoreService.users.create(firebaseUser.uid, {
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
            preferences: {
              defaultTemplate: 'modern-template',
              autoSave: true,
              exportFormat: 'pdf'
            }
          }).catch(error => {
            console.warn('Failed to create/update user document:', error);
            // Don't throw error - user can still use the app
          });
          
          // Start session management for authenticated users
          startSessionManagement();
        } else {
          // User is signed out
          console.log('AuthContext: User signed out');
          setUser(null);
          
          // Stop session management
          stopSessionManagement();
        }
      } catch (error) {
        console.error('Error in auth state change:', error);
        setError(error.message);
      } finally {
        console.log('AuthContext: Setting loading to false');
        setLoading(false);
      }
    });

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
      stopSessionManagement();
    };
  }, []);

  // Session management functions
  const startSessionManagement = () => {
    // Start session monitoring
    sessionManager.startSession(
      handleSessionExpired,
      handleSessionWarning
    );
    
    // Start activity tracking
    activityTracker.startTracking();
  };

  const stopSessionManagement = () => {
    sessionManager.endSession();
    activityTracker.stopTracking();
    setShowSessionWarning(false);
    sessionStorage.clear();
  };

  const handleSessionWarning = () => {
    setShowSessionWarning(true);
  };

  const handleSessionExpired = async () => {
    setShowSessionWarning(false);
    try {
      await authService.signOut();
    } catch (error) {
      console.error('Error during auto sign out:', error);
    }
  };

  const extendSession = () => {
    sessionManager.extendSession();
    setShowSessionWarning(false);
  };

  const handleSessionSignOut = async () => {
    setShowSessionWarning(false);
    await signOut();
  };

  // Sign up new user
  const signUp = async (email, password, displayName) => {
    try {
      setLoading(true);
      setError(null);
      
      const user = await authService.register(email, password, displayName);
      return user;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const user = await authService.signInWithGoogle();
      return user;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Register with Google
  const registerWithGoogle = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const user = await authService.registerWithGoogle();
      return user;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign in existing user
  const signIn = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      const user = await authService.signIn(email, password);
      return user;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign out user
  const signOut = async () => {
    try {
      setLoading(true);
      setError(null);
      
      await authService.signOut();
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Reset password
  const resetPassword = async (email) => {
    try {
      setError(null);
      
      await authService.resetPassword(email);
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  // Update user profile
  const updateProfile = async (updates) => {
    try {
      setLoading(true);
      setError(null);
      
      const updatedUser = await authService.updateUserProfile(updates);
      
      // Update local user state
      setUser(prevUser => ({
        ...prevUser,
        ...updates
      }));
      
      return updatedUser;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update user email
  const updateEmail = async (newEmail, currentPassword) => {
    try {
      setLoading(true);
      setError(null);
      
      const updatedUser = await authService.updateUserEmail(newEmail, currentPassword);
      
      // Update local user state
      setUser(prevUser => ({
        ...prevUser,
        email: newEmail,
        emailVerified: false // Email verification will be required
      }));
      
      return updatedUser;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update user password
  const updatePassword = async (currentPassword, newPassword) => {
    try {
      setLoading(true);
      setError(null);
      
      await authService.updateUserPassword(currentPassword, newPassword);
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Delete user account
  const deleteAccount = async (password) => {
    try {
      setLoading(true);
      setError(null);
      
      // Delete user data from Firestore first
      if (user) {
        await firestoreService.users.delete(user.uid);
      }
      
      // Delete Firebase Auth account
      await authService.deleteAccount(password);
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Clear error
  const clearError = () => {
    setError(null);
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!user;
  };

  // Get current user
  const getCurrentUser = () => {
    return authService.getCurrentUser();
  };

  const value = {
    // State
    user,
    loading,
    error,
    
    // Methods
    signUp,
    signIn,
    signInWithGoogle,
    registerWithGoogle,
    signOut,
    resetPassword,
    updateProfile,
    updateEmail,
    updatePassword,
    deleteAccount,
    clearError,
    isAuthenticated,
    getCurrentUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      <SessionWarningModal
        isOpen={showSessionWarning}
        onExtend={extendSession}
        onSignOut={handleSessionSignOut}
        timeRemaining={300} // 5 minutes
      />
    </AuthContext.Provider>
  );
};