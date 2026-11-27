import { useEffect, useRef, useState } from 'react';
import { Check, Download, RotateCcw, Trash2 } from 'lucide-react';
import ResumeForm from './components/ResumeForm';
import ResumePreview from './components/ResumePreview';
import {
  EMPTY_RESUME_DATA,
  loadSavedResumeData,
  loadSavedTemplate,
  SAMPLE_RESUME_DATA,
  STORAGE_KEY_DATA,
  STORAGE_KEY_TEMPLATE,
} from './data/sampleResume';
import { ResumeData, ResumeTemplate } from './types/resume';
import { downloadResumePdf } from './utils/exportPdf';

const NAV_SECTIONS = [
  { id: 'section-personal', label: 'Personal' },
  { id: 'section-education', label: 'Education' },
  { id: 'section-skills', label: 'Skills' },
  { id: 'section-projects', label: 'Projects' },
  { id: 'section-experience', label: 'Experience' },
] as const;

type SectionId = (typeof NAV_SECTIONS)[number]['id'];

export default function App() {
  const [resumeData, setResumeData] = useState<ResumeData>(() =>
    loadSavedResumeData()
  );
  const [template, setTemplate] = useState<ResumeTemplate>(() =>
    loadSavedTemplate()
  );
  const [zoomMode, setZoomMode] = useState<'fit' | 'actual'>('fit');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [activeSection, setActiveSection] = useState<SectionId>('section-personal');
  const [undoSnapshot, setUndoSnapshot] = useState<{
    data: ResumeData;
    message: string;
  } | null>(null);
  const [downloadFeedback, setDownloadFeedback] = useState(false);

  const formPaneRef = useRef<HTMLDivElement>(null);

  // Persist resume details to localStorage on every change
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(resumeData));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }, [resumeData]);

  // Persist selected template to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_TEMPLATE, template);
    } catch {
      // Ignore storage errors gracefully
    }
  }, [template]);

  // Highlight active section in top nav as user scrolls the editor pane
  useEffect(() => {
    const pane = formPaneRef.current;
    if (!pane) return;

    const handleScroll = () => {
      const paneRect = pane.getBoundingClientRect();
      let current: SectionId = 'section-personal';

      for (const sec of NAV_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const offsetFromTop = el.getBoundingClientRect().top - paneRect.top;
        if (offsetFromTop <= 120) {
          current = sec.id;
        }
      }
      setActiveSection(current);
    };

    pane.addEventListener('scroll', handleScroll, { passive: true });
    return () => pane.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLoadSample = () => {
    setUndoSnapshot({
      data: resumeData,
      message: 'Sample student resume loaded.',
    });
    setResumeData(SAMPLE_RESUME_DATA);
  };

  const handleClearForm = () => {
    setUndoSnapshot({
      data: resumeData,
      message: 'All form fields cleared.',
    });
    setResumeData(EMPTY_RESUME_DATA);
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    setResumeData(undoSnapshot.data);
    setUndoSnapshot(null);
  };

  const handleFormChange = (next: ResumeData) => {
    setResumeData(next);
    if (undoSnapshot) {
      setUndoSnapshot(null);
    }
  };

  const handleDownloadPdf = () => {
    downloadResumePdf(resumeData, template);
    setDownloadFeedback(true);
    window.setTimeout(() => setDownloadFeedback(false), 2000);
  };

  const scrollToSection = (sectionId: SectionId) => {
    setActiveSection(sectionId);
    setMobileView('edit');
    window.requestAnimationFrame(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#ECEFF3] text-slate-900 lg:overflow-hidden">
      {/* Top Bar: Clean 3-zone contract */}
      <header className="no-print sticky top-0 z-30 h-14 sm:h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200/90 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveSection('section-personal');
            formPaneRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="text-[17px] font-bold tracking-[-0.02em] text-slate-950 whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Resume Builder
        </a>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Resume sections"
          className="hidden md:flex items-center gap-7 text-[13.5px] font-medium"
        >
          {NAV_SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-slate-950 font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {sec.label}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-[19px] sm:-bottom-[22px] h-[2px] bg-[#1E3A8A]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2 text-[13.5px] font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] active:scale-[0.985] rounded-lg shadow-[0_1px_2px_rgba(15,23,42,0.16)] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
          >
            {downloadFeedback ? (
              <Check className="w-4 h-4" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{downloadFeedback ? 'Downloaded' : 'Download PDF'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Edit / Preview Switcher */}
      <div className="no-print lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between gap-3">
        <div
          className="grid grid-cols-2 w-full p-1 bg-slate-100 rounded-lg"
          role="tablist"
          aria-label="Workspace view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileView === 'edit'}
            onClick={() => setMobileView('edit')}
            className={`py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
              mobileView === 'edit'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Edit Details
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileView === 'preview'}
            onClick={() => setMobileView('preview')}
            className={`py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
              mobileView === 'preview'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Live Preview
          </button>
        </div>
      </div>

      {/* Main Two-Section Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row lg:overflow-hidden">
        {/* Left Section: Details Form */}
        <section
          aria-label="Resume details form"
          className={`no-print flex-col bg-white lg:border-r lg:border-slate-200/90 lg:w-[46%] xl:w-[44%] lg:min-w-[460px] lg:max-w-[620px] lg:flex lg:overflow-hidden ${
            mobileView === 'edit' ? 'flex' : 'hidden'
          }`}
        >
          {/* Editor Utility Bar */}
          <div className="px-5 sm:px-8 py-3 border-b border-slate-200/80 bg-[#FAFBFD] flex items-center justify-between gap-4 shrink-0">
            <p className="text-xs text-slate-500 truncate">
              Saved automatically in this browser
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-200/60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Load Sample
              </button>
              <button
                type="button"
                onClick={handleClearForm}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
          </div>

          {/* Inline Undo Notice */}
          {undoSnapshot && (
            <div className="px-5 sm:px-8 py-2.5 bg-[#EFF3FB] border-b border-slate-200/80 flex items-center justify-between gap-4 text-xs text-slate-800 shrink-0">
              <span>{undoSnapshot.message}</span>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleUndo}
                  className="font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                >
                  Undo
                </button>
                <button
                  type="button"
                  onClick={() => setUndoSnapshot(null)}
                  className="text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Scrollable Form Fields */}
          <div ref={formPaneRef} className="flex-1 lg:overflow-y-auto pane-scroll">
            <ResumeForm data={resumeData} onChange={handleFormChange} />
          </div>
        </section>

        {/* Right Section: Live Resume Preview */}
        <section
          aria-label="Live resume preview"
          className={`flex-1 flex-col preview-desk lg:flex lg:overflow-hidden ${
            mobileView === 'preview' ? 'flex' : 'hidden'
          }`}
        >
          {/* Preview Studio Toolbar: Template Switcher + Page Scale */}
          <div className="no-print px-4 sm:px-7 py-3 bg-[#E7EBEF]/90 backdrop-blur-xs border-b border-slate-300/60 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                Template
              </span>
              <div
                className="inline-flex items-center p-0.5 bg-slate-300/60 rounded-lg"
                role="radiogroup"
                aria-label="Resume template"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={template === 'classic'}
                  onClick={() => setTemplate('classic')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    template === 'classic'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Classic
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={template === 'modern'}
                  onClick={() => setTemplate('modern')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    template === 'modern'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Modern
                </button>
              </div>
            </div>

            <div className="hidden sm:flex items-center p-0.5 bg-slate-300/60 rounded-lg">
              <button
                type="button"
                onClick={() => setZoomMode('fit')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  zoomMode === 'fit'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Fit Page
              </button>
              <button
                type="button"
                onClick={() => setZoomMode('actual')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  zoomMode === 'actual'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                100%
              </button>
            </div>
          </div>

          {/* Live Paper Sheet Canvas */}
          <div className="flex-1 lg:overflow-y-auto pane-scroll">
            <ResumePreview
              data={resumeData}
              template={template}
              zoomMode={zoomMode}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
