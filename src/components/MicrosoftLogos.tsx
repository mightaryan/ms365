import type { ReactNode } from 'react';

export type MsProductKey =
  | 'm365'
  | 'azure'
  | 'copilot'
  | 'teams'
  | 'exchange'
  | 'entra'
  | 'intune'
  | 'sharepoint'
  | 'defender'
  | 'purview'
  | 'windows'
  | 'surface'
  | 'powershell'
  | 'graph'
  | 'onedrive'
  | 'powerbi'
  | 'powerplatform'
  | 'visualstudio'
  | 'outlook'
  | 'word'
  | 'excel'
  | 'powerpoint'
  | 'onenote'
  | 'loop'
  | 'planner'
  | 'sentinel'
  | 'fabric'
  | 'openai'
  | 'aks'
  | 'arc'
  | 'github'
  | 'linkedin';

export function MsProductLogo({
  product,
  size = 28,
  className = '',
}: {
  product: MsProductKey;
  size?: number;
  className?: string;
}) {
  const icons: Record<MsProductKey, ReactNode> = {
    m365: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <defs>
          <linearGradient id="ms-m365" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6366F1" />
            <stop offset="0.55" stopColor="#0EA5E9" />
            <stop offset="1" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <path d="M16 3L27 9.5V22.5L16 29L5 22.5V9.5L16 3Z" fill="url(#ms-m365)" fillOpacity="0.16" stroke="url(#ms-m365)" strokeWidth="2" />
        <path d="M16 7.5L23.5 11.8V20.2L16 24.5L8.5 20.2V11.8L16 7.5Z" fill="url(#ms-m365)" />
        <path d="M16 12L19.8 14.2V18.6L16 20.8L12.2 18.6V14.2L16 12Z" fill="#FFFFFF" fillOpacity="0.9" />
      </svg>
    ),
    azure: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <defs>
          <linearGradient id="ms-az" x1="4" y1="6" x2="28" y2="26" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" />
            <stop offset="1" stopColor="#0284C7" />
          </linearGradient>
        </defs>
        <path d="M14.5 5L5.5 24.5H12.2L18 11.5L14.5 5Z" fill="#0EA5E9" />
        <path d="M16.2 8.2L12.2 18.8H20.8L14.2 26.5H26.8L16.2 8.2Z" fill="url(#ms-az)" />
      </svg>
    ),
    copilot: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <defs>
          <linearGradient id="ms-cop-a" x1="4" y1="6" x2="20" y2="26" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" />
            <stop offset="1" stopColor="#10B981" />
          </linearGradient>
          <linearGradient id="ms-cop-b" x1="12" y1="6" x2="28" y2="26" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <path d="M11 7C7.5 7 5 9.6 5 13.5C5 19 8.5 24.5 13.5 24.5C15.8 24.5 17 22.8 17 20.5V12.5C17 9.2 14.4 7 11 7Z" fill="url(#ms-cop-a)" />
        <path d="M21 7.5C24.5 7.5 27 10.1 27 14C27 19.5 23.5 25 18.5 25C16.2 25 15 23.3 15 21V13C15 9.7 17.6 7.5 21 7.5Z" fill="url(#ms-cop-b)" fillOpacity="0.9" />
        <circle cx="11.5" cy="14" r="2" fill="#FFFFFF" />
        <circle cx="20.5" cy="14" r="2" fill="#FFFFFF" />
      </svg>
    ),
    teams: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <circle cx="22.5" cy="10.5" r="3" fill="#818CF8" />
        <rect x="17" y="14.5" width="10" height="9.5" rx="3.5" fill="#6366F1" />
        <rect x="5" y="9" width="14" height="14" rx="4" fill="#4F46E5" />
        <path d="M9.5 13H14.5M12 13V19.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
    exchange: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="6" y="7" width="20" height="18" rx="4" fill="#0284C7" />
        <path d="M6.8 10L16 17L25.2 10" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="4" y="10.5" width="12" height="12" rx="3" fill="#0369A1" stroke="#E0F2FE" strokeWidth="1" />
        <path d="M8 14H12M8 16.5H11M8 19H12" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
    outlook: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="10" y="6" width="17" height="20" rx="3.5" fill="#0EA5E9" />
        <path d="M10 12L18.5 18L27 12" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
        <rect x="4" y="10" width="13" height="13" rx="3" fill="#0369A1" stroke="#FFFFFF" strokeWidth="1.2" />
        <circle cx="10.5" cy="16.5" r="3.4" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
    ),
    word: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="10" y="5" width="17" height="22" rx="3" fill="#2563EB" />
        <path d="M14 10H24M14 14.5H24M14 19H24M14 23H21" stroke="#BFDBFE" strokeWidth="2" strokeLinecap="round" />
        <rect x="4" y="9" width="13" height="14" rx="3" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.2" />
        <path d="M7.3 13L9 19L10.5 14.5L12 19L13.7 13" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    excel: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="10" y="5" width="17" height="22" rx="3" fill="#16A34A" />
        <path d="M15 5V27M10 12H27M10 19H27" stroke="#BBF7D0" strokeWidth="1.4" />
        <rect x="4" y="9" width="13" height="14" rx="3" fill="#15803D" stroke="#FFFFFF" strokeWidth="1.2" />
        <path d="M8 13L13 19M13 13L8 19" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
    powerpoint: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <circle cx="18" cy="16" r="10.5" fill="#EA580C" />
        <path d="M18 5.5A10.5 10.5 0 0 1 28.5 16H18V5.5Z" fill="#FB923C" />
        <rect x="4" y="9.5" width="13" height="13" rx="3" fill="#C2410C" stroke="#FFFFFF" strokeWidth="1.2" />
        <path d="M8.5 19.5V13H11C12.2 13 13 13.7 13 14.8C13 16 12.2 16.7 11 16.7H8.5" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    onenote: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="10" y="5" width="17" height="22" rx="3" fill="#9333EA" />
        <path d="M23 5V11M23 14V20" stroke="#E9D5FF" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="4" y="9.5" width="13" height="13" rx="3" fill="#7E22CE" stroke="#FFFFFF" strokeWidth="1.2" />
        <path d="M8 19V13L13 19V13" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    loop: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M16 5C9.9 5 5 9.9 5 16V27H16C22.1 27 27 22.1 27 16C27 9.9 22.1 5 16 5Z" fill="#10B981" />
        <path d="M16 10.5C12.9 10.5 10.5 12.9 10.5 16V21.5H16C19.1 21.5 21.5 19.1 21.5 16C21.5 12.9 19.1 10.5 16 10.5Z" fill="#38BDF8" />
        <circle cx="15" cy="16.5" r="2.8" fill="#FFFFFF" />
      </svg>
    ),
    planner: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="5" y="6" width="6" height="20" rx="2.5" fill="#059669" />
        <rect x="13" y="6" width="6" height="15" rx="2.5" fill="#10B981" />
        <rect x="21" y="6" width="6" height="10" rx="2.5" fill="#34D399" />
      </svg>
    ),
    entra: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M16 4L28 19L16 28L4 19L16 4Z" fill="#0EA5E9" fillOpacity="0.22" stroke="#0284C7" strokeWidth="1.8" />
        <path d="M16 7.5L23.5 18.5L16 24.5L8.5 18.5L16 7.5Z" fill="#0284C7" />
        <path d="M16 11.5L20 18L16 21.5L12 18L16 11.5Z" fill="#BAE6FD" />
      </svg>
    ),
    intune: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="5" y="7" width="19" height="13" rx="2.5" fill="#0EA5E9" />
        <rect x="7.5" y="9.5" width="14" height="8" rx="1" fill="#E0F2FE" />
        <rect x="19" y="13" width="8" height="13" rx="2" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.2" />
        <circle cx="23" cy="23.5" r="0.9" fill="#FFFFFF" />
      </svg>
    ),
    sharepoint: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <circle cx="15" cy="12" r="7" fill="#0D9488" />
        <circle cx="22" cy="17.5" r="5.5" fill="#14B8A6" />
        <circle cx="14" cy="22" r="4.5" fill="#2DD4BF" />
        <rect x="5" y="11" width="12" height="12" rx="3" fill="#0F766E" />
        <text x="11" y="20" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="800">S</text>
      </svg>
    ),
    defender: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M16 4L26 8V15.5C26 21.8 21.6 26.7 16 28.5C10.4 26.7 6 21.8 6 15.5V8L16 4Z" fill="#0284C7" />
        <path d="M16 7L23 9.8V15.2C23 20.1 19.9 23.9 16 25.4V7Z" fill="#38BDF8" fillOpacity="0.6" />
        <path d="M12.5 16.5L15 19L20 13.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    sentinel: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M16 4L26 9.5V16.5C26 22.2 21.4 26.8 16 28.5C10.6 26.8 6 22.2 6 16.5V9.5L16 4Z" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
        <circle cx="16" cy="15.5" r="4.5" stroke="#38BDF8" strokeWidth="2" />
        <circle cx="16" cy="15.5" r="1.8" fill="#10B981" />
      </svg>
    ),
    purview: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <circle cx="12" cy="16" r="6" fill="#0EA5E9" fillOpacity="0.85" />
        <circle cx="20" cy="16" r="6" fill="#10B981" fillOpacity="0.85" />
        <circle cx="16" cy="16" r="3.2" fill="#FFFFFF" />
      </svg>
    ),
    windows: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="5" y="5" width="10" height="10" rx="2" fill="#0EA5E9" />
        <rect x="17" y="5" width="10" height="10" rx="2" fill="#38BDF8" />
        <rect x="5" y="17" width="10" height="10" rx="2" fill="#0284C7" />
        <rect x="17" y="17" width="10" height="10" rx="2" fill="#10B981" />
      </svg>
    ),
    surface: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="5" y="6" width="22" height="15" rx="2.5" fill="#10B981" fillOpacity="0.2" stroke="#059669" strokeWidth="1.8" />
        <rect x="7.5" y="8.5" width="17" height="10" rx="1" fill="#0EA5E9" fillOpacity="0.28" />
        <path d="M3 23.5H29L27 26H5L3 23.5Z" fill="#059669" />
      </svg>
    ),
    powershell: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="4" y="6" width="24" height="20" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
        <path d="M9.5 12L14.5 16L9.5 20" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16.5 20H22.5" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
    graph: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <circle cx="8" cy="16" r="3" fill="#10B981" />
        <circle cx="24" cy="9" r="3" fill="#0EA5E9" />
        <circle cx="24" cy="23" r="3" fill="#14B8A6" />
        <circle cx="16" cy="16" r="3.5" fill="#059669" />
        <path d="M10.5 16H13M18.8 14.2L21.5 10.8M18.8 17.8L21.5 21.2" stroke="#10B981" strokeWidth="1.8" />
      </svg>
    ),
    onedrive: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M12.5 12C9 12 6 14.8 6 18.2C6 21.5 8.7 24 12 24H21.5C24.5 24 27 21.7 27 18.8C27 16.2 25 14 22.5 13.8C21.2 10.8 18.3 8.8 15 8.8C12.3 8.8 10 10.2 8.7 12.4" fill="#0EA5E9" />
        <path d="M13 15.5C10.5 15.5 8.5 17.4 8.5 19.8C8.5 22.1 10.4 24 12.8 24H22C24.2 24 26 22.3 26 20.2C26 18.3 24.5 16.8 22.6 16.7C21.6 14.8 19.6 13.5 17.2 13.5C15.4 13.5 13.9 14.3 13 15.5Z" fill="#38BDF8" />
      </svg>
    ),
    powerbi: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="6" y="16" width="5" height="11" rx="2" fill="#D97706" />
        <rect x="13.5" y="11" width="5" height="16" rx="2" fill="#F59E0B" />
        <rect x="21" y="6" width="5" height="21" rx="2" fill="#FBBF24" />
      </svg>
    ),
    powerplatform: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M16 5L26 14.5L16 27L6 14.5L16 5Z" fill="#0EA5E9" fillOpacity="0.22" stroke="#0284C7" strokeWidth="1.8" />
        <path d="M16 9L22.5 15L16 23L9.5 15L16 9Z" fill="#10B981" />
        <circle cx="16" cy="15.5" r="2.6" fill="#FBBF24" />
      </svg>
    ),
    fabric: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M7 9.5C7 7 9.2 5 11.8 5H24L21 12.5H11.5C9 12.5 7 14 7 16.5V9.5Z" fill="#10B981" />
        <path d="M7 15.5C7 13.5 8.8 12 11 12H22.5L19.5 19.5H11.5C9 19.5 7 21 7 23.2V15.5Z" fill="#14B8A6" />
        <path d="M7 22C7 20 8.8 18.8 11 18.8H19L16.5 26.5H11.5C9 26.5 7 24.8 7 22Z" fill="#0284C7" />
      </svg>
    ),
    openai: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <circle cx="16" cy="16" r="11" fill="#0EA5E9" fillOpacity="0.18" stroke="#0284C7" strokeWidth="1.8" />
        <path d="M16 7.5L23.5 11.8V20.2L16 24.5L8.5 20.2V11.8L16 7.5Z" stroke="#10B981" strokeWidth="2" />
        <circle cx="16" cy="16" r="3.4" fill="#8B5CF6" />
      </svg>
    ),
    aks: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M16 4L27 10V22L16 28L5 22V10L16 4Z" fill="#0284C7" />
        <rect x="10" y="10" width="5" height="5" rx="1" fill="#E0F2FE" />
        <rect x="17" y="10" width="5" height="5" rx="1" fill="#34D399" />
        <rect x="13.5" y="17" width="5" height="5" rx="1" fill="#FFFFFF" />
      </svg>
    ),
    arc: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M6 21C6 13.8 10.5 8 16 8C21.5 8 26 13.8 26 21" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
        <circle cx="8" cy="21" r="3" fill="#10B981" />
        <circle cx="16" cy="15" r="3.2" fill="#0284C7" />
        <circle cx="24" cy="21" r="3" fill="#F59E0B" />
      </svg>
    ),
    github: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <circle cx="16" cy="16" r="11.5" fill="#111827" stroke="#34D399" strokeWidth="1.5" />
        <circle cx="12" cy="13" r="1.8" fill="#FFFFFF" />
        <circle cx="20" cy="13" r="1.8" fill="#FFFFFF" />
        <path d="M11 20C12.5 22 19.5 22 21 20" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    linkedin: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <rect x="4" y="4" width="24" height="24" rx="6" fill="#0A66C2" />
        <circle cx="10.5" cy="10.5" r="1.8" fill="#FFFFFF" />
        <rect x="9" y="14" width="3" height="9.5" rx="1" fill="#FFFFFF" />
        <path d="M15 23.5V14H18V15.4C18.7 14.4 19.8 13.8 21.1 13.8C23.4 13.8 24.5 15.3 24.5 17.8V23.5H21.5V18.3C21.5 17.1 20.9 16.4 19.8 16.4C18.7 16.4 18 17.1 18 18.3V23.5H15Z" fill="#FFFFFF" />
      </svg>
    ),
    visualstudio: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
        <path d="M22.5 5L11.5 15.5L7 12L5 13.5V18.5L7 20L11.5 16.5L22.5 27L27 25V7L22.5 5Z" fill="#8B5CF6" />
        <path d="M22.5 10V22L14.8 16L22.5 10Z" fill="#DDD6FE" />
      </svg>
    ),
  };

  return <>{icons[product] || icons.m365}</>;
}

