import { useState } from 'react';
import { useAuth as useAuthContext } from '../contexts/AuthContext';

// Custom hook for authentication operations with additional utilities
export const useAuthOperations = () => {
  const auth = useAuthContext();
  const [operationLoading, setOperationLoading] = useState(false);
  const [operationError, setOperationError] = useState(null);

  // Enhanced sign in with additional error handling
  const signInWithEmail = async (email, password) => {
    try {
      setOperationLoading(true);
      setOperationError(null);
      
      const result = await auth.signIn(email, password);
      return result;
    } catch (error) {
      setOperationError(error.message);
      throw error;
    } finally {
      setOperationLoading(false);
    }
  };

  // Enhanced sign up with additional error handling
  const signUpWithEmail = async (email, password, displayName) => {
    try {
      setOperationLoading(true);
      setOperationError(null);
      
      const result = await auth.signUp(email, password, displayName);
      return result;
    } catch (error) {
      setOperationError(error.message);
      throw error;
    } finally {
      setOperationLoading(false);
    }
  };

  // Google sign in
  const signInWithGoogle = async () => {
    try {
      setOperationLoading(true);
      setOperationError(null);
      
      const result = await auth.signInWithGoogle();
      return result;
    } catch (error) {
      setOperationError(error.message);
      throw error;
    } finally {
      setOperationLoading(false);
    }
  };

  // Google sign up (same as sign in for Google)
  const signUpWithGoogle = async () => {
    try {
      setOperationLoading(true);
      setOperationError(null);
      
      const result = await auth.signInWithGoogle();
      return result;
    } catch (error) {
      setOperationError(error.message);
      throw error;
    } finally {
      setOperationLoading(false);
    }
  };

  // Enhanced password reset
  const sendPasswordReset = async (email) => {
    try {
      setOperationLoading(true);
      setOperationError(null);
      
      await auth.resetPassword(email);
      return { success: true, message: 'Password reset email sent successfully' };
    } catch (error) {
      setOperationError(error.message);
      throw error;
    } finally {
      setOperationLoading(false);
    }
  };

  // Enhanced sign out
  const signOutUser = async () => {
    try {
      setOperationLoading(true);
      setOperationError(null);
      
      await auth.signOut();
      return { success: true };
    } catch (error) {
      setOperationError(error.message);
      throw error;
    } finally {
      setOperationLoading(false);
    }
  };

  // Clear operation error
  const clearOperationError = () => {
    setOperationError(null);
  };

  // Check if user has specific permissions
  const hasPermission = (permission) => {
    if (!auth.user) return false;
    
    // For now, all authenticated users have all permissions
    // This can be extended later with role-based permissions
    return true;
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!auth.user?.displayName) return 'U';
    
    return auth.user.displayName
      .split(' ')
      .map(name => name.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get user display name or email
  const getUserDisplayName = () => {
    return auth.user?.displayName || auth.user?.email || 'User';
  };

  // Check if user email is verified
  const isEmailVerified = () => {
    return auth.user?.emailVerified || false;
  };

  // Get authentication status
  const getAuthStatus = () => {
    if (auth.loading) return 'loading';
    if (auth.user) return 'authenticated';
    return 'unauthenticated';
  };

  return {
    // Original auth context
    ...auth,
    
    // Enhanced operations
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signUpWithGoogle,
    sendPasswordReset,
    signOutUser,
    
    // Operation state
    operationLoading,
    operationError,
    clearOperationError,
    
    // Utility functions
    hasPermission,
    getUserInitials,
    getUserDisplayName,
    isEmailVerified,
    getAuthStatus
  };
};

// Re-export the original useAuth hook for convenience
export { useAuth } from '../contexts/AuthContext';