import { jsPDF } from 'jspdf';
import {
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeData,
  ResumeTemplate,
} from '../types/resume';

export function parseBullets(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim().replace(/^[-•*]\s*/, ''))
    .filter((line) => line.length > 0);
}

export function getActiveEducation(items: EducationItem[]): EducationItem[] {
  return items.filter(
    (e) =>
      e.degree.trim() ||
      e.institution.trim() ||
      e.year.trim() ||
      e.details.trim()
  );
}

export function getActiveProjects(items: ProjectItem[]): ProjectItem[] {
  return items.filter(
    (p) =>
      p.title.trim() ||
      p.technologies.trim() ||
      p.period.trim() ||
      p.description.trim()
  );
}

export function getActiveExperience(items: ExperienceItem[]): ExperienceItem[] {
  return items.filter(
    (ex) =>
      ex.role.trim() ||
      ex.organization.trim() ||
      ex.period.trim() ||
      ex.description.trim()
  );
}

function buildFilename(fullName: string): string {
  const cleaned = fullName
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '_');
  return cleaned ? `${cleaned}_Resume.pdf` : 'Student_Resume.pdf';
}

function exportClassicPdf(doc: jsPDF, data: ResumeData): void {
  const pageWidth = doc.internal.pageSize.getWidth(); // 612pt
  const pageHeight = doc.internal.pageSize.getHeight(); // 792pt
  const marginX = 48;
  const marginTop = 48;
  const marginBottom = 44;
  const contentWidth = pageWidth - marginX * 2;
  let y = marginTop;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - marginBottom) {
      doc.addPage();
      y = marginTop;
    }
  };

  // Header: Centered classic serif name + contact line
  const displayName = data.fullName.trim() || 'Your Name';
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(17, 24, 39);
  doc.text(displayName, pageWidth / 2, y, { align: 'center' });
  y += 18;

  const contactParts = [data.email.trim(), data.phone.trim()].filter(Boolean);
  if (contactParts.length > 0) {
    doc.setFont('times', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(75, 85, 99);
    doc.text(contactParts.join('  •  '), pageWidth / 2, y, { align: 'center' });
    y += 14;
  }

  // Subtle double-weight rule below header
  doc.setDrawColor(17, 24, 39);
  doc.setLineWidth(1);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 20;

  const drawSectionHeading = (title: string) => {
    ensureSpace(34);
    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(17, 24, 39);
    doc.text(title.toUpperCase(), marginX, y);
    y += 5;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.75);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 14;
  };

  // Career Objective
  if (data.objective.trim()) {
    drawSectionHeading('Career Objective');
    doc.setFont('times', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(31, 41, 55);
    const lines = doc.splitTextToSize(data.objective.trim(), contentWidth);
    ensureSpace(lines.length * 14 + 10);
    doc.text(lines, marginX, y, { lineHeightFactor: 1.38 });
    y += lines.length * 14.5 + 10;
  }

  // Education
  const education = getActiveEducation(data.education);
  if (education.length > 0) {
    drawSectionHeading('Education');
    for (const edu of education) {
      ensureSpace(40);
      doc.setFont('times', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(17, 24, 39);
      const degreeText = edu.degree.trim() || 'Degree / Program';
      doc.text(degreeText, marginX, y);

      if (edu.year.trim()) {
        doc.setFont('times', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(75, 85, 99);
        doc.text(edu.year.trim(), pageWidth - marginX, y, { align: 'right' });
      }
      y += 14;

      if (edu.institution.trim()) {
        doc.setFont('times', 'italic');
        doc.setFontSize(10.5);
        doc.setTextColor(55, 65, 81);
        doc.text(edu.institution.trim(), marginX, y);
        y += 14;
      }

      if (edu.details.trim()) {
        doc.setFont('times', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(55, 65, 81);
        const detailLines = doc.splitTextToSize(edu.details.trim(), contentWidth);
        ensureSpace(detailLines.length * 13.5);
        doc.text(detailLines, marginX, y, { lineHeightFactor: 1.35 });
        y += detailLines.length * 13.5;
      }
      y += 10;
    }
  }

  // Skills
  const skills = data.skills.map((s) => s.trim()).filter(Boolean);
  if (skills.length > 0) {
    drawSectionHeading('Skills');
    doc.setFont('times', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(31, 41, 55);
    const skillText = skills.join('  •  ');
    const skillLines = doc.splitTextToSize(skillText, contentWidth);
    ensureSpace(skillLines.length * 14.5 + 10);
    doc.text(skillLines, marginX, y, { lineHeightFactor: 1.4 });
    y += skillLines.length * 14.5 + 12;
  }

  // Projects
  const projects = getActiveProjects(data.projects);
  if (projects.length > 0) {
    drawSectionHeading('Projects');
    for (const proj of projects) {
      ensureSpace(42);
      doc.setFont('times', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(17, 24, 39);
      doc.text(proj.title.trim() || 'Project', marginX, y);

      if (proj.period.trim()) {
        doc.setFont('times', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(75, 85, 99);
        doc.text(proj.period.trim(), pageWidth - marginX, y, { align: 'right' });
      }
      y += 14;

      if (proj.technologies.trim()) {
        doc.setFont('times', 'italic');
        doc.setFontSize(10);
        doc.setTextColor(75, 85, 99);
        doc.text(proj.technologies.trim(), marginX, y);
        y += 14;
      }

      const bullets = parseBullets(proj.description);
      doc.setFont('times', 'normal');
      doc.setFontSize(10.2);
      doc.setTextColor(31, 41, 55);
      for (const bullet of bullets) {
        const bLines = doc.splitTextToSize(bullet, contentWidth - 14);
        ensureSpace(bLines.length * 13.8 + 2);
        doc.text('•', marginX + 3, y);
        doc.text(bLines, marginX + 14, y, { lineHeightFactor: 1.35 });
        y += bLines.length * 13.8 + 2;
      }
      y += 10;
    }
  }

  // Experience (Optional)
  const experience = getActiveExperience(data.experience);
  if (experience.length > 0) {
    drawSectionHeading('Internship & Work Experience');
    for (const exp of experience) {
      ensureSpace(42);
      doc.setFont('times', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(17, 24, 39);
      doc.text(exp.role.trim() || 'Role', marginX, y);

      if (exp.period.trim()) {
        doc.setFont('times', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(75, 85, 99);
        doc.text(exp.period.trim(), pageWidth - marginX, y, { align: 'right' });
      }
      y += 14;

      if (exp.organization.trim()) {
        doc.setFont('times', 'italic');
        doc.setFontSize(10.5);
        doc.setTextColor(55, 65, 81);
        doc.text(exp.organization.trim(), marginX, y);
        y += 14;
      }

      const bullets = parseBullets(exp.description);
      doc.setFont('times', 'normal');
      doc.setFontSize(10.2);
      doc.setTextColor(31, 41, 55);
      for (const bullet of bullets) {
        const bLines = doc.splitTextToSize(bullet, contentWidth - 14);
        ensureSpace(bLines.length * 13.8 + 2);
        doc.text('•', marginX + 3, y);
        doc.text(bLines, marginX + 14, y, { lineHeightFactor: 1.35 });
        y += bLines.length * 13.8 + 2;
      }
      y += 10;
    }
  }
}

function exportModernPdf(doc: jsPDF, data: ResumeData): void {
  const pageWidth = doc.internal.pageSize.getWidth(); // 612pt
  const pageHeight = doc.internal.pageSize.getHeight(); // 792pt
  const marginX = 40;
  const marginBottom = 40;

  // Top Header Band (soft tint + crisp top accent bar + clean hairline bottom border)
  const headerHeight = 96;
  doc.setFillColor(249, 250, 251);
  doc.rect(0, 0, pageWidth, headerHeight, 'F');

  // Subtle 36pt deep indigo accent bar above name (#1E3A8A)
  doc.setFillColor(30, 58, 138);
  doc.rect(marginX, 24, 34, 2.5, 'F');

  // Hairline header separator
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.75);
  doc.line(0, headerHeight, pageWidth, headerHeight);

  // Name
  const displayName = data.fullName.trim() || 'Your Name';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42);
  doc.text(displayName, marginX, 52);

  // Contact line
  const contactParts = [data.email.trim(), data.phone.trim()].filter(Boolean);
  if (contactParts.length > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(contactParts.join('   ·   '), marginX, 72);
  }

  // Two-column body coordinates (collapses to single column if no sidebar content)
  const education = getActiveEducation(data.education);
  const skills = data.skills.map((s) => s.trim()).filter(Boolean);
  const hasSidebar = education.length > 0 || skills.length > 0;

  const bodyStartY = headerHeight + 28;
  const leftColX = marginX;
  const leftColWidth = 164;
  const colGap = 26;
  const rightColX = hasSidebar ? leftColX + leftColWidth + colGap : marginX;
  const rightColWidth = pageWidth - rightColX - marginX;

  // Subtle vertical divider on page 1 when sidebar is present
  if (hasSidebar) {
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.75);
    doc.line(
      leftColX + leftColWidth + colGap / 2,
      bodyStartY - 6,
      leftColX + leftColWidth + colGap / 2,
      pageHeight - marginBottom
    );
  }

  // LEFT COLUMN: Education & Skills
  let leftY = bodyStartY;

  const drawSidebarHeading = (title: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 58, 138);
    doc.text(title.toUpperCase(), leftColX, leftY);
    leftY += 6;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.6);
    doc.line(leftColX, leftY, leftColX + leftColWidth, leftY);
    leftY += 14;
  };

  if (education.length > 0) {
    drawSidebarHeading('Education');
    for (const edu of education) {
      if (leftY > pageHeight - marginBottom - 20) break;
      if (edu.degree.trim()) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        const degLines = doc.splitTextToSize(edu.degree.trim(), leftColWidth);
        doc.text(degLines, leftColX, leftY, { lineHeightFactor: 1.3 });
        leftY += degLines.length * 13;
      }
      if (edu.institution.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85);
        const instLines = doc.splitTextToSize(
          edu.institution.trim(),
          leftColWidth
        );
        doc.text(instLines, leftColX, leftY, { lineHeightFactor: 1.3 });
        leftY += instLines.length * 12.5;
      }
      if (edu.year.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(edu.year.trim(), leftColX, leftY);
        leftY += 13;
      }
      if (edu.details.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(71, 85, 105);
        const detLines = doc.splitTextToSize(edu.details.trim(), leftColWidth);
        doc.text(detLines, leftColX, leftY, { lineHeightFactor: 1.35 });
        leftY += detLines.length * 12;
      }
      leftY += 14;
    }
  }

  if (skills.length > 0) {
    drawSidebarHeading('Skills');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    for (const skill of skills) {
      if (leftY > pageHeight - marginBottom - 12) break;
      const lines = doc.splitTextToSize(`•  ${skill}`, leftColWidth);
      doc.text(lines, leftColX, leftY, { lineHeightFactor: 1.3 });
      leftY += lines.length * 13.5;
    }
  }

  // RIGHT COLUMN: Objective, Projects, Experience
  let rightY = bodyStartY;
  let currentX = rightColX;
  let currentWidth = rightColWidth;

  const ensureRightSpace = (needed: number) => {
    if (rightY + needed > pageHeight - marginBottom) {
      doc.addPage();
      rightY = 44;
      currentX = marginX;
      currentWidth = pageWidth - marginX * 2;
    }
  };

  const drawMainHeading = (title: string) => {
    ensureRightSpace(34);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 58, 138);
    doc.text(title.toUpperCase(), currentX, rightY);
    rightY += 6;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.6);
    doc.line(currentX, rightY, currentX + currentWidth, rightY);
    rightY += 14;
  };

  // Career Objective
  if (data.objective.trim()) {
    drawMainHeading('Career Objective');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.8);
    doc.setTextColor(51, 65, 85);
    const objLines = doc.splitTextToSize(data.objective.trim(), currentWidth);
    ensureRightSpace(objLines.length * 13.8 + 12);
    doc.text(objLines, currentX, rightY, { lineHeightFactor: 1.4 });
    rightY += objLines.length * 13.8 + 14;
  }

  // Projects
  const projects = getActiveProjects(data.projects);
  if (projects.length > 0) {
    drawMainHeading('Projects');
    for (const proj of projects) {
      ensureRightSpace(44);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(proj.title.trim() || 'Project', currentX, rightY);

      if (proj.period.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(proj.period.trim(), currentX + currentWidth, rightY, {
          align: 'right',
        });
      }
      rightY += 13;

      if (proj.technologies.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.2);
        doc.setTextColor(30, 58, 138);
        doc.text(proj.technologies.trim(), currentX, rightY);
        rightY += 13;
      }

      const bullets = parseBullets(proj.description);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      for (const bullet of bullets) {
        const bLines = doc.splitTextToSize(bullet, currentWidth - 12);
        ensureRightSpace(bLines.length * 13.2 + 2);
        doc.text('•', currentX + 2, rightY);
        doc.text(bLines, currentX + 12, rightY, { lineHeightFactor: 1.38 });
        rightY += bLines.length * 13.2 + 2.5;
      }
      rightY += 10;
    }
  }

  // Experience (Optional)
  const experience = getActiveExperience(data.experience);
  if (experience.length > 0) {
    drawMainHeading('Experience');
    for (const exp of experience) {
      ensureRightSpace(44);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(exp.role.trim() || 'Role', currentX, rightY);

      if (exp.period.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(exp.period.trim(), currentX + currentWidth, rightY, {
          align: 'right',
        });
      }
      rightY += 13;

      if (exp.organization.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.4);
        doc.setTextColor(71, 85, 105);
        doc.text(exp.organization.trim(), currentX, rightY);
        rightY += 13;
      }

      const bullets = parseBullets(exp.description);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      for (const bullet of bullets) {
        const bLines = doc.splitTextToSize(bullet, currentWidth - 12);
        ensureRightSpace(bLines.length * 13.2 + 2);
        doc.text('•', currentX + 2, rightY);
        doc.text(bLines, currentX + 12, rightY, { lineHeightFactor: 1.38 });
        rightY += bLines.length * 13.2 + 2.5;
      }
      rightY += 10;
    }
  }
}

export function downloadResumePdf(
  data: ResumeData,
  template: ResumeTemplate
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'letter',
  });

  if (template === 'modern') {
    exportModernPdf(doc, data);
  } else {
    exportClassicPdf(doc, data);
  }

  doc.save(buildFilename(data.fullName));
}