export function inferProductLogo(text = ''): MsProductKey {
  const t = text.toLowerCase();
  if (t.includes('linkedin')) return 'linkedin';
  if (t.includes('copilot')) return 'copilot';
  if (t.includes('openai') || t.includes('ai foundry') || t.includes('rag')) return 'openai';
  if (t.includes('fabric') || t.includes('onelake')) return 'fabric';
  if (t.includes('sentinel')) return 'sentinel';
  if (t.includes('kubernetes') || t.includes('aks')) return 'aks';
  if (t.includes('azure arc')) return 'arc';
  if (t.includes('github')) return 'github';
  if (t.includes('outlook')) return 'outlook';
  if (t.includes('word')) return 'word';
  if (t.includes('excel')) return 'excel';
  if (t.includes('powerpoint')) return 'powerpoint';
  if (t.includes('onenote')) return 'onenote';
  if (t.includes('loop')) return 'loop';
  if (t.includes('planner')) return 'planner';
  if (t.includes('surface')) return 'surface';
  if (t.includes('windows')) return 'windows';
  if (t.includes('teams')) return 'teams';
  if (t.includes('exchange') || t.includes('mail')) return 'exchange';
  if (t.includes('entra') || t.includes('identity') || t.includes('conditional access')) return 'entra';
  if (t.includes('intune') || t.includes('autopilot')) return 'intune';
  if (t.includes('sharepoint')) return 'sharepoint';
  if (t.includes('onedrive')) return 'onedrive';
  if (t.includes('defender') || t.includes('security')) return 'defender';
  if (t.includes('purview') || t.includes('compliance') || t.includes('dlp')) return 'purview';
  if (t.includes('power bi')) return 'powerbi';
  if (t.includes('power automate') || t.includes('power platform') || t.includes('power apps')) return 'powerplatform';
  if (t.includes('powershell') || t.includes('cli')) return 'powershell';
  if (t.includes('graph')) return 'graph';
  if (t.includes('visual studio') || t.includes('vs code')) return 'visualstudio';
  if (t.includes('azure')) return 'azure';
  return 'm365';
}
