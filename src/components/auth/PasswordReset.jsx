import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useAuthOperations } from '../../hooks/useAuth';
import { passwordResetSchema } from '../../utils/validation';
import { ROUTES } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';

const PasswordReset = () => {
  const { sendPasswordReset, operationLoading, operationError, clearOperationError } = useAuthOperations();
  const [emailSent, setEmailSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Clear errors when component mounts
  useEffect(() => {
    clearOperationError();
  }, [clearOperationError]);

  // Countdown timer for resend button
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
    getValues
  } = useForm({
    resolver: yupResolver(passwordResetSchema),
    defaultValues: {
      email: ''
    }
  });

  const onSubmit = async (data) => {
    try {
      clearErrors();
      clearOperationError();
      
      await sendPasswordReset(data.email);
      
      setEmailSent(true);
      setCountdown(60); // 60 second cooldown
    } catch (error) {
      if (error.message.includes('user-not-found')) {
        setError('email', {
          type: 'manual',
          message: 'No account found with this email address.'
        });
      } else if (error.message.includes('too-many-requests')) {
        setError('root', {
          type: 'manual',
          message: 'Too many requests. Please wait before trying again.'
        });
      } else {
        setError('root', {
          type: 'manual',
          message: error.message
        });
      }
    }
  };

  const handleResendEmail = async () => {
    if (countdown > 0) return;
    
    const email = getValues('email');
    if (!email) return;
    
    try {
      clearOperationError();
      await sendPasswordReset(email);
      setCountdown(60);
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: error.message
      });
    }
  };

  if (operationLoading || isSubmitting) {
    return <LoadingSpinner fullScreen message="Sending reset email..." />;
  }

  return (
    <div className="auth-container">
      <div className="auth-form">
        <div className="auth-header">
          <h1>Reset Password</h1>
          <p>
            {emailSent 
              ? 'Check your email for reset instructions'
              : 'Enter your email to receive password reset instructions'
            }
          </p>
        </div>

        {emailSent ? (
          <div className="password-reset-success">
            <div className="success-icon">✅</div>
            <h3>Email Sent!</h3>
            <p>
              We've sent password reset instructions to <strong>{getValues('email')}</strong>
            </p>
            <p className="reset-instructions">
              Please check your email and follow the instructions to reset your password. 
              The link will expire in 1 hour.
            </p>
            
            <div className="reset-actions">
              <button
                type="button"
                className={`btn btn-secondary ${countdown > 0 ? 'disabled' : ''}`}
                onClick={handleResendEmail}
                disabled={countdown > 0 || operationLoading}
              >
                {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Email'}
              </button>
              
              <Link to={ROUTES.LOGIN} className="btn btn-primary">
                Back to Sign In
              </Link>
            </div>

            <div className="email-tips">
              <h4>Didn't receive the email?</h4>
              <ul>
                <li>Check your spam or junk folder</li>
                <li>Make sure you entered the correct email address</li>
                <li>Wait a few minutes for the email to arrive</li>
              </ul>
            </div>
          </div>
        ) : (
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
                placeholder="Enter your email address"
                {...register('email')}
                autoComplete="email"
                autoFocus
              />
              {errors.email && (
                <span className="field-error">{errors.email.message}</span>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={isSubmitting || operationLoading}
            >
              {isSubmitting || operationLoading ? 'Sending...' : 'Send Reset Email'}
            </button>
          </form>
        )}

        {/* Back to Sign In Link */}
        <div className="auth-footer">
          <p>
            Remember your password?{' '}
            <Link to={ROUTES.LOGIN} className="auth-link">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PasswordReset;