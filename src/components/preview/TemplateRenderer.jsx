import React, { memo, useMemo, useCallback } from 'react';
import { formatDate, formatDateRange } from '../../utils/dateHelpers';

const TemplateRenderer = memo(({ cv, activeSection, previewMode = 'desktop' }) => {
  // Memoize expensive computations - must be called before early return
  const visibleSections = useMemo(() => 
    cv?.sections ? cv.sections.filter(section => section.visible).sort((a, b) => a.order - b.order) : [],
    [cv?.sections]
  );

  // Get styling values with defaults - memoized
  const colors = useMemo(() => ({
    primary: cv?.styling?.colors?.primary || '#2563eb',
    secondary: cv?.styling?.colors?.secondary || '#64748b',
    accent: cv?.styling?.colors?.accent || '#3b82f6'
  }), [cv?.styling?.colors]);

  const fonts = useMemo(() => ({
    heading: cv?.styling?.fonts?.heading || 'Inter',
    body: cv?.styling?.fonts?.body || 'Inter'
  }), [cv?.styling?.fonts]);

  if (!cv) return null;

  const { personalInfo, sections, styling } = cv;

  const renderPersonalInfo = () => (
    <div className={`cv-header ${activeSection === 'personal-info' ? 'active-section' : ''}`}>
      <div className="cv-header-content">
        <div className="cv-header-main">
          <h1 className="cv-name" style={{ fontFamily: fonts.heading, color: colors.primary }}>
            {personalInfo?.fullName || 'Your Name'}
          </h1>
          {personalInfo?.professionalTitle && (
            <h2 className="cv-title" style={{ fontFamily: fonts.body, color: colors.secondary }}>
              {personalInfo.professionalTitle}
            </h2>
          )}
        </div>
        {personalInfo?.photoURL && (
          <div className="cv-photo">
            <img src={personalInfo.photoURL} alt={personalInfo.fullName} />
          </div>
        )}
      </div>
      
      <div className="cv-contact">
        {personalInfo?.email && (
          <div className="cv-contact-item">
            <svg width="14" height="14" viewBox="0 0 16 16" fill={colors.secondary}>
              <path d="M2 3a1 1 0 011-1h10a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V3z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M3 4l5 3 5-3" fill="none" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            <span>{personalInfo.email}</span>
          </div>
        )}
        {personalInfo?.phone && (
          <div className="cv-contact-item">
            <svg width="14" height="14" viewBox="0 0 16 16" fill={colors.secondary}>
              <path d="M3.5 1a.5.5 0 00-.5.5v13a.5.5 0 00.5.5h9a.5.5 0 00.5-.5v-13a.5.5 0 00-.5-.5h-9z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            <span>{personalInfo.phone}</span>
          </div>
        )}
        {personalInfo?.linkedin && (
          <div className="cv-contact-item">
            <svg width="14" height="14" viewBox="0 0 16 16" fill={colors.secondary}>
              <path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854V1.146zm4.943 12.248V6.169H2.542v7.225h2.401zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248-.822 0-1.359.54-1.359 1.248 0 .694.521 1.248 1.327 1.248h.016zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016a5.54 5.54 0 01.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225h2.4z"/>
            </svg>
            <span>{personalInfo.linkedin}</span>
          </div>
        )}
        {personalInfo?.portfolio && (
          <div className="cv-contact-item">
            <svg width="14" height="14" viewBox="0 0 16 16" fill={colors.secondary}>
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0016 8c0-4.42-3.58-8-8-8z"/>
            </svg>
            <span>{personalInfo.portfolio}</span>
          </div>
        )}
        {personalInfo?.address && (
          <div className="cv-contact-item">
            <svg width="14" height="14" viewBox="0 0 16 16" fill={colors.secondary}>
              <path d="M8 16s6-5.686 6-10A6 6 0 002 6c0 4.314 6 10 6 10z" fill="none" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="8" cy="6" r="2" fill="none" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            <span>{personalInfo.address}</span>
          </div>
        )}
      </div>
    </div>
  );

  const renderWorkExperience = (section) => (
    <div className={`cv-section cv-work-experience ${activeSection === section.id ? 'active-section' : ''}`}>
      <h3 className="section-title" style={{ color: colors.primary, fontFamily: fonts.heading }}>
        {section.title}
      </h3>
      <div className="section-content">
        {section.data && section.data.length > 0 ? (
          section.data.map((job, index) => (
            <div key={index} className="work-item">
              <div className="work-header">
                <div className="work-main">
                  <h4 className="work-title" style={{ fontFamily: fonts.heading }}>
                    {job.jobTitle}
                  </h4>
                  <h5 className="work-company" style={{ color: colors.secondary }}>
                    {job.company}
                  </h5>
                </div>
                <div className="work-meta">
                  <span className="work-date" style={{ color: colors.secondary }}>
                    {formatDateRange(job.startDate, job.endDate, job.isCurrent)}
                  </span>
                  {job.location && (
                    <span className="work-location" style={{ color: colors.secondary }}>
                      {job.location}
                    </span>
                  )}
                </div>
              </div>
              {job.responsibilities && job.responsibilities.length > 0 && (
                <ul className="work-responsibilities">
                  {job.responsibilities.map((responsibility, idx) => (
                    <li key={idx} style={{ fontFamily: fonts.body }}>
                      {responsibility}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))
        ) : (
          <p className="section-placeholder">No work experience added yet.</p>
        )}
      </div>
    </div>
  );

  const renderEducation = (section) => (
    <div className={`cv-section cv-education ${activeSection === section.id ? 'active-section' : ''}`}>
      <h3 className="section-title" style={{ color: colors.primary, fontFamily: fonts.heading }}>
        {section.title}
      </h3>
      <div className="section-content">
        {section.data && section.data.length > 0 ? (
          section.data.map((edu, index) => (
            <div key={index} className="education-item">
              <div className="education-header">
                <div className="education-main">
                  <h4 className="education-degree" style={{ fontFamily: fonts.heading }}>
                    {edu.degree}
                  </h4>
                  <h5 className="education-institution" style={{ color: colors.secondary }}>
                    {edu.institution}
                  </h5>
                  {edu.fieldOfStudy && (
                    <p className="education-field" style={{ color: colors.secondary }}>
                      {edu.fieldOfStudy}
                    </p>
                  )}
                </div>
                <div className="education-meta">
                  <span className="education-date" style={{ color: colors.secondary }}>
                    {formatDate(edu.graduationDate)}
                  </span>
                  {edu.location && (
                    <span className="education-location" style={{ color: colors.secondary }}>
                      {edu.location}
                    </span>
                  )}
                </div>
              </div>
              {edu.gpa && (
                <p className="education-gpa" style={{ fontFamily: fonts.body }}>
                  GPA: {edu.gpa}
                </p>
              )}
              {edu.honors && edu.honors.length > 0 && (
                <div className="education-honors">
                  <strong>Honors: </strong>
                  {edu.honors.join(', ')}
                </div>
              )}
            </div>
          ))
        ) : (
          <p className="section-placeholder">No education added yet.</p>
        )}
      </div>
    </div>
  );

  const renderSkills = (section) => (
    <div className={`cv-section cv-skills ${activeSection === section.id ? 'active-section' : ''}`}>
      <h3 className="section-title" style={{ color: colors.primary, fontFamily: fonts.heading }}>
        {section.title}
      </h3>
      <div className="section-content">
        {section.data?.categories && section.data.categories.length > 0 ? (
          section.data.categories.map((category, index) => (
            <div key={index} className="skills-category">
              <h4 className="skills-category-title" style={{ fontFamily: fonts.heading }}>
                {category.name}
              </h4>
              <div className="skills-list">
                {category.skills.map((skill, idx) => (
                  <div key={idx} className="skill-item">
                    <span className="skill-name" style={{ fontFamily: fonts.body }}>
                      {skill.name}
                    </span>
                    <span className="skill-proficiency" style={{ color: colors.secondary }}>
                      {skill.proficiency}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="section-placeholder">No skills added yet.</p>
        )}
      </div>
    </div>
  );

  const renderSection = (section) => {
    switch (section.type) {
      case 'work_experience':
        return renderWorkExperience(section);
      case 'education':
        return renderEducation(section);
      case 'skills':
        return renderSkills(section);
      default:
        return (
          <div className={`cv-section ${activeSection === section.id ? 'active-section' : ''}`}>
            <h3 className="section-title" style={{ color: colors.primary, fontFamily: fonts.heading }}>
              {section.title}
            </h3>
            <div className="section-content">
              <p className="section-placeholder">
                Section editor for {section.type} coming soon.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="cv-document" style={{ fontFamily: fonts.body }}>
      <div className="cv-page">
        {renderPersonalInfo()}
        {visibleSections.map((section) => (
          <React.Fragment key={section.id}>
            {renderSection(section)}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
});

export default TemplateRenderer;