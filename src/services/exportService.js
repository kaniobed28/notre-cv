import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { formatDate, formatDateRange } from '../utils/dateHelpers';

class ExportService {
  constructor() {
    this.exportQueue = new Map();
    this.isExporting = false;
  }

  // Export CV as PDF
  async exportToPDF(cv, options = {}) {
    try {
      const {
        filename = `${cv.title || 'CV'}.pdf`,
        quality = 1.0,
        format = 'a4',
        orientation = 'portrait'
      } = options;

      // Create a temporary container for rendering
      const tempContainer = this.createTempContainer(cv);
      document.body.appendChild(tempContainer);

      // Generate canvas from HTML
      const canvas = await html2canvas(tempContainer, {
        scale: quality,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: tempContainer.scrollWidth,
        height: tempContainer.scrollHeight
      });

      // Remove temporary container
      document.body.removeChild(tempContainer);

      // Create PDF
      const pdf = new jsPDF({
        orientation: orientation,
        unit: 'mm',
        format: format
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = pdf.internal.pageSize.getWidth();
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Add image to PDF
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);

      // Handle multi-page PDFs if content is too long
      if (imgHeight > pdf.internal.pageSize.getHeight()) {
        const pageHeight = pdf.internal.pageSize.getHeight();
        let heightLeft = imgHeight;
        let position = 0;

        // Add first page
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        // Add additional pages
        while (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }
      }

      // Save PDF
      pdf.save(filename);

      return {
        success: true,
        filename,
        format: 'pdf'
      };
    } catch (error) {
      console.error('PDF export error:', error);
      throw new Error(`Failed to export PDF: ${error.message}`);
    }
  }

  // Export CV as DOCX
  async exportToDOCX(cv, options = {}) {
    try {
      const {
        filename = `${cv.title || 'CV'}.docx`
      } = options;

      const doc = new Document({
        sections: [{
          properties: {},
          children: this.generateDocxContent(cv)
        }]
      });

      // Generate and download DOCX
      const blob = await Packer.toBlob(doc);
      this.downloadBlob(blob, filename);

      return {
        success: true,
        filename,
        format: 'docx'
      };
    } catch (error) {
      console.error('DOCX export error:', error);
      throw new Error(`Failed to export DOCX: ${error.message}`);
    }
  }

  // Create temporary container for PDF rendering
  createTempContainer(cv) {
    const container = document.createElement('div');
    container.style.cssText = `
      position: absolute;
      top: -9999px;
      left: -9999px;
      width: 210mm;
      min-height: 297mm;
      background: white;
      font-family: ${cv.styling?.fonts?.body || 'Inter'}, sans-serif;
      font-size: ${cv.styling?.fonts?.sizes?.body || 14}px;
      line-height: ${cv.styling?.spacing?.lineHeight || 1.5};
      color: #1e293b;
      padding: ${cv.styling?.spacing?.margins?.top || 20}mm ${cv.styling?.spacing?.margins?.right || 20}mm ${cv.styling?.spacing?.margins?.bottom || 20}mm ${cv.styling?.spacing?.margins?.left || 20}mm;
    `;

    // Generate HTML content
    container.innerHTML = this.generateHTMLContent(cv);

    return container;
  }

  // Generate HTML content for PDF
  generateHTMLContent(cv) {
    const { personalInfo, sections, styling } = cv;
    const colors = styling?.colors || {};
    const fonts = styling?.fonts || {};

    let html = '';

    // Personal Information Header
    if (personalInfo) {
      html += `
        <div style="
          background-color: ${colors.primary || '#2563eb'};
          color: white;
          padding: 2rem;
          margin: -${styling?.spacing?.margins?.top || 20}mm -${styling?.spacing?.margins?.right || 20}mm 2rem -${styling?.spacing?.margins?.left || 20}mm;
          display: flex;
          align-items: center;
          gap: 1.5rem;
        ">
          ${personalInfo.photoURL ? `
            <img src="${personalInfo.photoURL}" style="
              width: 80px;
              height: 80px;
              border-radius: 50%;
              object-fit: cover;
              border: 3px solid rgba(255, 255, 255, 0.3);
            " />
          ` : ''}
          <div style="flex: 1;">
            <h1 style="
              font-family: ${fonts.heading || 'Inter'}, sans-serif;
              font-size: ${fonts.sizes?.heading || 24}px;
              font-weight: 700;
              margin: 0 0 0.5rem 0;
              color: white;
            ">${personalInfo.fullName || 'Your Name'}</h1>
            ${personalInfo.professionalTitle ? `
              <h2 style="
                font-size: ${fonts.sizes?.subheading || 18}px;
                font-weight: 400;
                margin: 0;
                color: rgba(255, 255, 255, 0.9);
              ">${personalInfo.professionalTitle}</h2>
            ` : ''}
          </div>
        </div>
      `;

      // Contact Information
      const contactItems = [];
      if (personalInfo.email) contactItems.push(`📧 ${personalInfo.email}`);
      if (personalInfo.phone) contactItems.push(`📞 ${personalInfo.phone}`);
      if (personalInfo.linkedin) contactItems.push(`💼 ${personalInfo.linkedin}`);
      if (personalInfo.portfolio) contactItems.push(`🌐 ${personalInfo.portfolio}`);
      if (personalInfo.address) contactItems.push(`📍 ${personalInfo.address}`);

      if (contactItems.length > 0) {
        html += `
          <div style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 0.75rem;
            margin-bottom: 2rem;
            font-size: 0.875rem;
            color: #374151;
          ">
            ${contactItems.map(item => `<div>${item}</div>`).join('')}
          </div>
        `;
      }
    }

    // CV Sections
    const visibleSections = sections.filter(section => section.visible);
    visibleSections.sort((a, b) => a.order - b.order);

    visibleSections.forEach(section => {
      html += `<div style="margin-bottom: 2rem;">`;
      
      // Section Title
      html += `
        <h3 style="
          font-family: ${fonts.heading || 'Inter'}, sans-serif;
          font-size: ${fonts.sizes?.subheading || 18}px;
          font-weight: 700;
          color: ${colors.primary || '#2563eb'};
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid ${colors.primary || '#2563eb'};
        ">${section.title}</h3>
      `;

      // Section Content
      html += this.generateSectionHTML(section, styling);
      html += `</div>`;
    });

    return html;
  }

  // Generate section-specific HTML
  generateSectionHTML(section, styling) {
    const colors = styling?.colors || {};
    
    switch (section.type) {
      case 'work_experience':
        return this.generateWorkExperienceHTML(section.data, colors);
      case 'education':
        return this.generateEducationHTML(section.data, colors);
      case 'skills':
        return this.generateSkillsHTML(section.data, colors);
      default:
        return '<p>Section content not available for export.</p>';
    }
  }

  // Generate work experience HTML
  generateWorkExperienceHTML(experiences, colors) {
    if (!experiences || experiences.length === 0) {
      return '<p style="color: #6b7280; font-style: italic;">No work experience added yet.</p>';
    }

    return experiences.map(exp => `
      <div style="margin-bottom: 1.5rem; padding-bottom: 1.5rem; border-bottom: 1px solid #f1f5f9;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
          <div style="flex: 1;">
            <h4 style="
              font-size: 1.125rem;
              font-weight: 600;
              color: #1e293b;
              margin: 0 0 0.25rem 0;
            ">${exp.jobTitle}</h4>
            <h5 style="
              font-size: 1rem;
              font-weight: 500;
              color: ${colors.secondary || '#64748b'};
              margin: 0 0 0.25rem 0;
            ">${exp.company}</h5>
          </div>
          <div style="text-align: right; font-size: 0.875rem; color: ${colors.secondary || '#64748b'};">
            <div style="font-weight: 500;">
              ${formatDateRange(exp.startDate, exp.endDate, exp.isCurrent)}
            </div>
            ${exp.location ? `<div style="margin-top: 0.25rem;">${exp.location}</div>` : ''}
          </div>
        </div>
        ${exp.responsibilities && exp.responsibilities.length > 0 ? `
          <ul style="margin: 0; padding-left: 1.25rem;">
            ${exp.responsibilities.map(resp => `
              <li style="margin-bottom: 0.5rem; line-height: 1.5;">${resp}</li>
            `).join('')}
          </ul>
        ` : ''}
      </div>
    `).join('');
  }

  // Generate education HTML
  generateEducationHTML(education, colors) {
    if (!education || education.length === 0) {
      return '<p style="color: #6b7280; font-style: italic;">No education added yet.</p>';
    }

    return education.map(edu => `
      <div style="margin-bottom: 1.5rem; padding-bottom: 1.5rem; border-bottom: 1px solid #f1f5f9;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
          <div style="flex: 1;">
            <h4 style="
              font-size: 1.125rem;
              font-weight: 600;
              color: #1e293b;
              margin: 0 0 0.25rem 0;
            ">${edu.degree}</h4>
            <h5 style="
              font-size: 1rem;
              font-weight: 500;
              color: ${colors.secondary || '#64748b'};
              margin: 0 0 0.25rem 0;
            ">${edu.institution}</h5>
            ${edu.fieldOfStudy ? `
              <p style="
                font-size: 0.875rem;
                color: ${colors.secondary || '#64748b'};
                margin: 0;
              ">${edu.fieldOfStudy}</p>
            ` : ''}
          </div>
          <div style="text-align: right; font-size: 0.875rem; color: ${colors.secondary || '#64748b'};">
            <div style="font-weight: 500;">
              ${formatDate(edu.graduationDate)}
            </div>
            ${edu.location ? `<div style="margin-top: 0.25rem;">${edu.location}</div>` : ''}
          </div>
        </div>
        ${edu.gpa ? `
          <p style="font-size: 0.875rem; margin: 0.5rem 0 0 0;">
            <strong>GPA:</strong> ${edu.gpa}
          </p>
        ` : ''}
        ${edu.honors && edu.honors.length > 0 ? `
          <div style="font-size: 0.875rem; margin: 0.5rem 0 0 0;">
            <strong>Honors:</strong> ${edu.honors.join(', ')}
          </div>
        ` : ''}
      </div>
    `).join('');
  }

  // Generate skills HTML
  generateSkillsHTML(skillsData, colors) {
    if (!skillsData?.categories || skillsData.categories.length === 0) {
      return '<p style="color: #6b7280; font-style: italic;">No skills added yet.</p>';
    }

    return skillsData.categories.map(category => `
      <div style="margin-bottom: 1.5rem;">
        <h4 style="
          font-size: 1rem;
          font-weight: 600;
          color: #1e293b;
          margin: 0 0 0.75rem 0;
        ">${category.name}</h4>
        <div style="
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 0.5rem;
        ">
          ${category.skills.map(skill => `
            <div style="
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 0.5rem;
              background-color: #f8fafc;
              border-radius: 6px;
            ">
              <span style="font-weight: 500;">${skill.name}</span>
              <span style="
                font-size: 0.875rem;
                color: ${colors.secondary || '#64748b'};
                text-transform: capitalize;
              ">${skill.proficiency}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  // Generate DOCX content
  generateDocxContent(cv) {
    const children = [];
    const { personalInfo, sections } = cv;

    // Personal Information
    if (personalInfo) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: personalInfo.fullName || 'Your Name',
              bold: true,
              size: 32
            })
          ],
          heading: HeadingLevel.HEADING_1
        })
      );

      if (personalInfo.professionalTitle) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: personalInfo.professionalTitle,
                size: 24
              })
            ]
          })
        );
      }

      // Contact Information
      const contactInfo = [];
      if (personalInfo.email) contactInfo.push(`Email: ${personalInfo.email}`);
      if (personalInfo.phone) contactInfo.push(`Phone: ${personalInfo.phone}`);
      if (personalInfo.linkedin) contactInfo.push(`LinkedIn: ${personalInfo.linkedin}`);
      if (personalInfo.portfolio) contactInfo.push(`Portfolio: ${personalInfo.portfolio}`);
      if (personalInfo.address) contactInfo.push(`Address: ${personalInfo.address}`);

      if (contactInfo.length > 0) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: contactInfo.join(' | '),
                size: 20
              })
            ]
          })
        );
      }

      // Add spacing
      children.push(new Paragraph({ children: [] }));
    }

    // CV Sections
    const visibleSections = sections.filter(section => section.visible);
    visibleSections.sort((a, b) => a.order - b.order);

    visibleSections.forEach(section => {
      // Section Title
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: section.title,
              bold: true,
              size: 24
            })
          ],
          heading: HeadingLevel.HEADING_2
        })
      );

      // Section Content
      children.push(...this.generateSectionDocx(section));
      
      // Add spacing between sections
      children.push(new Paragraph({ children: [] }));
    });

    return children;
  }

  // Generate section-specific DOCX content
  generateSectionDocx(section) {
    switch (section.type) {
      case 'work_experience':
        return this.generateWorkExperienceDocx(section.data);
      case 'education':
        return this.generateEducationDocx(section.data);
      case 'skills':
        return this.generateSkillsDocx(section.data);
      default:
        return [
          new Paragraph({
            children: [
              new TextRun({
                text: 'Section content not available for export.',
                italics: true
              })
            ]
          })
        ];
    }
  }

  // Generate work experience DOCX
  generateWorkExperienceDocx(experiences) {
    if (!experiences || experiences.length === 0) {
      return [
        new Paragraph({
          children: [
            new TextRun({
              text: 'No work experience added yet.',
              italics: true
            })
          ]
        })
      ];
    }

    const paragraphs = [];

    experiences.forEach(exp => {
      // Job title and company
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${exp.jobTitle} at ${exp.company}`,
              bold: true,
              size: 22
            })
          ]
        })
      );

      // Date and location
      const dateLocation = [];
      if (exp.startDate) {
        dateLocation.push(formatDateRange(exp.startDate, exp.endDate, exp.isCurrent));
      }
      if (exp.location) {
        dateLocation.push(exp.location);
      }

      if (dateLocation.length > 0) {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: dateLocation.join(' | '),
                size: 20
              })
            ]
          })
        );
      }

      // Responsibilities
      if (exp.responsibilities && exp.responsibilities.length > 0) {
        exp.responsibilities.forEach(resp => {
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: `• ${resp}`,
                  size: 20
                })
              ]
            })
          );
        });
      }

      // Add spacing
      paragraphs.push(new Paragraph({ children: [] }));
    });

    return paragraphs;
  }

  // Generate education DOCX
  generateEducationDocx(education) {
    if (!education || education.length === 0) {
      return [
        new Paragraph({
          children: [
            new TextRun({
              text: 'No education added yet.',
              italics: true
            })
          ]
        })
      ];
    }

    const paragraphs = [];

    education.forEach(edu => {
      // Degree and institution
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${edu.degree} - ${edu.institution}`,
              bold: true,
              size: 22
            })
          ]
        })
      );

      // Field of study and date
      const details = [];
      if (edu.fieldOfStudy) details.push(edu.fieldOfStudy);
      if (edu.graduationDate) details.push(formatDate(edu.graduationDate));
      if (edu.location) details.push(edu.location);

      if (details.length > 0) {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: details.join(' | '),
                size: 20
              })
            ]
          })
        );
      }

      // GPA and honors
      if (edu.gpa) {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `GPA: ${edu.gpa}`,
                size: 20
              })
            ]
          })
        );
      }

      if (edu.honors && edu.honors.length > 0) {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `Honors: ${edu.honors.join(', ')}`,
                size: 20
              })
            ]
          })
        );
      }

      // Add spacing
      paragraphs.push(new Paragraph({ children: [] }));
    });

    return paragraphs;
  }

  // Generate skills DOCX
  generateSkillsDocx(skillsData) {
    if (!skillsData?.categories || skillsData.categories.length === 0) {
      return [
        new Paragraph({
          children: [
            new TextRun({
              text: 'No skills added yet.',
              italics: true
            })
          ]
        })
      ];
    }

    const paragraphs = [];

    skillsData.categories.forEach(category => {
      // Category name
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: category.name,
              bold: true,
              size: 22
            })
          ]
        })
      );

      // Skills
      const skillsList = category.skills.map(skill => 
        `${skill.name} (${skill.proficiency})`
      ).join(', ');

      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: skillsList,
              size: 20
            })
          ]
        })
      );

      // Add spacing
      paragraphs.push(new Paragraph({ children: [] }));
    });

    return paragraphs;
  }

  // Download blob as file
  downloadBlob(blob, filename) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  // Get export status
  getExportStatus() {
    return {
      isExporting: this.isExporting,
      queueSize: this.exportQueue.size
    };
  }
}

// Create singleton instance
export const exportService = new ExportService();

// Export class for testing
export { ExportService };