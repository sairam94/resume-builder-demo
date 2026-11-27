export type ResumeTemplate = 'classic' | 'modern';

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  year: string;
  details: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  technologies: string;
  period: string;
  description: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
}

export interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  objective: string;
  education: EducationItem[];
  skills: string[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
}
