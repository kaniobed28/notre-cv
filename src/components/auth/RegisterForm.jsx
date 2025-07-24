import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useAuthOperations } from '../../hooks/useAuth';
import { registerSchema } from '../../utils/validation';
import { ROUTES } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';

const RegisterForm = () => {
  const navigate = useNavigate();
  const { signUpWithEmail, signUpWithGoogle, user, operationLoading, operationError, clearOperationError } = useAuthOperations();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      navigate(ROUTES.DASHBOARD, { replace: true });
    }
  }, [user, navigate]);

  // Clear errors when component mounts
  useEffect(() => {
    clearOperationError();
  }, [clearOperationError]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
    watch
  } = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
      confirmPassword: ''
    }
  });

  const password = watch('password');

  const onSubmit = async (data) => {
    try {
      clearErrors();
      clearOperationError();

      if (!acceptTerms) {
        setError('root', {
          type: 'manual',
          message: 'Please accept the Terms of Service and Privacy Policy to continue.'
        });
        return;
      }
      
      await signUpWithEmail(data.email, data.password, data.displayName);
      
      // Navigation will be handled by the useEffect above
    } catch (error) {
      // Handle specific error cases
      if (error.message.includes('email-already-in-use')) {
        setError('email', {
          type: 'manual',
          message: 'An account with this email already exists.'
        });
      } else if (error.message.includes('weak-password')) {
        setError('password', {
          type: 'manual',
          message: 'Password is too weak. Please choose a stronger password.'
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

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  // Password strength indicator
  const getPasswordStrength = (password) => {
    if (!password) return { strength: 0, label: '' };
    
    let strength = 0;
    const checks = [
      password.length >= 8,
      /[a-z]/.test(password),
      /[A-Z]/.test(password),
      /\d/.test(password),
      /[!@#$%^&*(),.?":{}|<>]/.test(password)
    ];
    
    strength = checks.filter(Boolean).length;
    
    const labels = ['', 'Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const colors = ['', '#ef4444', '#f97316', '#eab308', '#22c55e', '#16a34a'];
    
    return {
      strength,
      label: labels[strength],
      color: colors[strength]
    };
  };

  const handleGoogleSignUp = async () => {
    try {
      clearErrors();
      clearOperationError();

      if (!acceptTerms) {
        setError('root', {
          type: 'manual',
          message: 'Please accept the Terms of Service and Privacy Policy to continue.'
        });
        return;
      }
      
      await signUpWithGoogle();
      
      // Navigation will be handled by the useEffect above
    } catch (error) {
      // Handle specific Google auth errors
      if (error.message.includes('popup-closed-by-user')) {
        setError('root', {
          type: 'manual',
          message: 'Sign-up was cancelled. Please try again.'
        });
      } else if (error.message.includes('popup-blocked')) {
        setError('root', {
          type: 'manual',
          message: 'Popup was blocked. Please allow popups and try again.'
        });
      } else if (error.message.includes('account-exists-with-different-credential')) {
        setError('root', {
          type: 'manual',
          message: 'An account already exists with this email. Please sign in instead.'
        });
      } else {
        setError('root', {
          type: 'manual',
          message: error.message
        });
      }
    }
  };

  const passwordStrength = getPasswordStrength(password);

  if (operationLoading || isSubmitting) {
    return <LoadingSpinner fullScreen message="Creating your account..." />;
  }

  return (
    <div className="auth-container">
      <div className="auth-form">
        <div className="auth-header">
          <h1>Create Account</h1>
          <p>Join CV Creator and build professional resumes</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form-content">
          {/* Display general errors */}
          {(errors.root || operationError) && (
            <div className="error-message">
              {errors.root?.message || operationError}
            </div>
          )}

          {/* Full Name Field */}
          <div className="form-group">
            <label htmlFor="displayName" className="form-label">
              Full Name
            </label>
            <input
              id="displayName"
              type="text"
              className={`form-input ${errors.displayName ? 'error' : ''}`}
              placeholder="Enter your full name"
              {...register('displayName')}
              autoComplete="name"
            />
            {errors.displayName && (
              <span className="field-error">{errors.displayName.message}</span>
            )}
          </div>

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
                placeholder="Create a strong password"
                {...register('password')}
                autoComplete="new-password"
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
            
            {/* Password Strength Indicator */}
            {password && (
              <div className="password-strength">
                <div className="strength-bar">
                  <div 
                    className="strength-fill"
                    style={{
                      width: `${(passwordStrength.strength / 5) * 100}%`,
                      backgroundColor: passwordStrength.color
                    }}
                  />
                </div>
                <span 
                  className="strength-label"
                  style={{ color: passwordStrength.color }}
                >
                  {passwordStrength.label}
                </span>
              </div>
            )}
            
            {errors.password && (
              <span className="field-error">{errors.password.message}</span>
            )}
          </div>

          {/* Confirm Password Field */}
          <div className="form-group">
            <label htmlFor="confirmPassword" className="form-label">
              Confirm Password
            </label>
            <div className="password-input-container">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                placeholder="Confirm your password"
                {...register('confirmPassword')}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={toggleConfirmPasswordVisibility}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className="field-error">{errors.confirmPassword.message}</span>
            )}
          </div>

          {/* Terms and Conditions */}
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
              />
              <span className="checkbox-text">
                I agree to the{' '}
                <Link to="/terms" className="terms-link" target="_blank">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="terms-link" target="_blank">
                  Privacy Policy
                </Link>
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isSubmitting || operationLoading || !acceptTerms}
          >
            {isSubmitting || operationLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Divider */}
        <div className="auth-divider">
          <span className="divider-line"></span>
          <span className="divider-text">or</span>
          <span className="divider-line"></span>
        </div>

        {/* Google Sign Up */}
        <button
          type="button"
          className="btn btn-google btn-full"
          onClick={handleGoogleSignUp}
          disabled={operationLoading || !acceptTerms}
        >
          <svg className="google-icon" width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          {operationLoading ? 'Creating Account...' : 'Continue with Google'}
        </button>

        {/* Sign In Link */}
        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <Link to={ROUTES.LOGIN} className="auth-link">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;