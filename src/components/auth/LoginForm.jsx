import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useAuthOperations } from '../../hooks/useAuth';
import { loginSchema } from '../../utils/validation';
import { ROUTES } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';

const LoginForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signInWithEmail, signInWithGoogle, user, operationLoading, operationError, clearOperationError } = useAuthOperations();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    console.log('LoginForm: user state changed', { user, loading: operationLoading });
    if (user) {
      const from = location.state?.from?.pathname || ROUTES.DASHBOARD;
      console.log('LoginForm: Redirecting to', from);
      navigate(from, { replace: true });
    }
  }, [user, navigate, location, operationLoading]);

  // Clear errors when component mounts
  useEffect(() => {
    clearOperationError();
  }, [clearOperationError]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data) => {
    try {
      console.log('LoginForm: Starting login with', data.email);
      clearErrors();
      clearOperationError();
      
      const result = await signInWithEmail(data.email, data.password);
      console.log('LoginForm: Login successful', result);
      
      // Navigation will be handled by the useEffect above
    } catch (error) {
      console.log('LoginForm: Login error', error);
      // Handle specific error cases
      if (error.message.includes('user-not-found') || error.message.includes('wrong-password')) {
        setError('root', {
          type: 'manual',
          message: 'Invalid email or password. Please try again.'
        });
      } else if (error.message.includes('too-many-requests')) {
        setError('root', {
          type: 'manual',
          message: 'Too many failed attempts. Please try again later.'
        });
      } else {
        setError('root', {
          type: 'manual',
          message: error.message
        });
      }
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      clearErrors();
      clearOperationError();
      
      await signInWithGoogle();
      
      // Navigation will be handled by the useEffect above
    } catch (error) {
      // Handle specific Google auth errors
      if (error.message.includes('popup-closed-by-user')) {
        setError('root', {
          type: 'manual',
          message: 'Sign-in was cancelled. Please try again.'
        });
      } else if (error.message.includes('popup-blocked')) {
        setError('root', {
          type: 'manual',
          message: 'Popup was blocked. Please allow popups and try again.'
        });
      } else {
        setError('root', {
          type: 'manual',
          message: error.message
        });
      }
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  if (operationLoading || isSubmitting) {
    return <LoadingSpinner fullScreen message="Signing you in..." />;
  }

  return (
    <div className="auth-container">
      <div className="auth-form">
        <div className="auth-header">
          <h1>Welcome Back</h1>
          <p>Sign in to your CV Creator account</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form-content">
          {/* Display general errors */}
          {(errors.root || operationError) && (
            <div className="error-message">
              {errors.root?.message || operationError}
            </div>
          )}

          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="Enter your email"
              {...register('email')}
              autoComplete="email"
            />
            {errors.email && (
              <span className="field-error">{errors.email.message}</span>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <div className="password-input-container">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="Enter your password"
                {...register('password')}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={togglePasswordVisibility}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.password && (
              <span className="field-error">{errors.password.message}</span>
            )}
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="form-options">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span className="checkbox-text">Remember me</span>
            </label>
            <Link to="/forgot-password" className="forgot-password-link">
              Forgot password?
            </Link>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isSubmitting || operationLoading}
          >
            {isSubmitting || operationLoading ? 'Signing In...' : 'Sign In'}
          </button>

          {/* Divider */}
          <div className="auth-divider">
            <span>or</span>
          </div>

          {/* Google Sign In Button */}
          <button
            type="button"
            className="btn btn-google btn-full"
            onClick={handleGoogleSignIn}
            disabled={isSubmitting || operationLoading}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" className="google-icon">
              <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/>
              <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2.04a4.8 4.8 0 0 1-2.7.75 4.8 4.8 0 0 1-4.52-3.36H1.83v2.07A8 8 0 0 0 8.98 17z"/>
              <path fill="#FBBC05" d="M4.46 10.41a4.8 4.8 0 0 1 0-3.06V5.28H1.83a8 8 0 0 0 0 7.17l2.63-2.04z"/>
              <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 8.98 1a8 8 0 0 0-7.15 4.28l2.63 2.04c.64-1.9 2.4-3.14 4.52-3.14z"/>
            </svg>
            Continue with Google
          </button>
        </form>



        {/* Sign Up Link */}
        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <Link to={ROUTES.REGISTER} className="auth-link">
              Sign up here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;