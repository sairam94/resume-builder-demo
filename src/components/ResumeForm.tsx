import { KeyboardEvent, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeData,
} from '../types/resume';
import { createId, SUGGESTED_STUDENT_SKILLS } from '../data/sampleResume';

interface ResumeFormProps {
  data: ResumeData;
  onChange: (next: ResumeData) => void;
}

const inputClass =
  'w-full min-h-[42px] rounded-lg border border-slate-200/95 bg-white px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 shadow-[0_1px_2px_rgba(15,23,42,0.025)] transition-all duration-150 hover:border-slate-300 focus-visible:outline-none focus-visible:border-[#1E3A8A] focus-visible:ring-3 focus-visible:ring-[#1E3A8A]/10';

const labelClass = 'block text-[13px] font-medium text-slate-700 mb-1.5';

const sectionHeadingClass =
  'text-[15px] font-bold text-slate-950 tracking-[-0.015em]';

const entryGroupClass =
  'rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4 sm:p-5 space-y-4';

export default function ResumeForm({ data, onChange }: ResumeFormProps) {
  const [skillInput, setSkillInput] = useState('');

  const updateField = <K extends keyof ResumeData>(
    key: K,
    value: ResumeData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  // Education handlers
  const updateEducation = (
    id: string,
    field: keyof Omit<EducationItem, 'id'>,
    value: string
  ) => {
    updateField(
      'education',
      data.education.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const addEducation = () => {
    updateField('education', [
      ...data.education,
      {
        id: createId('edu'),
        degree: '',
        institution: '',
        year: '',
        details: '',
      },
    ]);
  };

  const removeEducation = (id: string) => {
    updateField(
      'education',
      data.education.filter((item) => item.id !== id)
    );
  };

  // Skills handlers
  const addSkill = (raw: string) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    const existingLower = new Set(data.skills.map((s) => s.toLowerCase()));
    const merged = [...data.skills];
    for (const part of parts) {
      if (!existingLower.has(part.toLowerCase())) {
        merged.push(part);
        existingLower.add(part.toLowerCase());
      }
    }
    updateField('skills', merged);
    setSkillInput('');
  };

  const handleSkillKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill(skillInput);
    }
  };

  const removeSkill = (index: number) => {
    updateField(
      'skills',
      data.skills.filter((_, i) => i !== index)
    );
  };

  // Projects handlers
  const updateProject = (
    id: string,
    field: keyof Omit<ProjectItem, 'id'>,
    value: string
  ) => {
    updateField(
      'projects',
      data.projects.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const addProject = () => {
    updateField('projects', [
      ...data.projects,
      {
        id: createId('proj'),
        title: '',
        technologies: '',
        period: '',
        description: '',
      },
    ]);
  };

  const removeProject = (id: string) => {
    updateField(
      'projects',
      data.projects.filter((item) => item.id !== id)
    );
  };

  // Experience handlers (optional)
  const updateExperience = (
    id: string,
    field: keyof Omit<ExperienceItem, 'id'>,
    value: string
  ) => {
    updateField(
      'experience',
      data.experience.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const addExperience = () => {
    updateField('experience', [
      ...data.experience,
      {
        id: createId('exp'),
        role: '',
        organization: '',
        period: '',
        description: '',
      },
    ]);
  };

  const removeExperience = (id: string) => {
    updateField(
      'experience',
      data.experience.filter((item) => item.id !== id)
    );
  };

  const availableSuggestions = SUGGESTED_STUDENT_SKILLS.filter(
    (s) =>
      !data.skills.some((existing) => existing.toLowerCase() === s.toLowerCase())
  );

  return (
    <div className="px-5 py-7 sm:px-8 sm:py-8 space-y-10">
      {/* 01. Personal Details & Career Objective */}
      <section id="section-personal" className="scroll-mt-6 space-y-5">
        <div>
          <h2 className={sectionHeadingClass}>01. Personal Details</h2>
          <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">
            Your contact information and a short career objective for recruiters.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="fullName" className={labelClass}>
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              value={data.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="e.g. Maya Patel"
              className={inputClass}
              autoComplete="name"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className={labelClass}>
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={data.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="maya.patel@university.edu"
                className={inputClass}
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone number
              </label>
              <input
                id="phone"
                type="tel"
                value={data.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="(415) 555-0194"
                className={inputClass}
                autoComplete="tel"
              />
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <label htmlFor="objective" className="text-[13px] font-medium text-slate-700">
                Career objective
              </label>
              <span className="text-xs text-slate-400">2–3 concise sentences</span>
            </div>
            <textarea
              id="objective"
              rows={3}
              value={data.objective}
              onChange={(e) => updateField('objective', e.target.value)}
              placeholder="Briefly state your degree, key strengths, and the role or internship you are targeting."
              className={`${inputClass} resize-y min-h-[96px] leading-relaxed`}
            />
          </div>
        </div>
      </section>

      {/* 02. Education */}
      <section
        id="section-education"
        className="scroll-mt-6 pt-9 border-t border-slate-200/80 space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className={sectionHeadingClass}>02. Education</h2>
            <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">
              List your degree, expected graduation, GPA, or relevant coursework.
            </p>
          </div>
          <button
            type="button"
            onClick={addEducation}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E3A8A] bg-[#EFF3FB] hover:bg-[#E2E9F8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Education
          </button>
        </div>

        {data.education.length === 0 ? (
          <div className="py-7 px-5 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-300/80 text-center">
            <p className="text-[13px] text-slate-600">
              No education entries added yet.
            </p>
            <button
              type="button"
              onClick={addEducation}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add your degree
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {data.education.map((edu, index) => (
              <div key={edu.id} className={entryGroupClass}>
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    Education {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeEducation(edu.id)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-500 hover:text-red-700 hover:bg-red-50/80 rounded-md transition-colors cursor-pointer"
                    aria-label={`Remove education ${index + 1}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>

                <div>
                  <label htmlFor={`edu-degree-${edu.id}`} className={labelClass}>
                    Degree or program
                  </label>
                  <input
                    id={`edu-degree-${edu.id}`}
                    type="text"
                    value={edu.degree}
                    onChange={(e) =>
                      updateEducation(edu.id, 'degree', e.target.value)
                    }
                    placeholder="e.g. B.S. in Computer Science"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor={`edu-inst-${edu.id}`} className={labelClass}>
                      College or university
                    </label>
                    <input
                      id={`edu-inst-${edu.id}`}
                      type="text"
                      value={edu.institution}
                      onChange={(e) =>
                        updateEducation(edu.id, 'institution', e.target.value)
                      }
                      placeholder="e.g. State University"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`edu-year-${edu.id}`} className={labelClass}>
                      Graduation year
                    </label>
                    <input
                      id={`edu-year-${edu.id}`}
                      type="text"
                      value={edu.year}
                      onChange={(e) =>
                        updateEducation(edu.id, 'year', e.target.value)
                      }
                      placeholder="e.g. Expected May 2026"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor={`edu-details-${edu.id}`} className={labelClass}>
                    GPA, honors, or coursework{' '}
                    <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    id={`edu-details-${edu.id}`}
                    type="text"
                    value={edu.details}
                    onChange={(e) =>
                      updateEducation(edu.id, 'details', e.target.value)
                    }
                    placeholder="e.g. GPA: 3.8 / 4.0 · Relevant Coursework: Algorithms, Databases"
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 03. Skills */}
      <section
        id="section-skills"
        className="scroll-mt-6 pt-9 border-t border-slate-200/80 space-y-4"
      >
        <div>
          <h2 className={sectionHeadingClass}>03. Skills</h2>
          <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">
            Add technical tools, languages, or soft skills. Press Enter or comma to add.
          </p>
        </div>

        <div className="flex gap-2.5">
          <input
            id="skill-input"
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={handleSkillKeyDown}
            placeholder="Type a skill (e.g. Python, Excel, Figma)"
            className={inputClass}
            aria-label="Add a skill"
          />
          <button
            type="button"
            onClick={() => addSkill(skillInput)}
            disabled={!skillInput.trim()}
            className="px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>

        {data.skills.length > 0 && (
          <div
            className="flex flex-wrap gap-2 pt-1"
            role="list"
            aria-label="Added skills"
          >
            {data.skills.map((skill, index) => (
              <button
                key={`${skill}-${index}`}
                type="button"
                onClick={() => removeSkill(index)}
                className="group inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-slate-800 bg-[#F3F5F8] border border-slate-200/80 hover:bg-red-50 hover:border-red-200 hover:text-red-700 rounded-lg transition-colors cursor-pointer"
                title={`Remove ${skill}`}
              >
                <span>{skill}</span>
                <X className="w-3.5 h-3.5 text-slate-400 group-hover:text-red-600 transition-colors" />
              </button>
            ))}
          </div>
        )}

        {data.skills.length < 4 && availableSuggestions.length > 0 && (
          <div className="pt-2">
            <p className="text-xs font-medium text-slate-500 mb-2">
              Quick add common skills:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {availableSuggestions.slice(0, 6).map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => addSkill(suggestion)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-slate-400" />
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 04. Projects */}
      <section
        id="section-projects"
        className="scroll-mt-6 pt-9 border-t border-slate-200/80 space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className={sectionHeadingClass}>04. Projects</h2>
            <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">
              Academic projects, capstones, or personal builds demonstrate real initiative.
            </p>
          </div>
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E3A8A] bg-[#EFF3FB] hover:bg-[#E2E9F8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Project
          </button>
        </div>

        {data.projects.length === 0 ? (
          <div className="py-7 px-5 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-300/80 text-center">
            <p className="text-[13px] text-slate-600">
              Showcase coursework or personal projects to strengthen your resume.
            </p>
            <button
              type="button"
              onClick={addProject}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add your first project
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {data.projects.map((proj, index) => (
              <div key={proj.id} className={entryGroupClass}>
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    Project {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeProject(proj.id)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-500 hover:text-red-700 hover:bg-red-50/80 rounded-md transition-colors cursor-pointer"
                    aria-label={`Remove project ${index + 1}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>

                <div>
                  <label htmlFor={`proj-title-${proj.id}`} className={labelClass}>
                    Project title
                  </label>
                  <input
                    id={`proj-title-${proj.id}`}
                    type="text"
                    value={proj.title}
                    onChange={(e) =>
                      updateProject(proj.id, 'title', e.target.value)
                    }
                    placeholder="e.g. Campus Study Group Finder"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor={`proj-tech-${proj.id}`} className={labelClass}>
                      Tools or technologies
                    </label>
                    <input
                      id={`proj-tech-${proj.id}`}
                      type="text"
                      value={proj.technologies}
                      onChange={(e) =>
                        updateProject(proj.id, 'technologies', e.target.value)
                      }
                      placeholder="e.g. React, Python, SQL"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`proj-period-${proj.id}`} className={labelClass}>
                      Date or term
                    </label>
                    <input
                      id={`proj-period-${proj.id}`}
                      type="text"
                      value={proj.period}
                      onChange={(e) =>
                        updateProject(proj.id, 'period', e.target.value)
                      }
                      placeholder="e.g. Spring 2026"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-1.5">
                    <label
                      htmlFor={`proj-desc-${proj.id}`}
                      className="text-[13px] font-medium text-slate-700"
                    >
                      Key highlights
                    </label>
                    <span className="text-xs text-slate-400">One bullet per line</span>
                  </div>
                  <textarea
                    id={`proj-desc-${proj.id}`}
                    rows={3}
                    value={proj.description}
                    onChange={(e) =>
                      updateProject(proj.id, 'description', e.target.value)
                    }
                    placeholder="Describe what you built and the outcome. Start a new line for each bullet point."
                    className={`${inputClass} resize-y min-h-[92px] leading-relaxed`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 05. Internship or Work Experience (Optional) */}
      <section
        id="section-experience"
        className="scroll-mt-6 pt-9 border-t border-slate-200/80 space-y-5 pb-10"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className={sectionHeadingClass}>
              05. Internship or Work Experience{' '}
              <span className="font-normal text-slate-400 text-[13px]">
                (Optional)
              </span>
            </h2>
            <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">
              Add internships, campus jobs, or volunteering. Leave empty if you have none yet.
            </p>
          </div>
          <button
            type="button"
            onClick={addExperience}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E3A8A] bg-[#EFF3FB] hover:bg-[#E2E9F8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Experience
          </button>
        </div>

        {data.experience.length === 0 ? (
          <div className="py-7 px-5 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-300/80 text-center">
            <p className="text-[13px] text-slate-600 leading-relaxed max-w-md mx-auto">
              No experience added — this section stays automatically hidden on
              your resume so your education, skills, and projects take center stage.
            </p>
            <button
              type="button"
              onClick={addExperience}
              className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add internship or role
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {data.experience.map((exp, index) => (
              <div key={exp.id} className={entryGroupClass}>
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    Experience {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeExperience(exp.id)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-500 hover:text-red-700 hover:bg-red-50/80 rounded-md transition-colors cursor-pointer"
                    aria-label={`Remove experience ${index + 1}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>

                <div>
                  <label htmlFor={`exp-role-${exp.id}`} className={labelClass}>
                    Role or job title
                  </label>
                  <input
                    id={`exp-role-${exp.id}`}
                    type="text"
                    value={exp.role}
                    onChange={(e) =>
                      updateExperience(exp.id, 'role', e.target.value)
                    }
                    placeholder="e.g. Software Engineering Intern or Teaching Assistant"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor={`exp-org-${exp.id}`} className={labelClass}>
                      Company or organization
                    </label>
                    <input
                      id={`exp-org-${exp.id}`}
                      type="text"
                      value={exp.organization}
                      onChange={(e) =>
                        updateExperience(exp.id, 'organization', e.target.value)
                      }
                      placeholder="e.g. Department of Computer Science"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`exp-period-${exp.id}`} className={labelClass}>
                      Duration
                    </label>
                    <input
                      id={`exp-period-${exp.id}`}
                      type="text"
                      value={exp.period}
                      onChange={(e) =>
                        updateExperience(exp.id, 'period', e.target.value)
                      }
                      placeholder="e.g. Jun 2025 – Aug 2025"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-1.5">
                    <label
                      htmlFor={`exp-desc-${exp.id}`}
                      className="text-[13px] font-medium text-slate-700"
                    >
                      Key contributions
                    </label>
                    <span className="text-xs text-slate-400">One bullet per line</span>
                  </div>
                  <textarea
                    id={`exp-desc-${exp.id}`}
                    rows={3}
                    value={exp.description}
                    onChange={(e) =>
                      updateExperience(exp.id, 'description', e.target.value)
                    }
                    placeholder="Highlight tasks, skills applied, and measurable outcomes."
                    className={`${inputClass} resize-y min-h-[92px] leading-relaxed`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
