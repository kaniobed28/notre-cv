import React from 'react';
import CVCard from './CVCard';
import LoadingSpinner from '../common/LoadingSpinner';

const CVList = ({ 
  cvs, 
  viewMode = 'grid', 
  onEdit, 
  onDelete, 
  onDuplicate, 
  loading = false 
}) => {
  if (loading) {
    return (
      <div className="cv-list-loading">
        <LoadingSpinner message="Loading CVs..." />
      </div>
    );
  }

  if (!cvs || cvs.length === 0) {
    return (
      <div className="cv-list-empty">
        <p>No CVs found matching your search criteria.</p>
      </div>
    );
  }

  return (
    <div className={`cv-list cv-list-${viewMode}`}>
      {cvs.map((cv) => (
        <CVCard
          key={cv.id}
          cv={cv}
          viewMode={viewMode}
          onEdit={() => onEdit(cv.id)}
          onDelete={() => onDelete(cv.id)}
          onDuplicate={() => onDuplicate(cv.id, cv.title)}
        />
      ))}
    </div>
  );
};

export default CVList;