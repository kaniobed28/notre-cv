import React, { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthOperations } from '../../hooks/useAuth';
import { storageService } from '../../services/firebase/storage';
import LoadingSpinner from '../common/LoadingSpinner';

const PersonalInfoSection = ({ personalInfo, onUpdate, isActive, onSelect }) => {
  const { user } = useAuthOperations();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    trigger,
    reset
  } = useForm({
    defaultValues: personalInfo || {
      fullName: '',
      email: '',
      phone: '',
      linkedin: '',
      portfolio: '',
      address: '',
      photoURL: '',
      professionalTitle: ''
    },
    mode: 'onChange'
  });

  const watchedValues = watch();

  // Reset form when personalInfo prop changes
  useEffect(() => {
    if (personalInfo) {
      reset(personalInfo);
    }
  }, [personalInfo, reset]);

  // Handle form changes and auto-update
  const handleFieldChange = async (fieldName, value) => {
    setValue(fieldName, value);
    
    // Update the CV data immediately for real-time preview
    const updatedInfo = {
      ...personalInfo,
      [fieldName]: value
    };
    onUpdate(updatedInfo);
    
    // Trigger validation for the field (async, doesn't block preview update)
    trigger(fieldName);
  };

  // Handle photo upload
  const handlePhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file || !user) return;

    try {
      setIsUploading(true);
      setUploadProgress(0);

      // Validate file
      storageService.validateImageFile(file);

      // Compress image if needed
      const compressedFile = await storageService.compressImage(file, 400, 0.8);

      // Upload to Firebase Storage
      const result = await storageService.uploadProfilePhoto(
        user.uid,
        compressedFile,
        (progress) => setUploadProgress(progress)
      );

      // Update personal info with new photo URL
      handleFieldChange('photoURL', result.url);
      
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error uploading photo:', error);
      
      // Show user-friendly error message
      const errorMessage = error.message || 'Failed to upload photo. Please try again.';
      alert(errorMessage);
      
      // Clear the file input on error
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  // Handle photo removal
  const handlePhotoRemove = async () => {
    if (!personalInfo?.photoURL) return;

    try {
      // Extract file path from URL if it's a Firebase Storage URL
      if (personalInfo.photoURL.includes('firebase')) {
        const urlParts = personalInfo.photoURL.split('/');
        const fileName = urlParts[urlParts.length - 1].split('?')[0];
        const filePath = `users/${user.uid}/photos/${fileName}`;
        
        await storageService.deleteFile(filePath);
      }

      handleFieldChange('photoURL', '');
    } catch (error) {
      console.error('Error removing photo:', error);
      // Continue with removal even if deletion fails
      handleFieldChange('photoURL', '');
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`personal-info-section ${isActive ? 'active' : ''}`} onClick={onSelect}>
      <div className="section-content">
        <form className="personal-info-form">
          {/* Photo Upload Section */}
          <div className="form-group photo-upload-group">
            <label className="form-label">Profile Photo</label>
            <div className="photo-upload-container">
              <div className="photo-preview">
                {personalInfo?.photoURL ? (
                  <img 
                    src={personalInfo.photoURL} 
                    alt="Profile" 
                    className="profile-photo"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                
                <div className={`photo-placeholder ${personalInfo?.photoURL ? 'hidden' : ''}`}>
                  <svg width="48" height="48" viewBox="0 0 48 48">
                    <path d="M24 4C13 4 4 13 4 24s9 20 20 20 20-9 20-20S35 4 24 4zm0 6c3.3 0 6 2.7 6 6s-2.7 6-6 6-6-2.7-6-6 2.7-6 6-6zm0 28c-5 0-9.4-2.5-12-6.3 0-4 8-6.2 12-6.2s12 2.2 12 6.2C33.4 35.5 29 38 24 38z" fill="currentColor"/>
                  </svg>
                  <span className="placeholder-text">Click to add photo</span>
                </div>
                
                {isUploading && (
                  <div className="upload-overlay">
                    <div className="upload-progress">
                      <div 
                        className="progress-bar"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <span className="upload-text">{Math.round(uploadProgress)}%</span>
                  </div>
                )}
              </div>
              
              <div className="photo-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={triggerFileInput}
                  disabled={isUploading}
                >
                  {isUploading ? 'Uploading...' : (personalInfo?.photoURL ? 'Change Photo' : 'Upload Photo')}
                </button>
                
                {personalInfo?.photoURL && !isUploading && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={handlePhotoRemove}
                  >
                    Remove
                  </button>
                )}
              </div>
              
              <div className="photo-help-text">
                <small>Supported formats: JPG, PNG, WebP. Max size: 5MB</small>
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="hidden-file-input"
                disabled={isUploading}
              />
            </div>
          </div>

          {/* Basic Information */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="fullName" className="form-label required">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                className={`form-input ${errors.fullName ? 'error' : ''}`}
                placeholder="Enter your full name"
                {...register('fullName')}
                onChange={(e) => handleFieldChange('fullName', e.target.value)}
              />
              {errors.fullName && (
                <span className="field-error">{errors.fullName.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="professionalTitle" className="form-label">
                Professional Title
              </label>
              <input
                id="professionalTitle"
                type="text"
                className="form-input"
                placeholder="e.g., Software Engineer, Marketing Manager"
                {...register('professionalTitle')}
                onChange={(e) => handleFieldChange('professionalTitle', e.target.value)}
              />
            </div>
          </div>

          {/* Contact Information */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="email" className="form-label required">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="your.email@example.com"
                {...register('email')}
                onChange={(e) => handleFieldChange('email', e.target.value)}
              />
              {errors.email && (
                <span className="field-error">{errors.email.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="phone" className="form-label">
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                className={`form-input ${errors.phone ? 'error' : ''}`}
                placeholder="+1 (555) 123-4567"
                {...register('phone')}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
              />
              {errors.phone && (
                <span className="field-error">{errors.phone.message}</span>
              )}
            </div>
          </div>

          {/* Online Presence */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="linkedin" className="form-label">
                LinkedIn Profile
              </label>
              <input
                id="linkedin"
                type="url"
                className={`form-input ${errors.linkedin ? 'error' : ''}`}
                placeholder="https://linkedin.com/in/yourprofile"
                {...register('linkedin')}
                onChange={(e) => handleFieldChange('linkedin', e.target.value)}
              />
              {errors.linkedin && (
                <span className="field-error">{errors.linkedin.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="portfolio" className="form-label">
                Portfolio/Website
              </label>
              <input
                id="portfolio"
                type="url"
                className={`form-input ${errors.portfolio ? 'error' : ''}`}
                placeholder="https://yourportfolio.com"
                {...register('portfolio')}
                onChange={(e) => handleFieldChange('portfolio', e.target.value)}
              />
              {errors.portfolio && (
                <span className="field-error">{errors.portfolio.message}</span>
              )}
            </div>
          </div>

          {/* Address */}
          <div className="form-group">
            <label htmlFor="address" className="form-label">
              Address
            </label>
            <textarea
              id="address"
              className={`form-textarea ${errors.address ? 'error' : ''}`}
              placeholder="City, State/Province, Country"
              rows="2"
              {...register('address')}
              onChange={(e) => handleFieldChange('address', e.target.value)}
            />
            {errors.address && (
              <span className="field-error">{errors.address.message}</span>
            )}
          </div>

          {/* Form Status */}
          <div className="form-status">
            {Object.keys(errors).length > 0 && (
              <div className="validation-summary">
                <svg width="16" height="16" viewBox="0 0 16 16" className="status-icon error">
                  <path d="M8 16A8 8 0 108 0a8 8 0 000 16zM7 3v6h2V3H7zm0 8v2h2v-2H7z" fill="currentColor"/>
                </svg>
                <span>Please fix the errors above</span>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default PersonalInfoSection;