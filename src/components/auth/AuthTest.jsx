import React from 'react';
import { useAuthOperations } from '../../hooks/useAuth';

const AuthTest = () => {
  const { 
    user, 
    loading, 
    error, 
    signInWithEmail, 
    signInWithGoogle, 
    signUpWithEmail, 
    registerWithGoogle,
    signOutUser,
    operationLoading,
    operationError,
    getUserDisplayName,
    getUserInitials
  } = useAuthOperations();

  const handleTestEmailLogin = async () => {
    try {
      console.log('Testing email login...');
      const result = await signInWithEmail('test@example.com', 'password123');
      console.log('Login result:', result);
    } catch (error) {
      console.log('Test login error:', error.message);
    }
  };

  const handleTestEmailRegister = async () => {
    try {
      console.log('Testing email registration...');
      const result = await signUpWithEmail('test@example.com', 'password123', 'Test User');
      console.log('Registration result:', result);
    } catch (error) {
      console.log('Test registration error:', error.message);
    }
  };

  const handleTestGoogleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.log('Google login error:', error.message);
    }
  };

  const handleTestSignOut = async () => {
    try {
      await signOutUser();
    } catch (error) {
      console.log('Sign out error:', error.message);
    }
  };

  if (loading) {
    return <div>Loading authentication...</div>;
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h2>Authentication Test Component</h2>
      
      <div style={{ background: '#f3f4f6', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
        <h4>Firebase Config Status:</h4>
        <p><strong>Project ID:</strong> connet-cc316</p>
        <p><strong>Auth Domain:</strong> connet-cc316.firebaseapp.com</p>
        <p><strong>Firebase Auth:</strong> {typeof window !== 'undefined' && window.firebase ? 'Loaded' : 'Loading...'}</p>
      </div>
      
      {error && (
        <div style={{ color: 'red', marginBottom: '1rem' }}>
          Auth Error: {error}
        </div>
      )}

      {operationError && (
        <div style={{ color: 'red', marginBottom: '1rem' }}>
          Operation Error: {operationError}
        </div>
      )}

      {user ? (
        <div style={{ background: '#f0f9ff', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
          <h3>✅ User Authenticated</h3>
          <p><strong>Name:</strong> {getUserDisplayName()}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Initials:</strong> {getUserInitials()}</p>
          <p><strong>Email Verified:</strong> {user.emailVerified ? 'Yes' : 'No'}</p>
          <p><strong>Photo URL:</strong> {user.photoURL || 'None'}</p>
          
          <button 
            onClick={handleTestSignOut}
            disabled={operationLoading}
            style={{ 
              marginTop: '1rem', 
              padding: '0.5rem 1rem', 
              backgroundColor: '#ef4444', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {operationLoading ? 'Signing Out...' : 'Sign Out'}
          </button>
        </div>
      ) : (
        <div style={{ background: '#fef2f2', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
          <h3>❌ Not Authenticated</h3>
          <p>Please sign in to test the authentication system.</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <button 
          onClick={handleTestEmailRegister}
          disabled={operationLoading || !!user}
          style={{ 
            padding: '0.75rem 1rem', 
            backgroundColor: '#10b981', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer',
            opacity: (operationLoading || !!user) ? 0.6 : 1
          }}
        >
          {operationLoading ? 'Loading...' : 'Create Test User'}
        </button>

        <button 
          onClick={handleTestEmailLogin}
          disabled={operationLoading || !!user}
          style={{ 
            padding: '0.75rem 1rem', 
            backgroundColor: '#3b82f6', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer',
            opacity: (operationLoading || !!user) ? 0.6 : 1
          }}
        >
          {operationLoading ? 'Loading...' : 'Test Email Login'}
        </button>

        <button 
          onClick={handleTestGoogleLogin}
          disabled={operationLoading || !!user}
          style={{ 
            padding: '0.75rem 1rem', 
            backgroundColor: '#db4437', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer',
            opacity: (operationLoading || !!user) ? 0.6 : 1
          }}
        >
          {operationLoading ? 'Loading...' : 'Test Google Login'}
        </button>
      </div>

      <div style={{ marginTop: '2rem', fontSize: '0.875rem', color: '#6b7280' }}>
        <h4>Authentication Status:</h4>
        <ul>
          <li>Loading: {loading ? 'Yes' : 'No'}</li>
          <li>Operation Loading: {operationLoading ? 'Yes' : 'No'}</li>
          <li>Has User: {user ? 'Yes' : 'No'}</li>
          <li>Has Error: {error ? 'Yes' : 'No'}</li>
          <li>Has Operation Error: {operationError ? 'Yes' : 'No'}</li>
        </ul>
      </div>
    </div>
  );
};

export default AuthTest;