import { useEffect, useState } from 'react';
import { Shield, Compass } from 'lucide-react';
import { useResolvedImageUrl } from '../hooks/useResolvedImageUrl';
import type { ProjectItem } from '../utils/portfolioLogic';

interface ProjectArtworkProps {
  project: ProjectItem;
  className?: string;
}

function SecurityMatrixArtwork() {
  return (
    <svg
      viewBox="0 0 800 600"
      role="img"
      aria-label="Layered geometric security inspection diagram in deep navy and soft white"
      className="h-full w-full object-cover"
    >
      <rect width="800" height="600" fill="#08132B" />
      <g stroke="#1E3561" strokeWidth="1">
        {[100, 200, 300, 400, 500, 600, 700].map((x) => (
          <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="600" />
        ))}
        {[100, 200, 300, 400, 500].map((y) => (
          <line key={`h-${y}`} x1="0" y1={y} x2="800" y2={y} />
        ))}
      </g>
      <g transform="translate(400 300)">
        <rect
          x="-210"
          y="-160"
          width="420"
          height="320"
          rx="12"
          fill="#0D1D3D"
          stroke="#4F70A8"
          strokeWidth="1.5"
        />
        <rect
          x="-150"
          y="-115"
          width="300"
          height="230"
          rx="8"
          fill="#10254D"
          stroke="#7FA2DB"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        <polygon
          points="0,-82 72,-44 72,30 0,88 -72,30 -72,-44"
          fill="#F1F5FA"
          fillOpacity="0.95"
        />
        <polygon
          points="0,-54 46,-28 46,20 0,58 -46,20 -46,-28"
          fill="#08132B"
        />
        <line x1="-260" y1="0" x2="-82" y2="0" stroke="#A3B5D1" strokeWidth="1.5" />
        <line x1="82" y1="0" x2="260" y2="0" stroke="#A3B5D1" strokeWidth="1.5" />
        <circle cx="-210" cy="0" r="5" fill="#F1F5FA" />
        <circle cx="210" cy="0" r="5" fill="#F1F5FA" />
        <circle cx="0" cy="-160" r="5" fill="#F1F5FA" />
        <circle cx="0" cy="160" r="5" fill="#F1F5FA" />
      </g>
    </svg>
  );
}

function IllustrationOrbitArtwork() {
  return (
    <svg
      viewBox="0 0 800 600"
      role="img"
      aria-label="Minimalist geometric orbital illustration in deep navy, slate indigo, and soft ivory"
      className="h-full w-full object-cover"
    >
      <rect width="800" height="600" fill="#F2F0EA" />
      <rect x="44" y="44" width="712" height="512" fill="#0B1835" />
      <g transform="translate(400 300)">
        <circle r="196" fill="none" stroke="#364E7C" strokeWidth="1.5" />
        <circle r="152" fill="none" stroke="#DCE3F0" strokeWidth="1" strokeDasharray="4 8" />
        <path
          d="M -170 60 A 185 185 0 0 1 170 60"
          fill="none"
          stroke="#F4F2EC"
          strokeWidth="2"
        />
        <circle cx="0" cy="-12" r="96" fill="#1D3360" />
        <path
          d="M 0 -108 A 96 96 0 0 1 96 -12 L 0 -12 Z"
          fill="#F4F2EC"
        />
        <circle cx="-54" cy="-38" r="24" fill="#F4F2EC" />
        <circle cx="118" cy="-102" r="14" fill="#7D96C4" />
        <line x1="-240" y1="88" x2="240" y2="88" stroke="#F4F2EC" strokeWidth="1.25" />
        <line x1="0" y1="-220" x2="0" y2="210" stroke="#364E7C" strokeWidth="1" />
        <circle cx="0" cy="88" r="9" fill="#0B1835" stroke="#F4F2EC" strokeWidth="2.5" />
      </g>
    </svg>
  );
}

export function ProjectArtwork({ project, className = '' }: ProjectArtworkProps) {
  const [imageError, setImageError] = useState(false);
  const { src: resolvedSrc } = useResolvedImageUrl(project.imageUrl);

  useEffect(() => {
    setImageError(false);
  }, [resolvedSrc]);

  if (project.svgVariant === 'security-matrix') {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-[#08132B] ${className}`}>
        <SecurityMatrixArtwork />
      </div>
    );
  }

  if (project.svgVariant === 'illustration-orbit') {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-[#F2F0EA] ${className}`}>
        <IllustrationOrbitArtwork />
      </div>
    );
  }

  if (!project.imageUrl || !resolvedSrc || imageError) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0A162E] via-[#12264B] to-[#060D1E] p-8 text-center text-[#F1F5FA] ${className}`}
      >
        {project.category === 'Cybersecurity' ? (
          <Shield className="h-8 w-8 opacity-80" aria-hidden="true" />
        ) : (
          <Compass className="h-8 w-8 opacity-80" aria-hidden="true" />
        )}
        <p className="font-display text-lg font-semibold tracking-tight">{project.title}</p>
        <p className="text-xs text-[#A3B5D1]">
          {project.category} · {project.year}
        </p>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={project.imageAlt}
      referrerPolicy="no-referrer"
      onError={() => setImageError(true)}
      className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${className}`}
    />
  );
}
