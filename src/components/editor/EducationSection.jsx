import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { formatDateForInput, parseDateFromInput } from '../../utils/dateHelpers';
import { createEducation } from '../../types';

const EducationSection = ({ section, onUpdate, isActive }) => {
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
      education: section.data && section.data.length > 0 
        ? section.data 
        : [createEducation()]
    },
    mode: 'onChange'
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'education'
  });

  const watchedEducation = watch('education');

  // Reset form when section data changes
  useEffect(() => {
    const education = section.data && section.data.length > 0 
      ? section.data 
      : [createEducation()];
    reset({ education });
  }, [section.data, reset]);

  // Handle form changes and auto-update
  const handleUpdate = (data) => {
    onUpdate(data.education);
  };

  // Add new education
  const addEducation = () => {
    const newEducation = createEducation();
    append(newEducation);
    setExpandedItems(prev => new Set([...prev, fields.length]));
  };

  // Remove education
  const removeEducation = (index) => {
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

  // Handle honors changes
  const handleHonorsChange = (eduIndex, honorIndex, value) => {
    const currentHonors = watchedEducation[eduIndex]?.honors || [];
    const newHonors = [...currentHonors];
    newHonors[honorIndex] = value;
    
    setValue(`education.${eduIndex}.honors`, newHonors);
    handleUpdate({ education: watchedEducation });
  };

  // Add new honor
  const addHonor = (eduIndex) => {
    const currentHonors = watchedEducation[eduIndex]?.honors || [];
    const newHonors = [...currentHonors, ''];
    
    setValue(`education.${eduIndex}.honors`, newHonors);
    handleUpdate({ education: watchedEducation });
  };

  // Remove honor
  const removeHonor = (eduIndex, honorIndex) => {
    const currentHonors = watchedEducation[eduIndex]?.honors || [];
    const newHonors = currentHonors.filter((_, index) => index !== honorIndex);
    
    setValue(`education.${eduIndex}.honors`, newHonors);
    handleUpdate({ education: watchedEducation });
  };

  if (!isActive) {
    return (
      <div className="section-summary">
        <p>{fields.length} education entr{fields.length !== 1 ? 'ies' : 'y'} added</p>
      </div>
    );
  }

  return (
    <div className="education-section">
      <form onChange={handleSubmit(handleUpdate)}>
        <div className="education-list">
          {fields.map((field, index) => {
            const isExpanded = expandedItems.has(index);
            const education = watchedEducation[index] || {};
            
            return (
              <div key={field.id} className={`education-item ${isExpanded ? 'expanded' : ''}`}>
                <div className="education-header" onClick={() => toggleExpanded(index)}>
                  <div className="education-summary">
                    <h4 className="education-title">
                      {education.degree || 'Degree'} 
                      {education.fieldOfStudy && ` in ${education.fieldOfStudy}`}
                    </h4>
                    <p className="education-institution">
                      {education.institution || 'Institution'}
                    </p>
                    <p className="education-date">
                      {education.graduationDate && formatDateForInput(education.graduationDate)}
                    </p>
                  </div>
                  
                  <div className="education-actions">
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeEducation(index);
                      }}
                      disabled={fields.length === 1}
                      title="Remove education"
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
                  <div className="education-form">
                    {/* Institution and Degree */}
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label required">Institution</label>
                        <input
                          type="text"
                          className={`form-input ${errors.education?.[index]?.institution ? 'error' : ''}`}
                          placeholder="University of Example"
                          {...register(`education.${index}.institution`)}
                          onChange={(e) => {
                            setValue(`education.${index}.institution`, e.target.value);
                            handleUpdate({ education: watchedEducation });
                          }}
                        />
                        {errors.education?.[index]?.institution && (
                          <span className="field-error">{errors.education[index].institution.message}</span>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label required">Degree</label>
                        <input
                          type="text"
                          className={`form-input ${errors.education?.[index]?.degree ? 'error' : ''}`}
                          placeholder="Bachelor of Science"
                          {...register(`education.${index}.degree`)}
                          onChange={(e) => {
                            setValue(`education.${index}.degree`, e.target.value);
                            handleUpdate({ education: watchedEducation });
                          }}
                        />
                        {errors.education?.[index]?.degree && (
                          <span className="field-error">{errors.education[index].degree.message}</span>
                        )}
                      </div>
                    </div>

                    {/* Field of Study */}
                    <div className="form-group">
                      <label className="form-label required">Field of Study</label>
                      <input
                        type="text"
                        className={`form-input ${errors.education?.[index]?.fieldOfStudy ? 'error' : ''}`}
                        placeholder="Computer Science"
                        {...register(`education.${index}.fieldOfStudy`)}
                        onChange={(e) => {
                          setValue(`education.${index}.fieldOfStudy`, e.target.value);
                          handleUpdate({ education: watchedEducation });
                        }}
                      />
                      {errors.education?.[index]?.fieldOfStudy && (
                        <span className="field-error">{errors.education[index].fieldOfStudy.message}</span>
                      )}
                    </div>

                    {/* Graduation Date and Location */}
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label required">Graduation Date</label>
                        <input
                          type="month"
                          className={`form-input ${errors.education?.[index]?.graduationDate ? 'error' : ''}`}
                          value={formatDateForInput(education.graduationDate) || ''}
                          onChange={(e) => {
                            const newDate = parseDateFromInput(e.target.value);
                            setValue(`education.${index}.graduationDate`, newDate);
                            handleUpdate({ education: watchedEducation });
                          }}
                        />
                        {errors.education?.[index]?.graduationDate && (
                          <span className="field-error">{errors.education[index].graduationDate.message}</span>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Location</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="City, State/Country"
                          {...register(`education.${index}.location`)}
                          onChange={(e) => {
                            setValue(`education.${index}.location`, e.target.value);
                            handleUpdate({ education: watchedEducation });
                          }}
                        />
                      </div>
                    </div>

                    {/* GPA */}
                    <div className="form-group">
                      <label className="form-label">GPA</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="3.8/4.0"
                        {...register(`education.${index}.gpa`)}
                        onChange={(e) => {
                          setValue(`education.${index}.gpa`, e.target.value);
                          handleUpdate({ education: watchedEducation });
                        }}
                      />
                    </div>

                    {/* Honors & Awards */}
                    <div className="form-group">
                      <label className="form-label">Honors & Awards</label>
                      <div className="honors-list">
                        {(education.honors || ['']).map((honor, honorIndex) => (
                          <div key={honorIndex} className="honor-item">
                            <input
                              type="text"
                              className="form-input"
                              placeholder="Magna Cum Laude, Dean's List, etc."
                              value={honor}
                              onChange={(e) => handleHonorsChange(index, honorIndex, e.target.value)}
                            />
                            <button
                              type="button"
                              className="btn-icon remove-honor"
                              onClick={() => removeHonor(index, honorIndex)}
                              disabled={(education.honors || []).length === 1}
                            >
                              <svg width="16" height="16" viewBox="0 0 16 16">
                                <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="2"/>
                              </svg>
                            </button>
                          </div>
                        ))}
                        
                        <button
                          type="button"
                          className="btn btn-outline btn-sm add-honor"
                          onClick={() => addHonor(index)}
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16">
                            <path d="M8 4v8M4 8h8" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          Add Honor/Award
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
          className="btn btn-secondary add-education"
          onClick={addEducation}
        >
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M8 4v8M4 8h8" stroke="currentColor" strokeWidth="2"/>
          </svg>
          Add Education
        </button>
      </form>
    </div>
  );
};

export default EducationSection;