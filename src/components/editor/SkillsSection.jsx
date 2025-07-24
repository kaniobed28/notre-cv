import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { ProficiencyLevel, createSkillCategory, createSkill } from '../../types';

const SkillsSection = ({ section, onUpdate, isActive }) => {
  const [expandedCategories, setExpandedCategories] = useState(new Set([0])); // First category expanded by default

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
      categories: section.data?.categories && section.data.categories.length > 0 
        ? section.data.categories 
        : [createSkillCategory({ name: 'Technical Skills', skills: [createSkill()] })]
    },
    mode: 'onChange'
  });

  const { fields: categoryFields, append: appendCategory, remove: removeCategory } = useFieldArray({
    control,
    name: 'categories'
  });

  const watchedCategories = watch('categories');

  // Reset form when section data changes
  useEffect(() => {
    const categories = section.data?.categories && section.data.categories.length > 0 
      ? section.data.categories 
      : [createSkillCategory({ name: 'Technical Skills', skills: [createSkill()] })];
    reset({ categories });
  }, [section.data, reset]);

  // Handle form changes and auto-update
  const handleUpdate = (data) => {
    onUpdate({ categories: data.categories });
  };

  // Add new skill category
  const addCategory = () => {
    const newCategory = createSkillCategory({ 
      name: 'New Category', 
      skills: [createSkill()] 
    });
    appendCategory(newCategory);
    setExpandedCategories(prev => new Set([...prev, categoryFields.length]));
  };

  // Remove skill category
  const removeSkillCategory = (index) => {
    if (categoryFields.length === 1) return; // Keep at least one
    removeCategory(index);
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      newSet.delete(index);
      return newSet;
    });
  };

  // Toggle expanded state
  const toggleExpanded = (index) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  // Handle skill changes
  const handleSkillChange = (categoryIndex, skillIndex, field, value) => {
    const currentSkills = watchedCategories[categoryIndex]?.skills || [];
    const newSkills = [...currentSkills];
    newSkills[skillIndex] = { ...newSkills[skillIndex], [field]: value };
    
    setValue(`categories.${categoryIndex}.skills`, newSkills);
    handleUpdate({ categories: watchedCategories });
  };

  // Add new skill to category
  const addSkill = (categoryIndex) => {
    const currentSkills = watchedCategories[categoryIndex]?.skills || [];
    const newSkills = [...currentSkills, createSkill()];
    
    setValue(`categories.${categoryIndex}.skills`, newSkills);
    handleUpdate({ categories: watchedCategories });
  };

  // Remove skill from category
  const removeSkill = (categoryIndex, skillIndex) => {
    const currentSkills = watchedCategories[categoryIndex]?.skills || [];
    if (currentSkills.length === 1) return; // Keep at least one skill per category
    
    const newSkills = currentSkills.filter((_, index) => index !== skillIndex);
    setValue(`categories.${categoryIndex}.skills`, newSkills);
    handleUpdate({ categories: watchedCategories });
  };

  // Predefined skill suggestions
  const skillSuggestions = {
    'Technical Skills': [
      'JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Git', 'Docker', 'AWS',
      'TypeScript', 'Java', 'C++', 'MongoDB', 'PostgreSQL', 'Redis', 'Kubernetes'
    ],
    'Soft Skills': [
      'Leadership', 'Communication', 'Problem Solving', 'Team Collaboration',
      'Project Management', 'Critical Thinking', 'Adaptability', 'Time Management'
    ],
    'Languages': [
      'English', 'Spanish', 'French', 'German', 'Mandarin', 'Japanese', 'Portuguese'
    ]
  };

  if (!isActive) {
    const totalSkills = categoryFields.reduce((total, _, index) => {
      return total + (watchedCategories[index]?.skills?.length || 0);
    }, 0);
    
    return (
      <div className="section-summary">
        <p>{totalSkills} skills in {categoryFields.length} categor{categoryFields.length !== 1 ? 'ies' : 'y'}</p>
      </div>
    );
  }

  return (
    <div className="skills-section">
      <form onChange={handleSubmit(handleUpdate)}>
        <div className="categories-list">
          {categoryFields.map((field, categoryIndex) => {
            const isExpanded = expandedCategories.has(categoryIndex);
            const category = watchedCategories[categoryIndex] || {};
            
            return (
              <div key={field.id} className={`category-item ${isExpanded ? 'expanded' : ''}`}>
                <div className="category-header" onClick={() => toggleExpanded(categoryIndex)}>
                  <div className="category-summary">
                    <h4 className="category-title">
                      {category.name || 'Category Name'}
                    </h4>
                    <p className="category-count">
                      {category.skills?.length || 0} skill{(category.skills?.length || 0) !== 1 ? 's' : ''}
                    </p>
                  </div>
                  
                  <div className="category-actions">
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSkillCategory(categoryIndex);
                      }}
                      disabled={categoryFields.length === 1}
                      title="Remove category"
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
                        toggleExpanded(categoryIndex);
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16">
                        <path d={isExpanded ? "M4 6l4-4 4 4" : "M4 6l4 4 4-4"} stroke="currentColor" strokeWidth="2" fill="none"/>
                      </svg>
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="category-form">
                    {/* Category Name */}
                    <div className="form-group">
                      <label className="form-label required">Category Name</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g., Technical Skills, Languages"
                        {...register(`categories.${categoryIndex}.name`)}
                        onChange={(e) => {
                          setValue(`categories.${categoryIndex}.name`, e.target.value);
                          handleUpdate({ categories: watchedCategories });
                        }}
                      />
                    </div>

                    {/* Skills List */}
                    <div className="form-group">
                      <label className="form-label">Skills</label>
                      <div className="skills-list">
                        {(category.skills || [createSkill()]).map((skill, skillIndex) => (
                          <div key={skillIndex} className="skill-item">
                            <div className="skill-input-group">
                              <input
                                type="text"
                                className="form-input skill-name-input"
                                placeholder="Skill name"
                                value={skill.name || ''}
                                onChange={(e) => handleSkillChange(categoryIndex, skillIndex, 'name', e.target.value)}
                                list={`skills-suggestions-${categoryIndex}`}
                              />
                              
                              <select
                                className="form-select skill-proficiency-select"
                                value={skill.proficiency || ProficiencyLevel.INTERMEDIATE}
                                onChange={(e) => handleSkillChange(categoryIndex, skillIndex, 'proficiency', e.target.value)}
                              >
                                <option value={ProficiencyLevel.BEGINNER}>Beginner</option>
                                <option value={ProficiencyLevel.INTERMEDIATE}>Intermediate</option>
                                <option value={ProficiencyLevel.ADVANCED}>Advanced</option>
                                <option value={ProficiencyLevel.EXPERT}>Expert</option>
                              </select>
                              
                              <button
                                type="button"
                                className="btn-icon remove-skill"
                                onClick={() => removeSkill(categoryIndex, skillIndex)}
                                disabled={(category.skills || []).length === 1}
                                title="Remove skill"
                              >
                                <svg width="16" height="16" viewBox="0 0 16 16">
                                  <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="2"/>
                                </svg>
                              </button>
                            </div>

                            {/* Skill suggestions datalist */}
                            <datalist id={`skills-suggestions-${categoryIndex}`}>
                              {(skillSuggestions[category.name] || skillSuggestions['Technical Skills']).map((suggestion, index) => (
                                <option key={index} value={suggestion} />
                              ))}
                            </datalist>
                          </div>
                        ))}
                        
                        <button
                          type="button"
                          className="btn btn-outline btn-sm add-skill"
                          onClick={() => addSkill(categoryIndex)}
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16">
                            <path d="M8 4v8M4 8h8" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          Add Skill
                        </button>
                      </div>
                    </div>

                    {/* Quick Add Suggestions */}
                    {skillSuggestions[category.name] && (
                      <div className="skill-suggestions">
                        <label className="form-label">Quick Add:</label>
                        <div className="suggestion-chips">
                          {skillSuggestions[category.name].slice(0, 8).map((suggestion, index) => {
                            const alreadyAdded = category.skills?.some(skill => 
                              skill.name?.toLowerCase() === suggestion.toLowerCase()
                            );
                            
                            return (
                              <button
                                key={index}
                                type="button"
                                className={`suggestion-chip ${alreadyAdded ? 'added' : ''}`}
                                onClick={() => {
                                  if (!alreadyAdded) {
                                    const newSkill = createSkill({ name: suggestion });
                                    const currentSkills = category.skills || [];
                                    setValue(`categories.${categoryIndex}.skills`, [...currentSkills, newSkill]);
                                    handleUpdate({ categories: watchedCategories });
                                  }
                                }}
                                disabled={alreadyAdded}
                              >
                                {suggestion}
                                {alreadyAdded && (
                                  <svg width="12" height="12" viewBox="0 0 12 12">
                                    <path d="M10 3L4.5 8.5 2 6" stroke="currentColor" strokeWidth="2" fill="none"/>
                                  </svg>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="btn btn-secondary add-category"
          onClick={addCategory}
        >
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M8 4v8M4 8h8" stroke="currentColor" strokeWidth="2"/>
          </svg>
          Add Skill Category
        </button>
      </form>
    </div>
  );
};

export default SkillsSection;