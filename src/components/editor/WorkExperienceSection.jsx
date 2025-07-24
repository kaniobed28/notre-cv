import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { formatDateForInput, parseDateFromInput } from '../../utils/dateHelpers';
import { createWorkExperience } from '../../types';

const WorkExperienceSection = ({ section, onUpdate, isActive }) => {
  const [expandedItems, setExpandedItems] = useState(new Set([0])); // First item expanded by default

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm({
    defaultValues: {
      experiences: section.data && section.data.length > 0 
        ? section.data 
        : [createWorkExperience()]
    },
    mode: 'onChange'
  });

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'experiences'
  });

  const watchedExperiences = watch('experiences');

  // Reset form when section data changes
  useEffect(() => {
    const experiences = section.data && section.data.length > 0 
      ? section.data 
      : [createWorkExperience()];
    reset({ experiences });
  }, [section.data, reset]);

  // Handle form changes and auto-update
  const handleUpdate = (data) => {
    onUpdate(data.experiences);
  };

  // Add new work experience
  const addExperience = () => {
    const newExperience = createWorkExperience();
    append(newExperience);
    setExpandedItems(prev => new Set([...prev, fields.length]));
  };

  // Remove work experience
  const removeExperience = (index) => {
    if (fields.length === 1) return; // Keep at least one
    remove(index);
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(index);
      return newSet;
    });
  };

  // Toggle expanded state
  const toggleExpanded = (index) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  // Handle current role toggle
  const handleCurrentRoleToggle = (index, isCurrent) => {
    setValue(`experiences.${index}.isCurrent`, isCurrent);
    if (isCurrent) {
      setValue(`experiences.${index}.endDate`, null);
    }
    handleUpdate({ experiences: watchedExperiences });
  };

  // Handle responsibility changes
  const handleResponsibilityChange = (expIndex, respIndex, value) => {
    const currentResponsibilities = watchedExperiences[expIndex]?.responsibilities || [];
    const newResponsibilities = [...currentResponsibilities];
    newResponsibilities[respIndex] = value;
    
    setValue(`experiences.${expIndex}.responsibilities`, newResponsibilities);
    handleUpdate({ experiences: watchedExperiences });
  };

  // Add new responsibility
  const addResponsibility = (expIndex) => {
    const currentResponsibilities = watchedExperiences[expIndex]?.responsibilities || [];
    const newResponsibilities = [...currentResponsibilities, ''];
    
    setValue(`experiences.${expIndex}.responsibilities`, newResponsibilities);
    handleUpdate({ experiences: watchedExperiences });
  };

  // Remove responsibility
  const removeResponsibility = (expIndex, respIndex) => {
    const currentResponsibilities = watchedExperiences[expIndex]?.responsibilities || [];
    const newResponsibilities = currentResponsibilities.filter((_, index) => index !== respIndex);
    
    setValue(`experiences.${expIndex}.responsibilities`, newResponsibilities);
    handleUpdate({ experiences: watchedExperiences });
  };

  if (!isActive) {
    return (
      <div className="section-summary">
        <p>{fields.length} work experience{fields.length !== 1 ? 's' : ''} added</p>
      </div>
    );
  }

  return (
    <div className="work-experience-section">
      <form onChange={handleSubmit(handleUpdate)}>
        <div className="experiences-list">
          {fields.map((field, index) => {
            const isExpanded = expandedItems.has(index);
            const experience = watchedExperiences[index] || {};
            
            return (
              <div key={field.id} className={`experience-item ${isExpanded ? 'expanded' : ''}`}>
                <div className="experience-header" onClick={() => toggleExpanded(index)}>
                  <div className="experience-summary">
                    <h4 className="experience-title">
                      {experience.jobTitle || 'Job Title'} 
                      {experience.company && ` at ${experience.company}`}
                    </h4>
                    <p className="experience-dates">
                      {experience.startDate && formatDateForInput(experience.startDate)}
                      {experience.endDate && ` - ${formatDateForInput(experience.endDate)}`}
                      {experience.isCurrent && ' - Present'}
                    </p>
                  </div>
                  
                  <div className="experience-actions">
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeExperience(index);
                      }}
                      disabled={fields.length === 1}
                      title="Remove experience"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16">
                        <path d="M6 2a1 1 0 00-1 1v1H3a1 1 0 000 2h1v7a2 2 0 002 2h4a2 2 0 002-2V6h1a1 1 0 100-2h-2V3a1 1 0 00-1-1H6z" fill="currentColor"/>
                      </svg>
                    </button>
                    
                    <button
                      type="button"
                      className="btn-icon expand-toggle"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpanded(index);
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16">
                        <path d={isExpanded ? "M4 6l4-4 4 4" : "M4 6l4 4 4-4"} stroke="currentColor" strokeWidth="2" fill="none"/>
                      </svg>
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="experience-form">
                    {/* Job Title and Company */}
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label required">Job Title</label>
                        <input
                          type="text"
                          className={`form-input ${errors.experiences?.[index]?.jobTitle ? 'error' : ''}`}
                          placeholder="Software Engineer"
                          {...register(`experiences.${index}.jobTitle`)}
                          onChange={(e) => {
                            setValue(`experiences.${index}.jobTitle`, e.target.value);
                            handleUpdate({ experiences: watchedExperiences });
                          }}
                        />
                        {errors.experiences?.[index]?.jobTitle && (
                          <span className="field-error">{errors.experiences[index].jobTitle.message}</span>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label required">Company</label>
                        <input
                          type="text"
                          className={`form-input ${errors.experiences?.[index]?.company ? 'error' : ''}`}
                          placeholder="Company Name"
                          {...register(`experiences.${index}.company`)}
                          onChange={(e) => {
                            setValue(`experiences.${index}.company`, e.target.value);
                            handleUpdate({ experiences: watchedExperiences });
                          }}
                        />
                        {errors.experiences?.[index]?.company && (
                          <span className="field-error">{errors.experiences[index].company.message}</span>
                        )}
                      </div>
                    </div>

                    {/* Location */}
                    <div className="form-group">
                      <label className="form-label">Location</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="City, State/Country"
                        {...register(`experiences.${index}.location`)}
                        onChange={(e) => {
                          setValue(`experiences.${index}.location`, e.target.value);
                          handleUpdate({ experiences: watchedExperiences });
                        }}
                      />
                    </div>

                    {/* Dates */}
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label required">Start Date</label>
                        <input
                          type="month"
                          className={`form-input ${errors.experiences?.[index]?.startDate ? 'error' : ''}`}
                          value={formatDateForInput(experience.startDate) || ''}
                          onChange={(e) => {
                            const newDate = parseDateFromInput(e.target.value);
                            setValue(`experiences.${index}.startDate`, newDate);
                            handleUpdate({ experiences: watchedExperiences });
                          }}
                        />
                        {errors.experiences?.[index]?.startDate && (
                          <span className="field-error">{errors.experiences[index].startDate.message}</span>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label">End Date</label>
                        <input
                          type="month"
                          className={`form-input ${errors.experiences?.[index]?.endDate ? 'error' : ''}`}
                          value={experience.isCurrent ? '' : (formatDateForInput(experience.endDate) || '')}
                          disabled={experience.isCurrent}
                          onChange={(e) => {
                            const newDate = parseDateFromInput(e.target.value);
                            setValue(`experiences.${index}.endDate`, newDate);
                            handleUpdate({ experiences: watchedExperiences });
                          }}
                        />
                        {errors.experiences?.[index]?.endDate && (
                          <span className="field-error">{errors.experiences[index].endDate.message}</span>
                        )}
                      </div>
                    </div>

                    {/* Current Role Checkbox */}
                    <div className="form-group">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={experience.isCurrent || false}
                          onChange={(e) => handleCurrentRoleToggle(index, e.target.checked)}
                        />
                        <span className="checkbox-text">I currently work here</span>
                      </label>
                    </div>

                    {/* Responsibilities */}
                    <div className="form-group">
                      <label className="form-label">Responsibilities & Achievements</label>
                      <div className="responsibilities-list">
                        {(experience.responsibilities || ['']).map((responsibility, respIndex) => (
                          <div key={respIndex} className="responsibility-item">
                            <textarea
                              className="form-textarea"
                              placeholder="Describe your key responsibilities and achievements..."
                              value={responsibility}
                              onChange={(e) => handleResponsibilityChange(index, respIndex, e.target.value)}
                              rows="2"
                            />
                            <button
                              type="button"
                              className="btn-icon remove-responsibility"
                              onClick={() => removeResponsibility(index, respIndex)}
                              disabled={(experience.responsibilities || []).length === 1}
                            >
                              <svg width="16" height="16" viewBox="0 0 16 16">
                                <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="2"/>
                              </svg>
                            </button>
                          </div>
                        ))}
                        
                        <button
                          type="button"
                          className="btn btn-outline btn-sm add-responsibility"
                          onClick={() => addResponsibility(index)}
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16">
                            <path d="M8 4v8M4 8h8" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          Add Responsibility
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="btn btn-secondary add-experience"
          onClick={addExperience}
        >
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M8 4v8M4 8h8" stroke="currentColor" strokeWidth="2"/>
          </svg>
          Add Work Experience
        </button>
      </form>
    </div>
  );
};

export default WorkExperienceSection;