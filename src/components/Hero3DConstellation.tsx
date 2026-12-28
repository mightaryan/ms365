import type { SectionId } from '../types';
import { MsProductLogo, type MsProductKey } from './MicrosoftLogos';

interface Hero3DConstellationProps {
  theme?: 'light' | 'dark';
  onNavigate: (section: SectionId) => void;
}

const PILLAR_NODES: { label: string; sub: string; section: SectionId; logo: MsProductKey }[] = [
  { label: 'Tenant Setup', sub: '500+ Guides & DNS', section: 'tenant', logo: 'entra' },
  { label: 'IT Tools Hub', sub: '12 Live IT Tools', section: 'tools', logo: 'powershell' },
  { label: 'AI & Newsroom', sub: 'Copilot & LinkedIn', section: 'news', logo: 'copilot' },
  { label: '3D Academy', sub: '30 Labs & 24 Certs', section: 'academy', logo: 'azure' },
  { label: 'Health & Errors', sub: '36+ Errors & ETA', section: 'health', logo: 'defender' },
  { label: 'Roadmaps', sub: 'Deprecations & CLI', section: 'roadmap', logo: 'teams' },
];

export function Hero3DConstellation({ onNavigate }: Hero3DConstellationProps) {
  return (
    <div className="relative flex flex-col">
      {/* Pure, unobstructed cute 3D Microsoft Logo + Orbiting Product Icons */}
      <div className="relative aspect-[16/10] sm:aspect-auto sm:h-[360px] w-full rounded-3xl overflow-hidden glass-card bg-[#effaf5] dark:bg-[#0d221c]">
        <img
          src="/images/ms-universe-3d.jpg"
          alt="3D Microsoft Logo surrounded by Teams, Windows 11, SharePoint, Copilot, Azure, OneDrive, and Outlook"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Interactive Jump Nodes (3x2 grid, zero truncation) */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {PILLAR_NODES.map((node) => (
          <button
            key={node.section}
            type="button"
            onClick={() => onNavigate(node.section)}
            className="glass-card glass-3d-hover rounded-2xl px-3 py-2.5 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <MsProductLogo product={node.logo} size={17} />
              <span className="text-xs font-bold text-[var(--text-primary)] whitespace-nowrap">
                {node.label}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)] whitespace-nowrap">{node.sub}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
