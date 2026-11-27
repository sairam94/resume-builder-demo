import { useEffect, useRef, useState } from 'react';
import { FileText } from 'lucide-react';
import { ResumeData, ResumeTemplate } from '../types/resume';
import {
  getActiveEducation,
  getActiveExperience,
  getActiveProjects,
  parseBullets,
} from '../utils/exportPdf';

interface ResumePreviewProps {
  data: ResumeData;
  template: ResumeTemplate;
  zoomMode: 'fit' | 'actual';
}

const SHEET_WIDTH = 816; // US Letter 8.5in at 96dpi
const SHEET_MIN_HEIGHT = 1056; // US Letter 11in at 96dpi

function hasAnyContent(data: ResumeData): boolean {
  return Boolean(
    data.fullName.trim() ||
      data.email.trim() ||
      data.phone.trim() ||
      data.objective.trim() ||
      data.skills.some((s) => s.trim()) ||
      getActiveEducation(data.education).length > 0 ||
      getActiveProjects(data.projects).length > 0 ||
      getActiveExperience(data.experience).length > 0
  );
}

function ClassicTemplate({ data }: { data: ResumeData }) {
  const education = getActiveEducation(data.education);
  const skills = data.skills.map((s) => s.trim()).filter(Boolean);
  const projects = getActiveProjects(data.projects);
  const experience = getActiveExperience(data.experience);
  const contactParts = [data.email.trim(), data.phone.trim()].filter(Boolean);

  return (
    <article
      className="bg-white text-[#111827] px-[56px] py-[50px]"
      style={{
        width: `${SHEET_WIDTH}px`,
        minHeight: `${SHEET_MIN_HEIGHT}px`,
        fontFamily: 'var(--font-serif)',
      }}
    >
      {/* Classic Editorial Header */}
      <header className="text-center pb-4 border-b-[1.5px] border-slate-900">
        <h1
          className="text-[30px] font-bold tracking-[-0.015em] text-[#0B0F19] leading-[1.15]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {data.fullName.trim() || 'Your Name'}
        </h1>
        {contactParts.length > 0 && (
          <p className="mt-2 text-[13px] tracking-[0.01em] text-slate-600 tabular-nums">
            {contactParts.join('   ·   ')}
          </p>
        )}
      </header>

      <div className="mt-6 space-y-[22px]">
        {/* Career Objective */}
        {data.objective.trim() && (
          <section>
            <h2
              className="text-[11.5px] font-bold tracking-[0.13em] uppercase text-[#0B0F19] pb-1 border-b border-slate-800/75"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Career Objective
            </h2>
            <p className="mt-2.5 text-[13.2px] leading-[1.6] text-slate-800 whitespace-pre-line">
              {data.objective.trim()}
            </p>
          </section>
        )}

        {/* Education */}
        {education.length > 0 && (
          <section>
            <h2
              className="text-[11.5px] font-bold tracking-[0.13em] uppercase text-[#0B0F19] pb-1 border-b border-slate-800/75"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Education
            </h2>
            <div className="mt-3 space-y-3.5">
              {education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3
                      className="text-[14.2px] font-bold text-[#0B0F19] leading-snug"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {edu.degree.trim() || 'Degree / Program'}
                    </h3>
                    {edu.year.trim() && (
                      <span className="text-[12.5px] text-slate-600 shrink-0 tabular-nums">
                        {edu.year.trim()}
                      </span>
                    )}
                  </div>
                  {edu.institution.trim() && (
                    <p className="text-[13.2px] italic text-slate-700 mt-0.5">
                      {edu.institution.trim()}
                    </p>
                  )}
                  {edu.details.trim() && (
                    <p className="text-[12.6px] leading-[1.52] text-slate-700 mt-1">
                      {edu.details.trim()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <section>
            <h2
              className="text-[11.5px] font-bold tracking-[0.13em] uppercase text-[#0B0F19] pb-1 border-b border-slate-800/75"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Skills
            </h2>
            <p className="mt-2.5 text-[13.2px] leading-[1.68] text-slate-800">
              {skills.join('  ·  ')}
            </p>
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section>
            <h2
              className="text-[11.5px] font-bold tracking-[0.13em] uppercase text-[#0B0F19] pb-1 border-b border-slate-800/75"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Projects
            </h2>
            <div className="mt-3 space-y-4">
              {projects.map((proj) => {
                const bullets = parseBullets(proj.description);
                return (
                  <div key={proj.id}>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3
                        className="text-[14.2px] font-bold text-[#0B0F19] leading-snug"
                        style={{ fontFamily: 'var(--font-serif)' }}
                      >
                        {proj.title.trim() || 'Project Title'}
                      </h3>
                      {proj.period.trim() && (
                        <span className="text-[12.5px] text-slate-600 shrink-0 tabular-nums">
                          {proj.period.trim()}
                        </span>
                      )}
                    </div>
                    {proj.technologies.trim() && (
                      <p className="text-[12.6px] italic text-slate-600 mt-0.5">
                        {proj.technologies.trim()}
                      </p>
                    )}
                    {bullets.length > 0 && (
                      <ul className="mt-1.5 space-y-1 pl-[18px] list-disc marker:text-slate-500 text-[13px] leading-[1.54] text-slate-800">
                        {bullets.map((line, idx) => (
                          <li key={idx} className="pl-0.5">
                            {line}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Internship or Work Experience (Optional) */}
        {experience.length > 0 && (
          <section>
            <h2
              className="text-[11.5px] font-bold tracking-[0.13em] uppercase text-[#0B0F19] pb-1 border-b border-slate-800/75"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Internship &amp; Work Experience
            </h2>
            <div className="mt-3 space-y-4">
              {experience.map((exp) => {
                const bullets = parseBullets(exp.description);
                return (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3
                        className="text-[14.2px] font-bold text-[#0B0F19] leading-snug"
                        style={{ fontFamily: 'var(--font-serif)' }}
                      >
                        {exp.role.trim() || 'Role / Position'}
                      </h3>
                      {exp.period.trim() && (
                        <span className="text-[12.5px] text-slate-600 shrink-0 tabular-nums">
                          {exp.period.trim()}
                        </span>
                      )}
                    </div>
                    {exp.organization.trim() && (
                      <p className="text-[13.2px] italic text-slate-700 mt-0.5">
                        {exp.organization.trim()}
                      </p>
                    )}
                    {bullets.length > 0 && (
                      <ul className="mt-1.5 space-y-1 pl-[18px] list-disc marker:text-slate-500 text-[13px] leading-[1.54] text-slate-800">
                        {bullets.map((line, idx) => (
                          <li key={idx} className="pl-0.5">
                            {line}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}

function ModernTemplate({ data }: { data: ResumeData }) {
  const education = getActiveEducation(data.education);
  const skills = data.skills.map((s) => s.trim()).filter(Boolean);
  const projects = getActiveProjects(data.projects);
  const experience = getActiveExperience(data.experience);
  const contactParts = [data.email.trim(), data.phone.trim()].filter(Boolean);

  const hasSidebar = education.length > 0 || skills.length > 0;

  return (
    <article
      className="bg-white text-slate-900 flex flex-col"
      style={{
        width: `${SHEET_WIDTH}px`,
        minHeight: `${SHEET_MIN_HEIGHT}px`,
        fontFamily: 'var(--font-sans)',
      }}
    >
      {/* Crisp Contemporary Header */}
      <header className="bg-[#F9FAFB] px-[48px] pt-[42px] pb-[30px] border-b border-slate-200">
        <div className="w-10 h-[3px] bg-[#1E3A8A] mb-4" aria-hidden="true" />
        <h1
          className="text-[31px] font-bold tracking-[-0.025em] text-slate-950 leading-[1.12]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {data.fullName.trim() || 'Your Name'}
        </h1>
        {contactParts.length > 0 && (
          <p className="mt-2.5 text-[13px] text-slate-600 font-medium tabular-nums tracking-[0.005em]">
            {contactParts.join('   ·   ')}
          </p>
        )}
      </header>

      {/* Two-Column Structured Body (collapses cleanly if sidebar has no items) */}
      <div
        className={`flex-1 px-[48px] py-[36px] ${
          hasSidebar ? 'grid grid-cols-[224px_1fr] gap-9' : ''
        }`}
      >
        {/* Left Rail: Education + Skills */}
        {hasSidebar && (
          <aside className="pr-7 border-r border-slate-200/90 space-y-7">
            {education.length > 0 && (
              <section>
                <h2
                  className="text-[10.5px] font-bold tracking-[0.13em] uppercase text-[#1E3A8A] pb-1.5 border-b border-slate-200"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Education
                </h2>
                <div className="mt-3.5 space-y-4">
                  {education.map((edu) => (
                    <div key={edu.id}>
                      <h3
                        className="text-[13.2px] font-bold text-slate-950 leading-snug"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {edu.degree.trim() || 'Degree / Program'}
                      </h3>
                      {edu.institution.trim() && (
                        <p className="text-[12.4px] font-medium text-slate-700 mt-0.5 leading-snug">
                          {edu.institution.trim()}
                        </p>
                      )}
                      {edu.year.trim() && (
                        <p className="text-[11.8px] text-slate-500 mt-1 tabular-nums">
                          {edu.year.trim()}
                        </p>
                      )}
                      {edu.details.trim() && (
                        <p className="text-[11.8px] leading-[1.52] text-slate-600 mt-1.5">
                          {edu.details.trim()}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {skills.length > 0 && (
              <section>
                <h2
                  className="text-[10.5px] font-bold tracking-[0.13em] uppercase text-[#1E3A8A] pb-1.5 border-b border-slate-200"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Skills
                </h2>
                <ul className="mt-3 space-y-1.5 text-[12.6px] text-slate-800">
                  {skills.map((skill, idx) => (
                    <li key={`${skill}-${idx}`} className="flex items-start gap-2">
                      <span
                        className="text-[#1E3A8A]/70 select-none leading-snug"
                        aria-hidden="true"
                      >
                        •
                      </span>
                      <span className="leading-snug">{skill}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        )}

        {/* Main Column: Objective, Projects, Experience */}
        <main className="space-y-7">
          {data.objective.trim() && (
            <section>
              <h2
                className="text-[10.5px] font-bold tracking-[0.13em] uppercase text-[#1E3A8A] pb-1.5 border-b border-slate-200"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Career Objective
              </h2>
              <p className="mt-3 text-[13px] leading-[1.64] text-slate-700 whitespace-pre-line">
                {data.objective.trim()}
              </p>
            </section>
          )}

          {projects.length > 0 && (
            <section>
              <h2
                className="text-[10.5px] font-bold tracking-[0.13em] uppercase text-[#1E3A8A] pb-1.5 border-b border-slate-200"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Projects
              </h2>
              <div className="mt-3.5 space-y-5">
                {projects.map((proj) => {
                  const bullets = parseBullets(proj.description);
                  return (
                    <div key={proj.id}>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3
                          className="text-[13.8px] font-bold text-slate-950 leading-snug"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {proj.title.trim() || 'Project Title'}
                        </h3>
                        {proj.period.trim() && (
                          <span className="text-[11.8px] text-slate-500 shrink-0 tabular-nums">
                            {proj.period.trim()}
                          </span>
                        )}
                      </div>
                      {proj.technologies.trim() && (
                        <p className="text-[12px] font-medium text-[#1E3A8A] mt-0.5">
                          {proj.technologies.trim()}
                        </p>
                      )}
                      {bullets.length > 0 && (
                        <ul className="mt-2 space-y-1.5 pl-4 list-disc marker:text-slate-400 text-[12.6px] leading-[1.56] text-slate-700">
                          {bullets.map((line, idx) => (
                            <li key={idx} className="pl-0.5">
                              {line}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {experience.length > 0 && (
            <section>
              <h2
                className="text-[10.5px] font-bold tracking-[0.13em] uppercase text-[#1E3A8A] pb-1.5 border-b border-slate-200"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Experience
              </h2>
              <div className="mt-3.5 space-y-5">
                {experience.map((exp) => {
                  const bullets = parseBullets(exp.description);
                  return (
                    <div key={exp.id}>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3
                          className="text-[13.8px] font-bold text-slate-950 leading-snug"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {exp.role.trim() || 'Role / Position'}
                        </h3>
                        {exp.period.trim() && (
                          <span className="text-[11.8px] text-slate-500 shrink-0 tabular-nums">
                            {exp.period.trim()}
                          </span>
                        )}
                      </div>
                      {exp.organization.trim() && (
                        <p className="text-[12.4px] font-medium text-slate-600 mt-0.5">
                          {exp.organization.trim()}
                        </p>
                      )}
                      {bullets.length > 0 && (
                        <ul className="mt-2 space-y-1.5 pl-4 list-disc marker:text-slate-400 text-[12.6px] leading-[1.56] text-slate-700">
                          {bullets.map((line, idx) => (
                            <li key={idx} className="pl-0.5">
                              {line}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>
    </article>
  );
}

export default function ResumePreview({
  data,
  template,
  zoomMode,
}: ResumePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [sheetHeight, setSheetHeight] = useState(SHEET_MIN_HEIGHT);

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      if (zoomMode === 'actual') {
        setScale(1);
        return;
      }
      const horizontalPadding = window.innerWidth < 640 ? 24 : 56;
      const availableWidth = containerRef.current.clientWidth - horizontalPadding;
      if (availableWidth > 0) {
        setScale(Math.min(1, availableWidth / SHEET_WIDTH));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, [zoomMode]);

  useEffect(() => {
    const updateHeight = () => {
      if (sheetRef.current) {
        setSheetHeight(sheetRef.current.offsetHeight);
      }
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    if (sheetRef.current) {
      observer.observe(sheetRef.current);
    }
    return () => observer.disconnect();
  }, [data, template]);

  const populated = hasAnyContent(data);

  return (
    <div
      ref={containerRef}
      className="w-full flex justify-center items-start py-6 sm:py-8 px-3 sm:px-7 overflow-x-auto"
    >
      <div
        className="relative shrink-0 transition-[width,height] duration-150"
        style={{
          width: `${Math.round(SHEET_WIDTH * scale)}px`,
          height: `${Math.round(sheetHeight * scale)}px`,
        }}
      >
        <div
          ref={sheetRef}
          className="print-only-sheet resume-paper origin-top-left bg-white rounded-[2px]"
          style={{
            width: `${SHEET_WIDTH}px`,
            minHeight: `${SHEET_MIN_HEIGHT}px`,
            transform: `scale(${scale})`,
          }}
        >
          {!populated ? (
            <div
              className="flex flex-col items-center justify-center text-center px-16 text-slate-400"
              style={{ minHeight: `${SHEET_MIN_HEIGHT}px` }}
            >
              <FileText
                className="w-10 h-10 text-slate-300 mb-4"
                strokeWidth={1.4}
              />
              <p
                className="text-lg font-semibold text-slate-700"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Your resume document will appear here
              </p>
              <p className="mt-1.5 text-sm text-slate-500 max-w-sm leading-relaxed">
                Enter your details on the left, or click Load Sample to preview
                a completed student resume.
              </p>
            </div>
          ) : template === 'modern' ? (
            <ModernTemplate data={data} />
          ) : (
            <ClassicTemplate data={data} />
          )}
        </div>
      </div>
    </div>
  );
}
