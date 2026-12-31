import React, { useState } from 'react';
import {
  X,
  ExternalLink,
  FileText,
  CheckCircle,
  Cpu,
  Zap,
  Code,
  GitBranch,
  Sparkles,
  Layers,
  Maximize2,
} from 'lucide-react';
import { ProjectCaseStudy, PlaygroundType } from '../../types';
import { sound } from '../../utils/soundEngine';

interface ProjectModalProps {
  project: ProjectCaseStudy | null;
  onClose: () => void;
  onOpenPlayground: (type: PlaygroundType) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose, onOpenPlayground }) => {
  const [isImageExpanded, setIsImageExpanded] = useState(false);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto glass-panel-glow rounded-3xl border border-[#6ee7d8]/30 shadow-2xl p-6 sm:p-10 text-white">
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick(600);
            onClose();
          }}
          aria-label="Close case study"
          className="absolute top-6 right-6 p-2.5 rounded-full glass-panel border border-white/10 hover:border-white/30 text-white/70 hover:text-white transition-all cursor-pointer z-10"
        >
          <X size={18} />
        </button>

        {project.id === 'mumbai-metro' && (
          <div className="route-strip">
            Versova <span>● ─── ● ─── ●</span> Ghatkopar
          </div>
        )}
        <h2 className="font-display font-bold text-3xl sm:text-5xl mb-4 tracking-tight pr-12">
          {project.id === 'mumbai-metro' ? 'Mumbai Metro' : 'Totoro mug & donut'}
        </h2>
        <p className="text-lg text-white/85 mb-6 max-w-xl">
          {project.id === 'mumbai-metro'
            ? 'At a busy interchange, choosing a destination is only half the problem. I designed a ticket flow that also helps riders decide where to board.'
            : 'I wanted the glaze to look soft next to a hard ceramic rim. Both catch the same light, so the difference comes down to shape and roughness.'}
        </p>

        {/* Photorealistic 3D Render Showcase (if available) */}
        {project.imageUrl && (
          <div className="mb-8 rounded-3xl overflow-hidden border border-white/15 bg-black/60 shadow-2xl">
            <div className="relative group">
              <img
                src={project.imageUrl}
                alt={project.title}
                referrerPolicy="no-referrer"
                className={`w-full object-cover transition-all duration-300 ${isImageExpanded ? 'max-h-[700px]' : 'max-h-[380px]'}`}
              />
              <div className="flex items-center justify-between py-2 px-4">
                <span>Blender · Cycles</span>
                <a href={project.imageUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-2 min-h-11 text-[#6ee7d8]"><Maximize2 size={15}/>Full image</a>
              </div>
            </div>

            {/* Render Breakdown Cards */}
            {project.renderDetails && (
              <details className="case-notes px-4">
                <summary>Materials and lighting</summary>
                {project.renderDetails.map(det=><p key={det.title} className="mb-3 text-white/80"><strong>{det.title}</strong> · {det.desc}</p>)}
              </details>
            )}
          </div>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center gap-3 mb-8 pb-6 border-b border-white/10">
          <button
            onClick={() => {
              sound.playClick(1100);
              onClose();
              onOpenPlayground(project.playgroundType);
            }}
            className="px-5 py-2.5 rounded-xl font-bold font-mono-code text-xs uppercase text-black bg-[#6ee7d8] hover:bg-white transition-all cursor-pointer flex items-center gap-2"
          >
            <Zap size={14} />
            <span>{project.id === 'mumbai-metro' ? 'Try the kiosk' : 'Explore materials'}</span>
          </button>

          {project.figmaUrl && (
            <a
              href={project.figmaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sound.playClick(1000)}
              className="px-4 py-2.5 rounded-xl bg-[#00a8e8]/20 hover:bg-[#00a8e8]/40 border border-[#00a8e8]/60 text-white text-xs font-mono-code flex items-center gap-2 transition-all font-semibold shadow-lg"
            >
              <Layers size={14} className="text-[#6ee7d8]" />
              <span>Open in Figma</span>
              <ExternalLink size={12} className="text-white/60" />
            </a>
          )}

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sound.playClick(1000)}
              className="px-4 py-2.5 rounded-xl glass-panel border border-white/20 hover:border-white text-xs font-mono-code flex items-center gap-2 transition-all"
            >
              <GitBranch size={14} />
              <span>GitHub Repository</span>
            </a>
          )}

          {project.paperUrl && project.paperUrl !== project.githubUrl && (
            <a
              href={project.paperUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sound.playClick(1000)}
              className="px-4 py-2.5 rounded-xl glass-panel border border-white/20 hover:border-white text-xs font-mono-code flex items-center gap-2 transition-all"
            >
              <FileText size={14} />
              <span>SIGGRAPH Paper</span>
            </a>
          )}
        </div>

        <details className="case-notes">
          <summary>Project notes and figures</summary>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3 mb-8 [overflow-wrap:anywhere]">
            {project.metrics.map((m, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                <div
                  className="text-lg font-display font-bold text-white mb-1"
                  style={{ color: project.accentColor }}
                >
                  {m.value}
                </div>
                <div className="text-[11px] font-mono-code text-white/50 uppercase">{m.label}</div>
              </div>
            ))}
          </div>

          {/* Technical Architecture Overview */}
          <div className="space-y-6 mb-8">
            <div>
              <h3 className="font-display font-bold text-lg text-white mb-2 flex items-center gap-2">
                <Cpu size={16} className="text-[#6ee7d8]" />
                <span>Design decisions</span>
              </h3>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed font-sans">
                {project.longDescription}
              </p>
            </div>

            {/* Highlights */}
            <div>
              <h4 className="font-mono-code font-bold text-xs text-[#f4a259] uppercase tracking-wider mb-3">
                Highlights
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {project.highlights.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs text-white/80"
                  >
                    <CheckCircle size={14} className="text-[#10b981] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </details>
        <details className="case-notes">
          <summary>Code and tools</summary>
          <div>
            <div>
              <h4 className="font-mono-code font-bold text-xs text-[#6ee7d8] uppercase tracking-wider mb-3 flex items-center gap-2">
                <Code size={14} />
                <span>Code excerpt</span>
              </h4>
              <pre className="p-4 rounded-2xl bg-[#06080e] border border-white/10 text-xs font-mono-code text-white/90 overflow-x-auto">
                <code>{project.codeSnippet}</code>
              </pre>
            </div>
          </div>

          {/* Tech Stack Badges */}
          <div className="flex flex-wrap items-center gap-2 pt-6 border-t border-white/10">
            <span className="text-xs font-mono-code text-white/40 mr-2">Tools</span>
            {project.techStack.map((tech, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono-code text-white/80"
              >
                {tech}
              </span>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
};
