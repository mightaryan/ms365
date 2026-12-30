import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { SectionId } from '../types';
import { MsProductLogo, type MsProductKey } from './MicrosoftLogos';

interface Hero3DConstellationProps {
  theme?: 'light' | 'dark';
  onNavigate: (section: SectionId) => void;
}

interface OrbitAppNode {
  id: string;
  label: string;
  target: SectionId;
  ring: 1 | 2;
  slotIndex: number;
  gradient: string;
  shadow: string;
  icon: (size: number) => ReactNode;
}

const ORBIT_APPS: OrbitAppNode[] = [
  // --- Ring 1 (6 Core Cloud & Collaboration Apps) ---
  {
    id: 'teams',
    label: 'Microsoft Teams',
    target: 'health',
    ring: 1,
    slotIndex: 0,
    gradient: 'linear-gradient(145deg, #8e85f2 0%, #685cd9 55%, #5548c7 100%)',
    shadow:
      '0 12px 22px -7px rgba(85, 72, 199, 0.5), inset 2px 3px 5px rgba(255,255,255,0.48), inset -3px -4px 8px rgba(42, 34, 128, 0.45)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id="hero-tm-badge" x1="5" y1="9" x2="21" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5D50D6" />
            <stop offset="100%" stopColor="#3B2FA8" />
          </linearGradient>
        </defs>
        <circle cx="26.5" cy="11.5" r="2.7" fill="#5D51D4" />
        <rect x="22.5" y="15.2" width="7.5" height="9" rx="3.5" fill="#5D51D4" />
        <circle cx="19.5" cy="9.8" r="3.6" fill="#4B3EC4" />
        <rect x="13.5" y="14.2" width="11.5" height="12.5" rx="4.5" fill="#4B3EC4" />
        <rect x="5.5" y="10.2" width="15.2" height="15.2" rx="4" fill="url(#hero-tm-badge)" stroke="rgba(255,255,255,0.28)" strokeWidth="0.9" />
        <path d="M10.1 14.5H16.1M13.1 14.5V21.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'windows',
    label: 'Windows 11 / CSP',
    target: 'store',
    ring: 1,
    slotIndex: 1,
    gradient: 'linear-gradient(145deg, #529ef8 0%, #2f7ae5 55%, #1d5fd0 100%)',
    shadow:
      '0 12px 22px -7px rgba(29, 95, 208, 0.5), inset 2px 3px 5px rgba(255,255,255,0.5), inset -3px -4px 8px rgba(15, 52, 130, 0.45)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id="hero-win-tl" x1="7" y1="7" x2="17" y2="17" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B8E9FF" />
            <stop offset="100%" stopColor="#6ECBFF" />
          </linearGradient>
          <linearGradient id="hero-win-tr" x1="19" y1="7" x2="29" y2="17" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94DEFF" />
            <stop offset="100%" stopColor="#4BB7FA" />
          </linearGradient>
          <linearGradient id="hero-win-bl" x1="7" y1="19" x2="17" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7FD3FF" />
            <stop offset="100%" stopColor="#3DA4F2" />
          </linearGradient>
          <linearGradient id="hero-win-br" x1="19" y1="19" x2="29" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#63C2FF" />
            <stop offset="100%" stopColor="#268DE6" />
          </linearGradient>
        </defs>
        <rect x="7" y="7" width="10" height="10" rx="2" fill="url(#hero-win-tl)" />
        <rect x="19" y="7" width="10" height="10" rx="2" fill="url(#hero-win-tr)" />
        <rect x="7" y="19" width="10" height="10" rx="2" fill="url(#hero-win-bl)" />
        <rect x="19" y="19" width="10" height="10" rx="2" fill="url(#hero-win-br)" />
      </svg>
    ),
  },
  {
    id: 'sharepoint',
    label: 'SharePoint & Tenant',
    target: 'tenant',
    ring: 1,
    slotIndex: 2,
    gradient: 'linear-gradient(145deg, #2cbcb0 0%, #128e8f 55%, #0c6c70 100%)',
    shadow:
      '0 12px 22px -7px rgba(12, 108, 112, 0.5), inset 2px 3px 5px rgba(255,255,255,0.45), inset -3px -4px 8px rgba(7, 66, 70, 0.48)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id="hero-sp-a" x1="11" y1="5" x2="24" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2CE0D2" />
            <stop offset="100%" stopColor="#0C8B8C" />
          </linearGradient>
          <linearGradient id="hero-sp-b" x1="18" y1="13" x2="31" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5CF0E4" />
            <stop offset="100%" stopColor="#14A8A6" />
          </linearGradient>
          <linearGradient id="hero-sp-c" x1="11" y1="19" x2="23" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7DF5EB" />
            <stop offset="100%" stopColor="#21BBAE" />
          </linearGradient>
          <linearGradient id="hero-sp-front" x1="5" y1="11" x2="19" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0D757D" />
            <stop offset="100%" stopColor="#074B53" />
          </linearGradient>
        </defs>
        <circle cx="17.5" cy="12" r="7" fill="url(#hero-sp-a)" />
        <circle cx="24" cy="19" r="5.8" fill="url(#hero-sp-b)" />
        <circle cx="16.8" cy="24.5" r="4.8" fill="url(#hero-sp-c)" />
        <rect x="5.5" y="11" width="14.2" height="14.2" rx="3.6" fill="url(#hero-sp-front)" stroke="rgba(255,255,255,0.28)" strokeWidth="0.9" />
        <text x="12.6" y="21.4" textAnchor="middle" fill="#FFFFFF" fontSize="10.2" fontWeight="800" fontFamily="sans-serif">S</text>
      </svg>
    ),
  },
  {
    id: 'copilot',
    label: 'Copilot AI & News',
    target: 'news',
    ring: 1,
    slotIndex: 3,
    gradient: 'linear-gradient(145deg, #ffffff 0%, #eff8f5 60%, #deeee8 100%)',
    shadow:
      '0 12px 22px -7px rgba(15, 118, 110, 0.28), inset 2px 3px 5px rgba(255,255,255,0.95), inset -3px -4px 8px rgba(148, 163, 184, 0.34)',
    icon: (s) => (
      <svg width={Math.round(s * 1.12)} height={Math.round(s * 1.12)} viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id="hero-cop-blue" x1="6" y1="6" x2="22" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="hero-cop-mint" x1="16" y1="6" x2="31" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2DD4BF" />
            <stop offset="55%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <linearGradient id="hero-cop-warm" x1="6" y1="17" x2="23" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="55%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F43F5E" />
          </linearGradient>
          <linearGradient id="hero-cop-pink" x1="14" y1="16" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EC4899" />
            <stop offset="55%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>
        <path d="M21.8 7.6C25.8 7.6 29.4 10.6 29.4 15C29.4 18.8 26.8 21.8 23.2 21.8C19.6 21.8 18 18.2 18 14.2C18 10.4 19.6 7.6 21.8 7.6Z" fill="url(#hero-cop-mint)" />
        <path d="M6.8 21.2C6.8 17.2 9.8 14.4 13.6 14.4C17.2 14.4 18.8 17.8 18.8 21.8C18.8 25.8 16.4 28.4 13 28.4C9.2 28.4 6.8 25.2 6.8 21.2Z" fill="url(#hero-cop-warm)" />
        <path d="M12.2 7.6C8.6 7.6 6.4 10.6 6.4 14.2C6.4 16.8 8.2 19.2 11.4 19.2H18.4C21.2 19.2 22.8 17.4 22.8 14.8C22.8 11 19 7.6 12.2 7.6Z" fill="url(#hero-cop-blue)" />
        <path d="M24 28.4C27.6 28.4 29.6 25.4 29.6 21.8C29.6 19.2 27.8 16.8 24.6 16.8H17.6C14.8 16.8 13.2 18.6 13.2 21.2C13.2 25 17 28.4 24 28.4Z" fill="url(#hero-cop-pink)" />
        <path d="M12 10.5C15.5 10.5 18 12 19.2 14.4" stroke="rgba(255,255,255,0.65)" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M24 25.5C20.5 25.5 18 24 16.8 21.6" stroke="rgba(255,255,255,0.55)" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'azure',
    label: 'Azure 3D Academy',
    target: 'academy',
    ring: 1,
    slotIndex: 4,
    gradient: 'linear-gradient(145deg, #74ccfa 0%, #48a7e8 55%, #2b88d0 100%)',
    shadow:
      '0 12px 22px -7px rgba(43, 136, 208, 0.5), inset 2px 3px 5px rgba(255,255,255,0.55), inset -3px -4px 8px rgba(12, 74, 130, 0.42)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id="hero-az-l" x1="14" y1="6" x2="7" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D9BF0" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>
          <linearGradient id="hero-az-r" x1="18" y1="8" x2="29" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0C4A82" />
          </linearGradient>
        </defs>
        <path d="M16.2 6.5L6.5 27.5H13.6L19.5 13.8L16.2 6.5Z" fill="url(#hero-az-l)" />
        <path d="M17.8 9.2L13.5 20.6H21.2L14 28.5H29.5L17.8 9.2Z" fill="url(#hero-az-r)" />
        <path d="M16.2 6.5L10.8 18.8" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'onedrive',
    label: 'OneDrive & Cloud',
    target: 'roadmap',
    ring: 1,
    slotIndex: 5,
    gradient: 'linear-gradient(145deg, #4b94f6 0%, #266cd9 55%, #1851b8 100%)',
    shadow:
      '0 12px 22px -7px rgba(24, 81, 184, 0.52), inset 2px 3px 5px rgba(255,255,255,0.48), inset -3px -4px 8px rgba(15, 38, 102, 0.5)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id="hero-od-back" x1="9" y1="11" x2="26" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5BB8FF" />
            <stop offset="100%" stopColor="#2A7CEB" />
          </linearGradient>
          <linearGradient id="hero-od-left" x1="6" y1="15" x2="19" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B9EF9" />
            <stop offset="100%" stopColor="#1D67D6" />
          </linearGradient>
          <linearGradient id="hero-od-front" x1="14" y1="15" x2="30" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B8EAFF" />
            <stop offset="100%" stopColor="#66C7FF" />
          </linearGradient>
        </defs>
        <path d="M17.2 10.2C13.6 10.2 10.5 12.6 9.5 16L22.5 22.5H25.2C28 22.5 30 20.2 30 17.5C30 14.8 27.9 12.6 25.1 12.5C23.5 11.1 20.6 10.2 17.2 10.2Z" fill="url(#hero-od-back)" />
        <path d="M12.2 14.8C8.6 14.8 5.8 17.5 5.8 20.9C5.8 24.3 8.5 26.8 12 26.8H19.6L16.5 16.5C15.3 15.4 13.8 14.8 12.2 14.8Z" fill="url(#hero-od-left)" />
        <path d="M19.8 15.6C17.2 15.6 14.9 17.1 13.8 19.3C12 19.6 10.6 21.1 10.6 23C10.6 25.1 12.3 26.8 14.4 26.8H25.4C28.1 26.8 30.2 24.7 30.2 22C30.2 19.4 28.1 17.3 25.5 17.2C24.2 16.2 22.1 15.6 19.8 15.6Z" fill="url(#hero-od-front)" />
      </svg>
    ),
  },

  // --- Ring 2 (6 Security, Admin, Productivity & Identity Apps) ---
  {
    id: 'outlook',
    label: 'Exchange & Outlook',
    target: 'tools',
    ring: 2,
    slotIndex: 0,
    gradient: 'linear-gradient(145deg, #3c98ed 0%, #1c6ec8 55%, #1252a3 100%)',
    shadow:
      '0 12px 22px -7px rgba(18, 82, 163, 0.52), inset 2px 3px 5px rgba(255,255,255,0.48), inset -3px -4px 8px rgba(10, 42, 92, 0.5)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id="hero-ol-card" x1="12" y1="6" x2="29" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9EE0FF" />
            <stop offset="100%" stopColor="#38A1F3" />
          </linearGradient>
          <linearGradient id="hero-ol-o" x1="5" y1="12" x2="18" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0D5CB6" />
            <stop offset="100%" stopColor="#083A7A" />
          </linearGradient>
        </defs>
        <rect x="13" y="6.5" width="14.5" height="12" rx="2.2" fill="#E0F2FE" />
        <path d="M16 10H24.5M16 13H22" stroke="#60A5FA" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="11" y="12.5" width="19" height="15.5" rx="3.4" fill="url(#hero-ol-card)" />
        <path d="M11.6 14L20.5 20.5L29.4 14" stroke="#E0F2FE" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="5.5" y="12" width="13.5" height="13.5" rx="3.4" fill="url(#hero-ol-o)" stroke="rgba(255,255,255,0.3)" strokeWidth="0.9" />
        <circle cx="12.25" cy="18.75" r="3.4" stroke="#FFFFFF" strokeWidth="2.1" />
      </svg>
    ),
  },
  {
    id: 'defender',
    label: 'Microsoft Defender',
    target: 'health',
    ring: 2,
    slotIndex: 1,
    gradient: 'linear-gradient(145deg, #38bdf8 0%, #0284c7 55%, #075985 100%)',
    shadow:
      '0 12px 22px -7px rgba(2, 132, 199, 0.52), inset 2px 3px 5px rgba(255,255,255,0.52), inset -3px -4px 8px rgba(7, 57, 102, 0.45)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id="hero-def-l" x1="8" y1="6" x2="18" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#7DD3FC" />
          </linearGradient>
          <linearGradient id="hero-def-r" x1="18" y1="6" x2="29" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
        </defs>
        <path d="M18 5.5L7.5 9.8V17.4C7.5 23.8 12 28.9 18 30.8V5.5Z" fill="url(#hero-def-l)" />
        <path d="M18 5.5L28.5 9.8V17.4C28.5 23.8 24 28.9 18 30.8V5.5Z" fill="url(#hero-def-r)" />
        <path d="M13.5 18.2L16.6 21.3L23 14.5" stroke="#0369A1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'intune',
    label: 'Microsoft Intune',
    target: 'tenant',
    ring: 2,
    slotIndex: 2,
    gradient: 'linear-gradient(145deg, #2dd4bf 0%, #0ea5e9 60%, #0284c7 100%)',
    shadow:
      '0 12px 22px -7px rgba(14, 165, 233, 0.5), inset 2px 3px 5px rgba(255,255,255,0.5), inset -3px -4px 8px rgba(7, 89, 133, 0.45)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <rect x="6" y="8" width="21" height="14" rx="2.8" fill="#E0F2FE" />
        <rect x="8.5" y="10.5" width="16" height="9" rx="1.4" fill="#38BDF8" />
        <path d="M4.5 23H26.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        <rect x="21" y="14" width="9.5" height="14.5" rx="2.4" fill="#065F46" stroke="#FFFFFF" strokeWidth="1.2" />
        <path d="M23.5 20.5L25.2 22.2L28.2 19" stroke="#34D399" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'entra',
    label: 'Microsoft Entra ID',
    target: 'tools',
    ring: 2,
    slotIndex: 3,
    gradient: 'linear-gradient(145deg, #e0f7ff 0%, #bae6fd 58%, #7dd3fc 100%)',
    shadow:
      '0 12px 22px -7px rgba(2, 132, 199, 0.36), inset 2px 3px 5px rgba(255,255,255,0.92), inset -3px -4px 8px rgba(56, 189, 248, 0.38)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <path d="M18 5L30 20L18 31L6 20L18 5Z" fill="#0284C7" />
        <path d="M18 5L30 20L18 31V5Z" fill="#0EA5E9" />
        <path d="M18 11.5L24.5 19.8L18 25.5L11.5 19.8L18 11.5Z" fill="#E0F2FE" />
        <path d="M18 15.2L21.6 19.6L18 22.8L14.4 19.6L18 15.2Z" fill="#0369A1" />
      </svg>
    ),
  },
  {
    id: 'powerbi',
    label: 'Power BI Analytics',
    target: 'store',
    ring: 2,
    slotIndex: 4,
    gradient: 'linear-gradient(145deg, #fde047 0%, #f59e0b 55%, #d97706 100%)',
    shadow:
      '0 12px 22px -7px rgba(217, 119, 6, 0.48), inset 2px 3px 5px rgba(255,255,255,0.6), inset -3px -4px 8px rgba(146, 64, 14, 0.42)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <rect x="7.5" y="17.5" width="5.5" height="11.5" rx="2.2" fill="#FEF9C3" />
        <rect x="15.2" y="12.5" width="5.5" height="16.5" rx="2.2" fill="#FFFFFF" />
        <rect x="23" y="7" width="5.5" height="22" rx="2.2" fill="#FFFBEB" stroke="rgba(180,83,9,0.22)" strokeWidth="0.8" />
      </svg>
    ),
  },
  {
    id: 'excel',
    label: 'Microsoft Excel / M365',
    target: 'academy',
    ring: 2,
    slotIndex: 5,
    gradient: 'linear-gradient(145deg, #4ade80 0%, #16a34a 55%, #15803d 100%)',
    shadow:
      '0 12px 22px -7px rgba(21, 128, 61, 0.5), inset 2px 3px 5px rgba(255,255,255,0.5), inset -3px -4px 8px rgba(20, 83, 45, 0.48)',
    icon: (s) => (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <rect x="12" y="6.5" width="17.5" height="23" rx="3.2" fill="#BBF7D0" />
        <path d="M19 6.5V29.5M12 14H29.5M12 21.5H29.5" stroke="#22C55E" strokeWidth="1.5" />
        <rect x="5.5" y="11" width="14" height="14" rx="3.4" fill="#14532D" stroke="rgba(255,255,255,0.32)" strokeWidth="0.9" />
        <path d="M9.6 15.1L15.4 20.9M15.4 15.1L9.6 20.9" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    ),
  },
];

