import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ROUTES } from '../../utils/constants';
import LoadingSpinner from './LoadingSpinner';

const PublicRoute = ({ children, redirectIfAuthenticated = true }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return <LoadingSpinner fullScreen message="Loading..." />;
  }

  // If user is authenticated and this route should redirect authenticated users
  if (user && redirectIfAuthenticated) {
    // Redirect to the page they were trying to access or dashboard
    const from = location.state?.from?.pathname || ROUTES.DASHBOARD;
    return <Navigate to={from} replace />;
  }

  // Render the public component
  return children;
};

export default PublicRoute;