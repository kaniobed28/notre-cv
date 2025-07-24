import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthOperations } from '../../hooks/useAuth';
import { useCV } from '../../hooks/useCV';
import { useGuestMode } from '../../hooks/useGuestMode';
import { ROUTES } from '../../utils/constants';
import Header from '../common/Header';
import LoadingSpinner from '../common/LoadingSpinner';
import CVList from './CVList';
import CreateCVModal from './CreateCVModal';
import MigrationPrompt from '../common/MigrationPrompt';
import ErrorBoundary from '../common/ErrorBoundary';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, getUserDisplayName } = useAuthOperations();
  const { cvs, loading, error, loadAllCVs, createCV, deleteCV, duplicateCV, clearError } = useCV();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  // Load CVs on component mount
  useEffect(() => {
    if (user) {
      loadAllCVs({ sortBy, sortOrder });
    }
  }, [user, loadAllCVs, sortBy, sortOrder]);

  // Clear errors when component mounts
  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleCreateCV = async (cvData) => {
    try {
      const newCV = await createCV(cvData);
      setShowCreateModal(false);
      
      // Navigate to the new CV editor
      navigate(ROUTES.CV_EDITOR.replace(':cvId', newCV.id));
    } catch (error) {
      console.error('Error creating CV:', error);
      // Error is handled by the useCV hook
    }
  };

  const handleEditCV = (cvId) => {
    navigate(ROUTES.CV_EDITOR.replace(':cvId', cvId));
  };

  const handleDeleteCV = async (cvId) => {
    if (window.confirm('Are you sure you want to delete this CV? This action cannot be undone.')) {
      try {
        await deleteCV(cvId);
      } catch (error) {
        console.error('Error deleting CV:', error);
        // Error is handled by the useCV hook
      }
    }
  };

  const handleDuplicateCV = async (cvId, currentTitle) => {
    try {
      const newTitle = `Copy of ${currentTitle}`;
      await duplicateCV(cvId, newTitle);
    } catch (error) {
      console.error('Error duplicating CV:', error);
      // Error is handled by the useCV hook
    }
  };

  const handleSortChange = (newSortBy) => {
    if (newSortBy === sortBy) {
      // Toggle sort order if same field
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
  };

  // Filter CVs based on search term
  const filteredCVs = cvs.filter(cv => 
    cv.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cv.personalInfo?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading && cvs.length === 0) {
    return (
      <div className="dashboard-layout">
        <Header />
        <LoadingSpinner fullScreen message="Loading your CVs..." />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="dashboard-layout">
        <Header />
        
        <main className="dashboard-main">
          <div className="dashboard-container">
            {/* Welcome Section */}
            <div className="dashboard-welcome">
              <div className="welcome-content">
                <h1 className="welcome-title">
                  {getGreeting()}, {getUserDisplayName()}!
                </h1>
                <p className="welcome-subtitle">
                  Ready to create your next professional CV?
                </p>
              </div>
              
              <button 
                className="btn btn-primary btn-create-cv"
                onClick={() => setShowCreateModal(true)}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" className="btn-icon">
                  <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Create New CV
              </button>
            </div>

            {/* Error Display */}
            {error && (
              <div className="error-banner">
                <div className="error-content">
                  <svg width="20" height="20" viewBox="0 0 20 20" className="error-icon">
                    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" fill="currentColor"/>
                  </svg>
                  <span>{error}</span>
                </div>
                <button 
                  className="error-dismiss"
                  onClick={clearError}
                  aria-label="Dismiss error"
                >
                  ×
                </button>
              </div>
            )}

            {/* CV Management Section */}
            <div className="dashboard-content">
              {cvs.length > 0 ? (
                <>
                  {/* Controls */}
                  <div className="dashboard-controls">
                    <div className="controls-left">
                      <div className="search-container">
                        <svg width="20" height="20" viewBox="0 0 20 20" className="search-icon">
                          <path d="M9 2a7 7 0 104.391 12.452l3.329 3.328a1 1 0 001.414-1.414l-3.328-3.329A7 7 0 009 2zM4 9a5 5 0 1110 0A5 5 0 014 9z" fill="currentColor"/>
                        </svg>
                        <input
                          type="text"
                          placeholder="Search CVs..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="search-input"
                        />
                      </div>
                    </div>

                    <div className="controls-right">
                      {/* Sort Controls */}
                      <div className="sort-controls">
                        <label className="sort-label">Sort by:</label>
                        <select 
                          value={`${sortBy}-${sortOrder}`}
                          onChange={(e) => {
                            const [field, order] = e.target.value.split('-');
                            setSortBy(field);
                            setSortOrder(order);
                          }}
                          className="sort-select"
                        >
                          <option value="updatedAt-desc">Last Modified</option>
                          <option value="createdAt-desc">Date Created</option>
                          <option value="title-asc">Title A-Z</option>
                          <option value="title-desc">Title Z-A</option>
                        </select>
                      </div>

                      {/* View Mode Toggle */}
                      <div className="view-toggle">
                        <button
                          className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                          onClick={() => setViewMode('grid')}
                          aria-label="Grid view"
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16">
                            <path d="M1 1h6v6H1V1zM9 1h6v6H9V1zM1 9h6v6H1V9zM9 9h6v6H9V9z" fill="currentColor"/>
                          </svg>
                        </button>
                        <button
                          className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                          onClick={() => setViewMode('list')}
                          aria-label="List view"
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16">
                            <path d="M1 3h14v2H1V3zM1 7h14v2H1V7zM1 11h14v2H1v-2z" fill="currentColor"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* CV List */}
                  <CVList
                    cvs={filteredCVs}
                    viewMode={viewMode}
                    onEdit={handleEditCV}
                    onDelete={handleDeleteCV}
                    onDuplicate={handleDuplicateCV}
                    loading={loading}
                  />
                </>
              ) : (
                /* Empty State */
                <div className="empty-state">
                  <div className="empty-icon">📄</div>
                  <h2 className="empty-title">No CVs yet</h2>
                  <p className="empty-description">
                    Create your first professional CV to get started
                  </p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => setShowCreateModal(true)}
                  >
                    Create Your First CV
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Create CV Modal */}
        {showCreateModal && (
          <CreateCVModal
            onClose={() => setShowCreateModal(false)}
            onCreate={handleCreateCV}
          />
        )}
      </div>
    </ErrorBoundary>
  );
};

export default Dashboard;