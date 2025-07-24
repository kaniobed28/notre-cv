import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ROUTES } from './utils/constants';
import ErrorBoundary from './components/common/ErrorBoundary';
import LoadingSpinner from './components/common/LoadingSpinner';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicRoute from './components/common/PublicRoute';
import './App.css';

// Lazy load components for better performance
const LandingPage = React.lazy(() => import('./components/landing/LandingPage'));
const LoginForm = React.lazy(() => import('./components/auth/LoginForm'));
const RegisterForm = React.lazy(() => import('./components/auth/RegisterForm'));
const PasswordReset = React.lazy(() => import('./components/auth/PasswordReset'));
const Dashboard = React.lazy(() => import('./components/dashboard/Dashboard'));
const CVEditor = React.lazy(() => import('./components/editor/CVEditor'));
const GuestCVEditor = React.lazy(() => import('./components/guest/GuestCVEditor'));
const AuthTest = React.lazy(() => import('./components/auth/AuthTest'));

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <div className="App">
            <React.Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route 
                  path={ROUTES.HOME} 
                  element={<LandingPage />} 
                />
                <Route 
                  path={ROUTES.LOGIN} 
                  element={
                    <PublicRoute>
                      <LoginForm />
                    </PublicRoute>
                  } 
                />
                <Route 
                  path={ROUTES.REGISTER} 
                  element={
                    <PublicRoute>
                      <RegisterForm />
                    </PublicRoute>
                  } 
                />
                <Route 
                  path="/forgot-password" 
                  element={
                    <PublicRoute>
                      <PasswordReset />
                    </PublicRoute>
                  } 
                />
                <Route 
                  path={ROUTES.DASHBOARD} 
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path={ROUTES.CV_EDITOR} 
                  element={
                    <ProtectedRoute>
                      <CVEditor />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/guest-editor/:cvId" 
                  element={<GuestCVEditor />} 
                />
                <Route 
                  path="/auth-test" 
                  element={<AuthTest />} 
                />
                <Route 
                  path="/debug" 
                  element={
                    <div style={{ padding: '2rem' }}>
                      <h2>Debug Page</h2>
                      <p>This page should be accessible without authentication.</p>
                    </div>
                  } 
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </React.Suspense>
          </div>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