const PILLAR_NODES: { label: string; sub: string; section: SectionId; logo: MsProductKey }[] = [
  { label: 'Tenant Setup', sub: '500+ Guides & DNS', section: 'tenant', logo: 'entra' },
  { label: 'IT Tools Hub', sub: '12 Live IT Tools', section: 'tools', logo: 'powershell' },
  { label: 'AI & Newsroom', sub: 'Copilot & LinkedIn', section: 'news', logo: 'copilot' },
  { label: '3D Academy', sub: '30 Labs & 24 Certs', section: 'academy', logo: 'azure' },
  { label: 'Health & Errors', sub: '36+ Errors & ETA', section: 'health', logo: 'defender' },
  { label: 'Roadmaps', sub: 'Deprecations & CLI', section: 'roadmap', logo: 'teams' },
];

const PRIMARY_TILT_DEG = -11;
const PRIMARY_TILT_RAD = (PRIMARY_TILT_DEG * Math.PI) / 180;

const SECONDARY_TILT_DEG = 16;
const SECONDARY_TILT_RAD = (SECONDARY_TILT_DEG * Math.PI) / 180;

function computeOrbitPosition(
  angleRad: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tiltRad: number
) {
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const u = rx * Math.cos(angleRad);
  const v = ry * Math.sin(angleRad);
  const x = cx + u * cosT - v * sinT;
  const y = cy + u * sinT + v * cosT;
  const depth = Math.sin(angleRad);
  return { x, y, depth };
}

