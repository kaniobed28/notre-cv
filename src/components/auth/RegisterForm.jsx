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
          message: 'Sign-in was cancelled. Please try again.'
        });
      } else if (error.message.includes('popup-blocked')) {
        setError('root', {
          type: 'manual',
          message: 'Popup was blocked. Please allow popups and try again.'
        });
      } else if (error.message.includes('account-exists-with-different-credential')) {
        setError('root', {
          type: 'manual',
          message: 'Please sign in with your original method (email/password).'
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

          {/* Divider */}
          <div className="auth-divider">
            <span>or</span>
          </div>

          {/* Google Sign Up Button */}
          <button
            type="button"
            className="btn btn-google btn-full"
            onClick={handleGoogleSignUp}
            disabled={isSubmitting || operationLoading || !acceptTerms}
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