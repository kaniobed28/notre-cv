import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  uploadBytesResumable,
  getMetadata
} from 'firebase/storage';
import { storage } from './config';

export const storageService = {
  // Upload profile photo
  async uploadProfilePhoto(userId, file, onProgress = null) {
    try {
      // Validate file
      this.validateImageFile(file);
      
      // Create reference
      const fileName = `profile_${Date.now()}_${file.name}`;
      const storageRef = ref(storage, `users/${userId}/photos/${fileName}`);
      
      if (onProgress) {
        // Upload with progress tracking
        const uploadTask = uploadBytesResumable(storageRef, file);
        
        return new Promise((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              onProgress(progress);
            },
            (error) => {
              reject(this.handleStorageError(error));
            },
            async () => {
              try {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                resolve({
                  url: downloadURL,
                  path: uploadTask.snapshot.ref.fullPath,
                  name: fileName
                });
              } catch (error) {
                reject(this.handleStorageError(error));
              }
            }
          );
        });
      } else {
        // Simple upload
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        return {
          url: downloadURL,
          path: snapshot.ref.fullPath,
          name: fileName
        };
      }
    } catch (error) {
      throw this.handleStorageError(error);
    }
  },

  // Delete file
  async deleteFile(filePath) {
    try {
      const fileRef = ref(storage, filePath);
      await deleteObject(fileRef);
    } catch (error) {
      // If file doesn't exist, don't throw error
      if (error.code !== 'storage/object-not-found') {
        throw this.handleStorageError(error);
      }
    }
  },

  // Get file metadata
  async getFileMetadata(filePath) {
    try {
      const fileRef = ref(storage, filePath);
      const metadata = await getMetadata(fileRef);
      return metadata;
    } catch (error) {
      throw this.handleStorageError(error);
    }
  },

  // Get download URL
  async getDownloadURL(filePath) {
    try {
      const fileRef = ref(storage, filePath);
      const url = await getDownloadURL(fileRef);
      return url;
    } catch (error) {
      throw this.handleStorageError(error);
    }
  },

  // Validate image file
  validateImageFile(file) {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    
    if (!file) {
      throw new Error('No file provided');
    }
    
    if (file.size > maxSize) {
      throw new Error('File size must be less than 5MB');
    }
    
    if (!allowedTypes.includes(file.type)) {
      throw new Error('File must be a JPEG, PNG, or WebP image');
    }
    
    return true;
  },

  // Compress image (basic client-side compression)
  async compressImage(file, maxWidth = 800, quality = 0.8) {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        // Set canvas dimensions
        canvas.width = width;
        canvas.height = height;
        
        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            resolve(new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now()
            }));
          },
          file.type,
          quality
        );
      };
      
      img.src = URL.createObjectURL(file);
    });
  },

  // Handle storage errors
  handleStorageError(error) {
    const errorMessages = {
      'storage/unauthorized': 'You do not have permission to access this file.',
      'storage/canceled': 'Upload was canceled.',
      'storage/unknown': 'An unknown error occurred.',
      'storage/object-not-found': 'File not found.',
      'storage/bucket-not-found': 'Storage bucket not found.',
      'storage/project-not-found': 'Project not found.',
      'storage/quota-exceeded': 'Storage quota exceeded.',
      'storage/unauthenticated': 'Please log in to upload files.',
      'storage/retry-limit-exceeded': 'Upload failed after multiple retries.',
      'storage/invalid-checksum': 'File upload failed due to checksum mismatch.',
      'storage/canceled': 'Upload was canceled.'
    };

    return new Error(errorMessages[error.code] || error.message);
  }
};