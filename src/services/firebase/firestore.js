import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot
} from 'firebase/firestore';
import { db } from './config';

export const firestoreService = {
  // Users collection operations
  users: {
    // Create user document
    async create(userId, userData) {
      try {
        const userRef = doc(db, 'users', userId);
        
        // Check if document exists first
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          // Document exists, update it
          await updateDoc(userRef, {
            ...userData,
            updatedAt: serverTimestamp()
          });
        } else {
          // Document doesn't exist, create it using setDoc
          await setDoc(userRef, {
            ...userData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
        }
        
        return userRef;
      } catch (error) {
        console.error('Error creating/updating user document:', error);
        throw new Error(`Failed to create user: ${error.message}`);
      }
    },

    // Get user document
    async get(userId) {
      try {
        const userRef = doc(db, 'users', userId);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          return { id: userSnap.id, ...userSnap.data() };
        }
        return null;
      } catch (error) {
        throw new Error(`Failed to get user: ${error.message}`);
      }
    },

    // Update user document
    async update(userId, updates) {
      try {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
          ...updates,
          updatedAt: serverTimestamp()
        });
      } catch (error) {
        throw new Error(`Failed to update user: ${error.message}`);
      }
    },

    // Delete user document
    async delete(userId) {
      try {
        const userRef = doc(db, 'users', userId);
        await deleteDoc(userRef);
      } catch (error) {
        throw new Error(`Failed to delete user: ${error.message}`);
      }
    }
  },

  // CVs collection operations
  cvs: {
    // Create new CV
    async create(userId, cvData) {
      try {
        const cvsRef = collection(db, 'users', userId, 'cvs');
        const docRef = await addDoc(cvsRef, {
          ...cvData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          metadata: {
            version: 1,
            exportCount: 0,
            ...cvData.metadata
          }
        });
        return docRef.id;
      } catch (error) {
        throw new Error(`Failed to create CV: ${error.message}`);
      }
    },

    // Get single CV
    async get(userId, cvId) {
      try {
        const cvRef = doc(db, 'users', userId, 'cvs', cvId);
        const cvSnap = await getDoc(cvRef);
        
        if (cvSnap.exists()) {
          return { id: cvSnap.id, ...cvSnap.data() };
        }
        return null;
      } catch (error) {
        throw new Error(`Failed to get CV: ${error.message}`);
      }
    },

    // Get all CVs for user
    async getAll(userId) {
      try {
        const cvsRef = collection(db, 'users', userId, 'cvs');
        const q = query(cvsRef, orderBy('updatedAt', 'desc'));
        const querySnapshot = await getDocs(q);
        
        return querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      } catch (error) {
        throw new Error(`Failed to get CVs: ${error.message}`);
      }
    },

    // Update CV
    async update(userId, cvId, updates) {
      try {
        const cvRef = doc(db, 'users', userId, 'cvs', cvId);
        await updateDoc(cvRef, {
          ...updates,
          updatedAt: serverTimestamp(),
          'metadata.version': serverTimestamp() // Use server timestamp as version
        });
      } catch (error) {
        throw new Error(`Failed to update CV: ${error.message}`);
      }
    },

    // Delete CV
    async delete(userId, cvId) {
      try {
        const cvRef = doc(db, 'users', userId, 'cvs', cvId);
        await deleteDoc(cvRef);
      } catch (error) {
        throw new Error(`Failed to delete CV: ${error.message}`);
      }
    },

    // Duplicate CV
    async duplicate(userId, cvId, newTitle) {
      try {
        const originalCV = await this.get(userId, cvId);
        if (!originalCV) {
          throw new Error('Original CV not found');
        }

        // Remove id and timestamps from original data
        const { id, createdAt, updatedAt, ...cvData } = originalCV;
        
        // Create new CV with duplicated data
        const newCvId = await this.create(userId, {
          ...cvData,
          title: newTitle || `Copy of ${originalCV.title}`,
          metadata: {
            ...cvData.metadata,
            version: 1,
            exportCount: 0
          }
        });

        return newCvId;
      } catch (error) {
        throw new Error(`Failed to duplicate CV: ${error.message}`);
      }
    },

    // Listen to CV changes (real-time)
    onSnapshot(userId, cvId, callback) {
      const cvRef = doc(db, 'users', userId, 'cvs', cvId);
      return onSnapshot(cvRef, (doc) => {
        if (doc.exists()) {
          callback({ id: doc.id, ...doc.data() });
        } else {
          callback(null);
        }
      });
    },

    // Listen to all CVs changes (real-time)
    onSnapshotAll(userId, callback) {
      const cvsRef = collection(db, 'users', userId, 'cvs');
      const q = query(cvsRef, orderBy('updatedAt', 'desc'));
      
      return onSnapshot(q, (querySnapshot) => {
        const cvs = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        callback(cvs);
      });
    }
  }
};