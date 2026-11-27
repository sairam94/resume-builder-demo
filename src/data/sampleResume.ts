import { ResumeData, ResumeTemplate } from '../types/resume';

export const STORAGE_KEY_DATA = 'resume_builder_student_data_v1';
export const STORAGE_KEY_TEMPLATE = 'resume_builder_student_template_v1';

export const SAMPLE_RESUME_DATA: ResumeData = {
  fullName: 'Maya Patel',
  email: 'maya.patel@university.edu',
  phone: '(415) 555-0194',
  objective:
    'Detail-oriented Computer Science graduating senior seeking an entry-level Software Engineering role. Passionate about building accessible web applications, writing clean maintainable code, and collaborating on user-centered products.',
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. in Computer Science',
      institution: 'State University of California',
      year: 'Expected May 2026',
      details: 'GPA: 3.82 / 4.0 · Dean’s Honor List (6 semesters) · Relevant Coursework: Data Structures, Algorithms, Web Development, Database Systems',
    },
  ],
  skills: [
    'JavaScript',
    'TypeScript',
    'React',
    'HTML & CSS',
    'Python',
    'SQL',
    'Git & GitHub',
    'REST APIs',
    'Figma',
    'Problem Solving',
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Campus Study Group Finder',
      technologies: 'React, TypeScript, Tailwind CSS',
      period: 'Jan 2026 – Apr 2026',
      description:
        'Built a responsive web app helping 250+ students organize course-specific study sessions by subject and time slot.\nDesigned an intuitive filtering interface that reduced session search time and improved weekly student sign-ups.',
    },
    {
      id: 'proj-2',
      title: 'Personal Budget & Expense Tracker',
      technologies: 'JavaScript, Chart.js, LocalStorage',
      period: 'Sep 2025 – Dec 2025',
      description:
        'Developed a browser-based finance dashboard tailored for college students to categorize monthly tuition, rent, and dining expenses.\nImplemented CSV export and automatic spending alerts without requiring external account setup.',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      role: 'Undergraduate Teaching Assistant — Intro to Programming',
      organization: 'Department of Computer Science',
      period: 'Sep 2025 – Present',
      description:
        'Led weekly lab sessions for 35 first-year students, guiding debugging fundamentals and code readability.\nGraded programming assignments with constructive feedback and held 4 weekly office hours.',
    },
  ],
};

export const EMPTY_RESUME_DATA: ResumeData = {
  fullName: '',
  email: '',
  phone: '',
  objective: '',
  education: [
    {
      id: 'edu-empty-1',
      degree: '',
      institution: '',
      year: '',
      details: '',
    },
  ],
  skills: [],
  projects: [
    {
      id: 'proj-empty-1',
      title: '',
      technologies: '',
      period: '',
      description: '',
    },
  ],
  experience: [],
};

export const SUGGESTED_STUDENT_SKILLS = [
  'Communication',
  'Teamwork',
  'Python',
  'JavaScript',
  'Microsoft Excel',
  'Data Analysis',
  'SQL',
  'Project Management',
  'Public Speaking',
  'Git',
];

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function loadSavedResumeData(): ResumeData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_DATA);
    if (!raw) return SAMPLE_RESUME_DATA;
    const parsed = JSON.parse(raw) as Partial<ResumeData>;
    if (!parsed || typeof parsed !== 'object') return SAMPLE_RESUME_DATA;

    return {
      fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      objective: typeof parsed.objective === 'string' ? parsed.objective : '',
      education: Array.isArray(parsed.education) ? parsed.education : [],
      skills: Array.isArray(parsed.skills)
        ? parsed.skills.filter((s): s is string => typeof s === 'string')
        : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      experience: Array.isArray(parsed.experience) ? parsed.experience : [],
    };
  } catch {
    return SAMPLE_RESUME_DATA;
  }
}

export function loadSavedTemplate(): ResumeTemplate {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_TEMPLATE);
    if (saved === 'classic' || saved === 'modern') {
      return saved;
    }
    return 'classic';
  } catch {
    return 'classic';
  }
}