interface FloatingBubbleSpec {
  left: string;
  top: string;
  size: number;
  zIndex: number;
  bg: string;
  kind: 'sphere' | 'star';
  delay: string;
}

const DECOR_BUBBLES: FloatingBubbleSpec[] = [
  {
    left: '28%',
    top: '11%',
    size: 15,
    zIndex: 7,
    bg: 'radial-gradient(circle at 32% 30%, #ffffff 0%, #93c5fd 52%, #2f64c8 100%)',
    kind: 'sphere',
    delay: '0s',
  },
  {
    left: '35%',
    top: '15%',
    size: 8,
    zIndex: 7,
    bg: 'radial-gradient(circle at 32% 30%, #ffffff 0%, #e2e8f0 55%, #64748b 100%)',
    kind: 'sphere',
    delay: '0.6s',
  },
  {
    left: '77%',
    top: '28%',
    size: 12,
    zIndex: 7,
    bg: '#e0b45c',
    kind: 'star',
    delay: '0.3s',
  },
  {
    left: '86%',
    top: '56%',
    size: 13,
    zIndex: 27,
    bg: 'radial-gradient(circle at 32% 30%, #ffffff 0%, #cbd5e1 52%, #334155 100%)',
    kind: 'sphere',
    delay: '1.1s',
  },
  {
    left: '81%',
    top: '62%',
    size: 7,
    zIndex: 27,
    bg: 'radial-gradient(circle at 32% 30%, #ffffff 0%, #93c5fd 58%, #1e4596 100%)',
    kind: 'sphere',
    delay: '1.4s',
  },
  {
    left: '72%',
    top: '86%',
    size: 13,
    zIndex: 27,
    bg: '#93c5fd',
    kind: 'star',
    delay: '0.9s',
  },
  {
    left: '44%',
    top: '85%',
    size: 14,
    zIndex: 27,
    bg: 'radial-gradient(circle at 32% 30%, #ffffff 0%, #f1f5f9 52%, #1e293b 100%)',
    kind: 'sphere',
    delay: '1.7s',
  },
  {
    left: '21%',
    top: '77%',
    size: 11,
    zIndex: 7,
    bg: 'radial-gradient(circle at 32% 30%, #ffffff 0%, #dbeafe 55%, #475569 100%)',
    kind: 'sphere',
    delay: '0.4s',
  },
  {
    left: '15%',
    top: '39%',
    size: 12,
    zIndex: 7,
    bg: '#e0b45c',
    kind: 'star',
    delay: '1.2s',
  },
];

export function Hero3DConstellation({ theme = 'dark', onNavigate }: Hero3DConstellationProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pausedRef = useRef(false);
  const angle1Ref = useRef(0.32);
  const angle2Ref = useRef(0.84);

  const [hoveredApp, setHoveredApp] = useState<string | null>(null);
  const [stageSize, setStageSize] = useState({ w: 480, h: 356 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ w: rect.width, h: rect.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const orbitGeo = useMemo(() => {
    const cx = stageSize.w / 2;
    const cy = stageSize.h / 2 - 2;
    const rx1 = Math.min(Math.max(stageSize.w * 0.39, 108), 212);
    const ry1 = Math.min(Math.max(stageSize.h * 0.245, 62), 88);

    const rx2 = rx1 * 0.96;
    const ry2 = ry1 * 1.09;

    const leftPt1 = computeOrbitPosition(Math.PI, cx, cy, rx1, ry1, PRIMARY_TILT_RAD);
    const rightPt1 = computeOrbitPosition(0, cx, cy, rx1, ry1, PRIMARY_TILT_RAD);

    const leftPt2 = computeOrbitPosition(Math.PI, cx, cy, rx2, ry2, SECONDARY_TILT_RAD);
    const rightPt2 = computeOrbitPosition(0, cx, cy, rx2, ry2, SECONDARY_TILT_RAD);

    return {
      cx,
      cy,
      rx1,
      ry1,
      rx2,
      ry2,
      backArcPath: `M ${leftPt1.x.toFixed(2)} ${leftPt1.y.toFixed(2)} A ${rx1.toFixed(2)} ${ry1.toFixed(2)} ${PRIMARY_TILT_DEG} 0 1 ${rightPt1.x.toFixed(2)} ${rightPt1.y.toFixed(2)}`,
      frontArcPath: `M ${rightPt1.x.toFixed(2)} ${rightPt1.y.toFixed(2)} A ${rx1.toFixed(2)} ${ry1.toFixed(2)} ${PRIMARY_TILT_DEG} 0 1 ${leftPt1.x.toFixed(2)} ${leftPt1.y.toFixed(2)}`,
      secBackArcPath: `M ${leftPt2.x.toFixed(2)} ${leftPt2.y.toFixed(2)} A ${rx2.toFixed(2)} ${ry2.toFixed(2)} ${SECONDARY_TILT_DEG} 0 1 ${rightPt2.x.toFixed(2)} ${rightPt2.y.toFixed(2)}`,
      secFrontArcPath: `M ${rightPt2.x.toFixed(2)} ${rightPt2.y.toFixed(2)} A ${rx2.toFixed(2)} ${ry2.toFixed(2)} ${SECONDARY_TILT_DEG} 0 1 ${leftPt2.x.toFixed(2)} ${leftPt2.y.toFixed(2)}`,
    };
  }, [stageSize]);

  useEffect(() => {
    const applyPositions = (base1: number, base2: number) => {
      const { cx, cy, rx1, ry1, rx2, ry2 } = orbitGeo;
      ORBIT_APPS.forEach((app, idx) => {
        const el = nodeRefs.current[idx];
        if (!el) return;
        const isRing1 = app.ring === 1;
        const count = 6;
        const theta = (isRing1 ? base1 : base2) + (app.slotIndex * Math.PI * 2) / count;
        const { x, y, depth } = computeOrbitPosition(
          theta,
          cx,
          cy,
          isRing1 ? rx1 : rx2,
          isRing1 ? ry1 : ry2,
          isRing1 ? PRIMARY_TILT_RAD : SECONDARY_TILT_RAD
        );
        const norm = (depth + 1) / 2;
        const scale = 0.82 + norm * 0.26;
        const opacity = 0.82 + norm * 0.18;
        const zIndex = depth >= 0 ? Math.round(30 + depth * 12) : Math.round(8 + (depth + 1) * 7);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.zIndex = String(zIndex);
        el.style.opacity = opacity.toFixed(3);
      });
    };

    applyPositions(angle1Ref.current, angle2Ref.current);

    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.06);
      lastTs = now;
      if (!pausedRef.current) {
        angle1Ref.current = (angle1Ref.current + dt * 0.34) % (Math.PI * 2);
        angle2Ref.current = (angle2Ref.current - dt * 0.24 + Math.PI * 2) % (Math.PI * 2);
      }
      applyPositions(angle1Ref.current, angle2Ref.current);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [orbitGeo]);

  const isDark = theme === 'dark';
  const tilePx = stageSize.w < 400 ? 40 : 48;
  const iconPx = stageSize.w < 400 ? 25 : 30;

  return (
    <div className="relative flex flex-col">
      {/* Transparent 3D Volumetric Frosted Cloud + Twin Active Rings (12 Rotating Microsoft Icons) */}
      <div
        ref={stageRef}
        aria-label="Interactive 3D Microsoft Cloud surrounded by 12 rotating Microsoft apps across two orbital rings"
        className="relative h-[300px] sm:h-[364px] w-full flex items-center justify-center select-none overflow-visible bg-transparent"
      >
        {/* Soft Ambient Glow behind Cloud */}
        <div
          className="pointer-events-none absolute rounded-full blur-3xl"
          style={{
            width: Math.min(stageSize.w * 0.58, 280),
            height: 175,
            background: isDark
              ? 'radial-gradient(circle, rgba(59,130,246,0.22) 0%, rgba(148,197,255,0.1) 55%, transparent 78%)'
              : 'radial-gradient(circle, rgba(47,100,200,0.14) 0%, rgba(148,163,184,0.14) 55%, transparent 78%)',
          }}
        />

        {/* Back Half of Both 3D Tubular Orbital Rings (behind cloud) */}
        <svg
          width={stageSize.w}
          height={stageSize.h}
          viewBox={`0 0 ${stageSize.w} ${stageSize.h}`}
          className="pointer-events-none absolute inset-0"
          style={{ zIndex: 5 }}
        >
          <defs>
            <linearGradient id="hero-tube-back" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isDark ? '#93c5fd' : '#94a3b8'} stopOpacity="0.45" />
              <stop offset="50%" stopColor={isDark ? '#e2e8f0' : '#cbd5e1'} stopOpacity="0.65" />
              <stop offset="100%" stopColor={isDark ? '#60a5fa' : '#93b4e8'} stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="hero-tube-sec-back" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isDark ? '#cbd5e1' : '#b8c7dc'} stopOpacity="0.38" />
              <stop offset="50%" stopColor={isDark ? '#f1f5f9' : '#d8e2f0'} stopOpacity="0.54" />
              <stop offset="100%" stopColor={isDark ? '#93c5fd' : '#a9c0e0'} stopOpacity="0.38" />
            </linearGradient>
          </defs>
          <path d={orbitGeo.secBackArcPath} fill="none" stroke="rgba(10, 40, 30, 0.14)" strokeWidth="6.5" strokeLinecap="round" />
          <path d={orbitGeo.secBackArcPath} fill="none" stroke="url(#hero-tube-sec-back)" strokeWidth="4.2" strokeLinecap="round" />
          <path d={orbitGeo.secBackArcPath} fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="1.1" strokeLinecap="round" />

          <path d={orbitGeo.backArcPath} fill="none" stroke="rgba(10, 40, 30, 0.16)" strokeWidth="7" strokeLinecap="round" />
          <path d={orbitGeo.backArcPath} fill="none" stroke="url(#hero-tube-back)" strokeWidth="4.5" strokeLinecap="round" />
          <path d={orbitGeo.backArcPath} fill="none" stroke="rgba(255,255,255,0.52)" strokeWidth="1.2" strokeLinecap="round" />
        </svg>

        {/* Centerpiece: Smooth Airbrushed Volumetric 3D Frosted Cloud + 4 Microsoft Squares */}
        <div
          className="pointer-events-none relative flex items-center justify-center animate-float-gentle"
          style={{ zIndex: 20 }}
        >
          <svg
            width={stageSize.w < 400 ? 196 : 236}
            height={stageSize.w < 400 ? 138 : 164}
            viewBox="0 0 260 180"
            fill="none"
            className="overflow-visible"
            style={{
              filter: isDark
                ? 'drop-shadow(0 24px 36px rgba(0, 0, 0, 0.58))'
                : 'drop-shadow(0 22px 32px rgba(16, 74, 54, 0.18))',
            }}
          >
            <defs>
              <radialGradient id="hero-cloud-main" cx="46%" cy="35%" r="64%">
                <stop offset="0%" stopColor={isDark ? 'rgba(245, 248, 255, 0.44)' : 'rgba(255, 255, 255, 0.98)'} />
                <stop offset="62%" stopColor={isDark ? 'rgba(203, 219, 242, 0.28)' : 'rgba(235, 241, 250, 0.94)'} />
                <stop offset="100%" stopColor={isDark ? 'rgba(130, 165, 219, 0.20)' : 'rgba(208, 220, 238, 0.88)'} />
              </radialGradient>
              <radialGradient id="hero-cloud-puff-left" cx="42%" cy="36%" r="58%">
                <stop offset="0%" stopColor={isDark ? 'rgba(255, 255, 255, 0.34)' : 'rgba(255, 255, 255, 0.96)'} />
                <stop offset="70%" stopColor={isDark ? 'rgba(203, 219, 242, 0.16)' : 'rgba(226, 234, 246, 0.82)'} />
                <stop offset="100%" stopColor="rgba(200, 214, 235, 0)" />
              </radialGradient>
              <radialGradient id="hero-cloud-sheen" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={isDark ? 'rgba(255, 255, 255, 0.36)' : 'rgba(255, 255, 255, 0.92)'} />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </radialGradient>
              <linearGradient id="hero-cloud-rim" x1="130" y1="20" x2="130" y2="156" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDark ? 'rgba(255, 255, 255, 0.62)' : 'rgba(255, 255, 255, 0.98)'} />
                <stop offset="100%" stopColor={isDark ? 'rgba(147, 197, 253, 0.28)' : 'rgba(148, 163, 184, 0.42)'} />
              </linearGradient>
              <linearGradient id="hero-ms-red" x1="92" y1="54" x2="124" y2="86" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FF7152" />
                <stop offset="100%" stopColor="#DF3B19" />
              </linearGradient>
              <linearGradient id="hero-ms-green" x1="134" y1="54" x2="166" y2="86" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#9FE028" />
                <stop offset="100%" stopColor="#65A100" />
              </linearGradient>
              <linearGradient id="hero-ms-blue" x1="92" y1="96" x2="124" y2="128" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#43C4FF" />
                <stop offset="100%" stopColor="#0083CF" />
              </linearGradient>
              <linearGradient id="hero-ms-yellow" x1="134" y1="96" x2="166" y2="128" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFD647" />
                <stop offset="100%" stopColor="#EE9B00" />
              </linearGradient>
            </defs>

            <path
              d="M68 154C42.6 154 22 133.6 22 108.5C22 87 37.2 69 57.6 64.5C64.2 37.8 88.2 18 117 18C138.8 18 158 29.4 168.8 46.5C174.4 44.3 180.6 43 187.2 43C214.6 43 237 64.8 238.4 92C243.4 98.4 246.4 106.5 246.4 115.2C246.4 136.6 229 154 207.6 154H68Z"
              fill="url(#hero-cloud-main)"
              stroke="url(#hero-cloud-rim)"
              strokeWidth="2.2"
            />
            <circle cx="68" cy="112" r="35" fill="url(#hero-cloud-puff-left)" />
            <circle cx="118" cy="64" r="42" fill="url(#hero-cloud-puff-left)" />
            <circle cx="188" cy="96" r="38" fill="url(#hero-cloud-puff-left)" />
            <ellipse cx="116" cy="40" rx="46" ry="18" fill="url(#hero-cloud-sheen)" />

            <g opacity="0.22" transform="translate(0, 5)">
              <rect x="92" y="55" width="33" height="33" rx="7.5" fill="#0B3B2E" />
              <rect x="134" y="55" width="33" height="33" rx="7.5" fill="#0B3B2E" />
              <rect x="92" y="97" width="33" height="33" rx="7.5" fill="#0B3B2E" />
              <rect x="134" y="97" width="33" height="33" rx="7.5" fill="#0B3B2E" />
            </g>

            <g>
              <rect x="92" y="54" width="33" height="33" rx="7.5" fill="url(#hero-ms-red)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
              <rect x="134" y="54" width="33" height="33" rx="7.5" fill="url(#hero-ms-green)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
              <rect x="92" y="96" width="33" height="33" rx="7.5" fill="url(#hero-ms-blue)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
              <rect x="134" y="96" width="33" height="33" rx="7.5" fill="url(#hero-ms-yellow)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
              <rect x="96" y="57" width="25" height="5.5" rx="2.75" fill="rgba(255,255,255,0.34)" />
              <rect x="138" y="57" width="25" height="5.5" rx="2.75" fill="rgba(255,255,255,0.34)" />
              <rect x="96" y="99" width="25" height="5.5" rx="2.75" fill="rgba(255,255,255,0.34)" />
              <rect x="138" y="99" width="25" height="5.5" rx="2.75" fill="rgba(255,255,255,0.34)" />
            </g>
          </svg>
        </div>

        {/* Front Half of Both 3D Tubular Orbital Rings (sweeps across cloud front) */}
        <svg
          width={stageSize.w}
          height={stageSize.h}
          viewBox={`0 0 ${stageSize.w} ${stageSize.h}`}
          className="pointer-events-none absolute inset-0"
          style={{ zIndex: 25 }}
        >
          <defs>
            <linearGradient id="hero-tube-front" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isDark ? '#60a5fa' : '#94a3b8'} stopOpacity="0.82" />
              <stop offset="50%" stopColor={isDark ? '#f1f5f9' : '#cbd5e1'} stopOpacity="0.95" />
              <stop offset="100%" stopColor={isDark ? '#93c5fd' : '#64748b'} stopOpacity="0.82" />
            </linearGradient>
            <linearGradient id="hero-tube-sec-front" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isDark ? '#94a3b8' : '#b8c7dc'} stopOpacity="0.72" />
              <stop offset="50%" stopColor={isDark ? '#e2e8f0' : '#dbe5f2'} stopOpacity="0.88" />
              <stop offset="100%" stopColor={isDark ? '#60a5fa' : '#93b4e8'} stopOpacity="0.72" />
            </linearGradient>
          </defs>
          <path d={orbitGeo.secFrontArcPath} fill="none" stroke="rgba(10, 22, 46, 0.16)" strokeWidth="6.8" strokeLinecap="round" />
          <path d={orbitGeo.secFrontArcPath} fill="none" stroke="url(#hero-tube-sec-front)" strokeWidth="4.4" strokeLinecap="round" />
          <path d={orbitGeo.secFrontArcPath} fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="1.2" strokeLinecap="round" />

          <path d={orbitGeo.frontArcPath} fill="none" stroke="rgba(10, 22, 46, 0.2)" strokeWidth="8" strokeLinecap="round" />
          <path
            d={orbitGeo.frontArcPath}
            fill="none"
            stroke="url(#hero-tube-front)"
            strokeWidth="5"
            strokeLinecap="round"
            style={{
              filter: isDark
                ? 'drop-shadow(0 0 8px rgba(147, 197, 253, 0.34))'
                : 'drop-shadow(0 3px 6px rgba(10, 22, 46, 0.16))',
            }}
          />
          <path d={orbitGeo.frontArcPath} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.4" strokeLinecap="round" />
        </svg>

        {/* Decorative 3D Glossy Clay/Glass Bubbles & Puffy Golden 4-Point Sparkles */}
        {DECOR_BUBBLES.map((b, i) =>
          b.kind === 'sphere' ? (
            <span
              key={i}
              className="pointer-events-none absolute rounded-full animate-float-gentle"
              style={{
                left: b.left,
                top: b.top,
                width: b.size,
                height: b.size,
                zIndex: b.zIndex,
                background: b.bg,
                animationDelay: b.delay,
                boxShadow: '0 4px 10px rgba(0,0,0,0.16), inset -2px -2px 4px rgba(0,0,0,0.12)',
              }}
            />
          ) : (
            <svg
              key={i}
              width={b.size}
              height={b.size}
              viewBox="0 0 24 24"
              fill="none"
              className="pointer-events-none absolute animate-pulse"
              style={{
                left: b.left,
                top: b.top,
                zIndex: b.zIndex,
                animationDelay: b.delay,
                filter: 'drop-shadow(0 2px 6px rgba(245, 198, 92, 0.55))',
              }}
            >
              <path
                d="M12 1.5C13.3 7.4 16.6 10.7 22.5 12C16.6 13.3 13.3 16.6 12 22.5C10.7 16.6 7.4 13.3 1.5 12C7.4 10.7 10.7 7.4 12 1.5Z"
                fill={b.bg}
              />
            </svg>
          )
        )}

        {/* 12 Microsoft App Clay Tiles Distributed Across BOTH Rotating 3D Rings */}
        {ORBIT_APPS.map((app, idx) => {
          const isRing1 = app.ring === 1;
          const initTheta = (isRing1 ? angle1Ref.current : angle2Ref.current) + (app.slotIndex * Math.PI * 2) / 6;
          const initPos = computeOrbitPosition(
            initTheta,
            orbitGeo.cx,
            orbitGeo.cy,
            isRing1 ? orbitGeo.rx1 : orbitGeo.rx2,
            isRing1 ? orbitGeo.ry1 : orbitGeo.ry2,
            isRing1 ? PRIMARY_TILT_RAD : SECONDARY_TILT_RAD
          );
          const norm = (initPos.depth + 1) / 2;
          const initScale = 0.82 + norm * 0.26;

          return (
            <button
              key={app.id}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => onNavigate(app.target)}
              onMouseEnter={() => {
                pausedRef.current = true;
                setHoveredApp(app.label);
              }}
              onMouseLeave={() => {
                pausedRef.current = false;
                setHoveredApp(null);
              }}
              title={`${app.label} — click to open`}
              aria-label={`Open ${app.label}`}
              className="group absolute top-0 left-0 flex items-center justify-center rounded-[15px] border border-white/40 cursor-pointer transition-shadow hover:ring-2 hover:ring-amber-300/80"
              style={{
                width: tilePx,
                height: tilePx,
                background: app.gradient,
                boxShadow: app.shadow,
                transform: `translate3d(${initPos.x.toFixed(1)}px, ${initPos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${initScale.toFixed(3)})`,
                zIndex: initPos.depth >= 0 ? 32 : 10,
                willChange: 'transform',
              }}
            >
              {app.icon(iconPx)}
              <span
                className={`pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold shadow-md transition-opacity ${
                  hoveredApp === app.label ? 'opacity-100' : 'opacity-0'
                } bg-slate-950/90 text-white`}
              >
                {app.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Interactive Jump Nodes (3x2 grid, zero truncation) */}
      <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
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
