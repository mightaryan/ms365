import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  ExternalLink,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
  User,
  X,
} from 'lucide-react';
import {
  CERT_BLUEPRINTS,
  CERT_STUDY_TRACKS,
} from '../data/academy3d';
import {
  AUTOMATION_VAULT,
  LICENSE_MATRIX,
  RBAC_LEAST_PRIVILEGE_MAP,
  TRIAGE_FLOWS,
} from '../data/msArsenal';
import { STORE_CATALOG } from '../data/storeCatalog';
import { MS_ERROR_CODES } from '../data/tenantSetupData';
import type { DashboardSnapshot, SectionId } from '../types';
import { MsProductLogo } from './MicrosoftLogos';

interface ChatMatch {
  type: string;
  title: string;
  detail: string;
  section?: SectionId;
  url?: string;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  intent?: string;
  recommendedSection?: SectionId;
  matches?: ChatMatch[];
  commands?: string[];
  timestamp: string;
}

interface Ms365ChatbotProps {
  open: boolean;
  onToggle: (open: boolean) => void;
  snapshot: DashboardSnapshot;
  onJump: (section: SectionId) => void;
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'for', 'to', 'of', 'in', 'on', 'at', 'by', 'is', 'are', 'was', 'were', 'be', 'been',
  'do', 'does', 'did', 'can', 'could', 'would', 'should', 'will', 'with', 'from', 'that', 'this', 'these', 'those',
  'what', 'which', 'who', 'whom', 'when', 'where', 'why', 'how', 'my', 'your', 'our', 'their', 'me', 'you', 'we', 'it',
  'i', 'all', 'any', 'some', 'use', 'using', 'get', 'set', 'fix', 'help', 'show', 'list', 'find', 'check', 'need',
  'want', 'make', 'plan', 'tell', 'give', 'about', 'best', 'way', 'please', 'microsoft', 'ms365', 'm365', '365', 'azure',
  'cloud', 'learn', 'article', 'articles', 'service', 'services', 'app', 'apps',
]);

const SECTION_LABELS: Record<SectionId, string> = {
  overview: 'Home Hub',
  tenant: 'Tenant Studio',
  news: 'AI & Newsroom',
  health: 'Health & Errors',
  academy: '3D Academy',
  roadmap: 'Roadmap & CLI',
  tools: 'IT Tools Hub',
  store: 'License Store',
  jobs: '24h Jobs',
};

const QUICK_PROMPTS = [
  'Fix AADSTS50076 / MFA error',
  'Teams UDP ports & Learn bandwidth',
  'How do I plan AZ-305 + MS-102?',
  'Which M365 license for Intune & Copilot?',
];

function escapeReg(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractKeywords(raw: string): string[] {
  const words = raw
    .toLowerCase()
    .split(/[^a-z0-9.\-_+]+/)
    .filter(Boolean);
  const filtered = words.filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  return filtered.length > 0 ? filtered : words.filter((w) => w.length >= 3);
}

function scoreField(text: string, keywords: string[]): number {
  if (!text || keywords.length === 0) return 0;
  const lower = text.toLowerCase();
  let score = 0;
  for (const tok of keywords) {
    const wordRx = new RegExp(`(?:^|[^a-z0-9])${escapeReg(tok)}(?:$|[^a-z0-9])`, 'i');
    if (wordRx.test(lower)) {
      score += tok.length >= 4 ? 4 : 3;
    } else if (tok.length >= 5 && lower.includes(tok)) {
      score += 1.5;
    }
  }
  return score;
}

interface LocalResult {
  handled: boolean;
  confidence: number;
  intent: string;
  text: string;
  recommendedSection: SectionId;
  matches: ChatMatch[];
  commands: string[];
}

function solveLocalQuestion(query: string): LocalResult {
  const ql = query.trim().toLowerCase();
  const keywords = extractKeywords(query);

  // 1. Exact Error Codes (AADSTS*, 0x8*, 550*)
  const exactErrToken = ql.match(/\b(aadsts\d+|0x[0-9a-f]{5,}|caa\d+|550[\s._-]*5\.7\.1|451[\s._-]*4\.|554[\s._-]*5\.)\b/i)?.[1];
  const scoredErrors = MS_ERROR_CODES.map((e) => ({
    err: e,
    score:
      (exactErrToken && e.code.toLowerCase().includes(exactErrToken.toLowerCase()) ? 20 : 0) +
      scoreField(`${e.code} ${e.product} ${e.title} ${e.plainMeaning} ${e.fixSteps.join(' ')}`, keywords),
  }))
    .filter((x) => x.score >= 5)
    .sort((a, b) => b.score - a.score);

  if (scoredErrors.length > 0 && (/\b(error|fix|aadsts|0x|caa|550|451|554|mfa|fail|blocked|timeout)\b/i.test(ql) || exactErrToken)) {
    const top = scoredErrors[0].err;
    const extraMatches: ChatMatch[] = scoredErrors.slice(0, 3).map(({ err }) => ({
      type: `${err.product} Error`,
      title: `${err.code} — ${err.title}`,
      detail: `${err.plainMeaning} Fix: ${err.fixSteps[0]}`,
      section: 'health',
    }));

    const cmd = top.code.startsWith('AADSTS')
      ? `Get-MgAuditLogSignIn -Filter "status/errorCode eq ${top.code.replace(/[^0-9]/g, '')}" -Top 5 | Select-Object CreatedDateTime,UserPrincipalName,AppDisplayName,Status`
      : top.code.startsWith('0x8018')
      ? 'dsregcmd /status ; mdmdiagnosticstool.exe -area DeviceEnrollment -cab C:\\MDMLogs.cab'
      : 'Get-DkimSigningConfig | Select-Object Domain,Enabled,Status';

    return {
      handled: true,
      confidence: 10,
      intent: 'errorCode',
      recommendedSection: 'health',
      text: `${top.code} — ${top.title}:\n${top.plainMeaning}\n\nRecommended Fix:\n${top.fixSteps.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}`,
      matches: extraMatches,
      commands: [cmd],
    };
  }

  // 2. Microsoft Certification Planning & Prerequisites (e.g., AZ-305 + MS-102)
  const mentionedCertCodes = [...new Set(ql.match(/\b(?:az|ms|sc|ai|dp|pl|md)-\d{3}\b/gi) || [])].map((c) => c.toUpperCase());
  const isCertQuestion = mentionedCertCodes.length > 0 || /\b(cert|certification|certifications|exam|exams|study\s*plan|prerequisite|solutions?\s*architect|academy)\b/i.test(ql);

  if (isCertQuestion) {
    const matchedBlueprints =
      mentionedCertCodes.length > 0
        ? CERT_BLUEPRINTS.filter((c) => mentionedCertCodes.includes(c.code.toUpperCase()))
        : CERT_BLUEPRINTS.map((c) => ({
            cert: c,
            s: scoreField(`${c.code} ${c.title} ${c.roleFocus} ${c.whatToGet}`, keywords),
          }))
            .filter((x) => x.s >= 4)
            .sort((a, b) => b.s - a.s)
            .slice(0, 3)
            .map((x) => x.cert);

    if (matchedBlueprints.length > 0) {
      const certLines = matchedBlueprints.map((c) => {
        const prereq =
          c.code === 'AZ-305'
            ? 'Prerequisite: Pass AZ-104 (Azure Administrator) before earning AZ-305.'
            : c.code === 'MS-102'
            ? 'Prerequisite: Pass at least ONE of MD-102, MS-700, SC-300, or SC-401 alongside MS-102.'
            : c.code === 'SC-100'
            ? 'Prerequisite: Pass at least ONE of AZ-500, SC-200, or SC-300 alongside SC-100.'
            : c.whatToGet;
        return `• ${c.code} (${c.title}): ${prereq} Exam: ${c.examDetails.duration}, passing ${c.examDetails.passingScore}, ${c.examDetails.cost}. Top domain: ${c.whatToStudy[0]?.domain} (${c.whatToStudy[0]?.weight}).`;
      });

      const matchingTracks = CERT_STUDY_TRACKS.filter((t) =>
        matchedBlueprints.some((b) => t.certSequence.some((seq) => seq.toUpperCase().includes(b.code)))
      ).slice(0, 2);

      return {
        handled: true,
        confidence: 9,
        intent: 'certifications',
        recommendedSection: 'academy',
        text: `Certification Study Plan (${matchedBlueprints.map((b) => b.code).join(' + ')}):\n${certLines.join('\n')}${
          matchingTracks[0]
            ? `\n\nSuggested Track: "${matchingTracks[0].roleTitle}" (${matchingTracks[0].certSequence.join(' -> ')}, ~${matchingTracks[0].weeksBaseAt10Hrs} weeks at 10 hrs/wk).`
            : ''
        }`,
        matches: matchedBlueprints.map((c) => ({
          type: `${c.level} Cert Blueprint`,
          title: `${c.code} — ${c.title}`,
          detail: `${c.roleFocus} • ${c.howToGet[0] || c.whatToGet}`,
          section: 'academy',
          url: c.officialUrl,
        })),
        commands: [],
      };
    }
  }

  // 3. M365 Licensing, Intune, Defender & Copilot SKUs (Software & Cloud Licenses only)
  const isLicensing = /\b(licen[cs]e|licen[cs]ing|sku|skus|business\s*(basic|standard|premium)|\be3\b|\be5\b|intune\s*suite|copilot.*(licen[cs]e|plan|need|eligible|cost|price|add-?on)|pricing|seat\s*cost)\b/i.test(ql);
  if (isLicensing) {
    const skuMatches = STORE_CATALOG.map((item) => ({
      item,
      s:
        scoreField(`${item.name} ${item.tagline} ${item.specs.join(' ')} ${item.itAdminNote}`, keywords) +
        (item.id.includes('copilot') && ql.includes('copilot') ? 6 : 0) +
        (item.id.includes('busprem') && (ql.includes('intune') || ql.includes('smb')) ? 4 : 0),
    }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 3);

    const asksIntune = ql.includes('intune');
    const asksCopilot = ql.includes('copilot');

    let directSummary =
      'Microsoft 365 License Recommendation:\n• Under 300 users: M365 Business Premium ($22/user/mo) is the best value—includes Desktop Office + Entra ID P1 + Intune MDM + Defender for Business.\n• Over 300 users / Enterprise: M365 E3 ($36/user/mo) adds Unlimited seats, Windows 11 Enterprise & Purview DLP; E5 ($57/user/mo) adds Entra ID P2, Defender XDR Plan 2 & Teams Phone.\n• M365 Copilot Add-On ($30/user/mo): Requires a base license of Business Standard, Business Premium, E3, or E5 (Business Basic is NOT eligible).';

    if (asksIntune && asksCopilot) {
      directSummary =
        'To get BOTH Microsoft Intune MDM AND M365 Copilot eligibility:\n1. Up to 300 seats: Pick M365 Business Premium ($22/user/mo) + M365 Copilot Add-On ($30/user/mo) = $52/user/mo.\n2. Above 300 seats / Enterprise: Pick M365 E3 ($36/mo) or M365 E5 ($57/mo) + M365 Copilot Add-On ($30/mo).\n3. Note: Business Standard includes Copilot eligibility, NOT Intune; Business Basic includes neither Intune nor Copilot eligibility.';
    }

    const matrixNote = LICENSE_MATRIX.find((r) => /intune/i.test(r.feature));
    return {
      handled: true,
      confidence: 9,
      intent: 'licensing',
      recommendedSection: 'store',
      text: directSummary,
      matches: [
        ...skuMatches.map(({ item }) => ({
          type: 'Software & Cloud License',
          title: `${item.name} ($${item.priceMonthly ?? item.priceOneTime} ${item.priceUnit})`,
          detail: `${item.tagline} • ${item.itAdminNote}`,
          section: 'store' as SectionId,
          url: item.officialUrl,
        })),
        ...(matrixNote
          ? [
              {
                type: 'Feature Comparison',
                title: matrixNote.feature,
                detail: `Basic: ${matrixNote.basic} | Standard: ${matrixNote.standard} | Bus Prem: ${matrixNote.premium} | E3: ${matrixNote.e3} | E5: ${matrixNote.e5}`,
                section: 'store' as SectionId,
              },
            ]
          : []),
      ],
      commands: [],
    };
  }

  // 4. Least-Privilege RBAC Role Lookup
  const isRbac = /\b(rbac|least[\s-]*privilege|global\s*admin|pim|which\s*role)\b/i.test(ql);
  if (isRbac) {
    const roles = RBAC_LEAST_PRIVILEGE_MAP.map((r) => ({
      role: r,
      s: scoreField(`${r.task} ${r.domain} ${r.leastPrivilegeRole} ${r.reason}`, keywords),
    }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 3);

    return {
      handled: true,
      confidence: 8,
      intent: 'rbac',
      recommendedSection: 'tools',
      text: `Zero Trust Least-Privilege RBAC Guide:\n${roles
        .map((x) => `• Task: ${x.role.task}\n  Use: ${x.role.leastPrivilegeRole} (Avoid: ${x.role.avoidRole}) — ${x.role.reason}`)
        .join('\n')}`,
      matches: roles.map(({ role }) => ({
        type: role.domain,
        title: `Use ${role.leastPrivilegeRole}`,
        detail: `${role.task} — ${role.reason}`,
        section: 'tools',
      })),
      commands: [],
    };
  }

  // 5. High-score local match on Triage Flows or Automation Vault
  const triageHit = TRIAGE_FLOWS.map((t) => ({
    t,
    s: scoreField(`${t.symptom} ${t.product} ${t.steps.map((st) => st.check).join(' ')}`, keywords),
  }))
    .filter((x) => x.s >= 8)
    .sort((a, b) => b.s - a.s)[0];

  if (triageHit) {
    const cmds = triageHit.t.steps.map((s) => s.command).filter((c): c is string => Boolean(c));
    return {
      handled: true,
      confidence: 7,
      intent: 'triage',
      recommendedSection: 'health',
      text: `${triageHit.t.symptom} (${triageHit.t.product}):\n${triageHit.t.steps
        .map((st) => `${st.check} -> Expected: ${st.expected}`)
        .join('\n')}`,
      matches: [
        {
          type: 'Troubleshooting Runbook',
          title: triageHit.t.symptom,
          detail: triageHit.t.steps[0].check,
          section: 'health',
        },
      ],
      commands: cmds.slice(0, 2),
    };
  }

  const vaultHit = AUTOMATION_VAULT.map((a) => ({
    a,
    s: scoreField(`${a.title} ${a.category} ${a.purpose}`, keywords),
  }))
    .filter((x) => x.s >= 8)
    .sort((a, b) => b.s - a.s)[0];

  if (vaultHit) {
    return {
      handled: true,
      confidence: 6,
      intent: 'automation',
      recommendedSection: 'tools',
      text: `${vaultHit.a.title} (${vaultHit.a.language}):\n${vaultHit.a.purpose}\nSafety Note: ${vaultHit.a.safetyNote}`,
      matches: [
        {
          type: `${vaultHit.a.category} Recipe`,
          title: vaultHit.a.title,
          detail: vaultHit.a.purpose,
          section: 'tools',
        },
      ],
      commands: [vaultHit.a.code],
    };
  }

  return {
    handled: false,
    confidence: 0,
    intent: 'general',
    recommendedSection: 'overview',
    text: '',
    matches: [],
    commands: [],
  };
}

export function Ms365Chatbot({ open, onToggle, snapshot, onJump }: Ms365ChatbotProps) {
  const welcomeMessage: ChatMessage = {
    id: 'welcome',
    role: 'assistant',
    text: 'Hi! I am the ms365.help AI Solutions Advisor.\nAsk me any exact Microsoft error code (AADSTS50076, 0x80180014), Teams/M365 firewall ports & Learn bandwidth, M365 license & Copilot comparison, AZ-305/MS-102 study planning, or live service health status.',
    timestamp: new Date().toISOString(),
  };

  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const copyCommand = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
      setTimeout(() => setCopiedCmd(null), 1500);
    } catch {
      // Clipboard blocked in sandboxed frames
    }
  };

  const handleReset = () => {
    setMessages([{ ...welcomeMessage, timestamp: new Date().toISOString() }]);
    setInput('');
  };

  const handleSend = async (customText?: string) => {
    const q = (customText ?? input).trim();
    if (!q || sending) return;
    if (!customText) setInput('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    const local = solveLocalQuestion(q);

    let serverData: {
      intent?: string;
      summary?: string;
      recommendedSection?: SectionId;
      matches?: ChatMatch[];
      commands?: string[];
    } | null = null;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          snapshot: {
            health: snapshot.health,
            deprecations: snapshot.deprecations,
            news: snapshot.news?.slice(0, 12),
            tenantArticles: snapshot.tenantArticles?.slice(0, 20),
            jobs: {
              last24hCount: snapshot.jobs?.last24hCount,
              items: snapshot.jobs?.items?.slice(0, 10),
            },
          },
        }),
      });
      if (res.ok) {
        serverData = await res.json();
      }
    } catch {
      // Offline fallback uses local solver
    }

    let finalText = '';
    let finalMatches: ChatMatch[] = [];
    let finalCommands: string[] = [];
    let finalSection: SectionId = local.recommendedSection || 'overview';
    let finalIntent = local.intent;

    // Decide cleanly: high-confidence local Cert/License/Error vs authoritative server Network/Outage/Deprecation/News
    const serverIntent = serverData?.intent || 'general';
    const preferServer =
      !local.handled ||
      (local.confidence < 8 && ['networkBandwidth', 'outageHealth', 'deprecation', 'tenantDns', 'jobs', 'news'].includes(serverIntent));

    if (preferServer && serverData?.summary) {
      finalText = serverData.summary;
      finalMatches = serverData.matches || [];
      finalCommands = serverData.commands || [];
      finalSection = serverData.recommendedSection || finalSection;
      finalIntent = serverIntent;
    } else if (local.handled) {
      finalText = local.text;
      finalMatches = local.matches;
      finalCommands = local.commands;
      finalSection = local.recommendedSection;
      finalIntent = local.intent;
    } else {
      finalText =
        'I can help immediately with Microsoft error codes (AADSTS50076, 0x80180014), Teams/M365 network bandwidth & ports, certification roadmaps (AZ-305, MS-102), M365 license plans, or live service health. Pick one of the prompts below or ask about a specific product or code.';
      finalMatches = [];
      finalCommands = [];
      finalSection = 'overview';
    }

    const botMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: finalText,
      intent: finalIntent,
      recommendedSection: finalSection,
      matches: finalMatches.slice(0, 4),
      commands: finalCommands.slice(0, 2),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, botMsg]);
    setSending(false);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => onToggle(true)}
        aria-label="Open ms365.help AI Solutions Advisor"
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 violet-pill-btn inline-flex items-center gap-2 rounded-full px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-extrabold shadow-2xl cursor-pointer transition-transform hover:scale-105"
      >
        <Bot className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
        <span className="hidden sm:inline">Ask ms365 AI</span>
        <span className="sm:hidden">AI</span>
        <span className="h-2 w-2 rounded-full bg-sky-400 dark:bg-[#1e4596] animate-pulse" />
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="ms365.help AI Solutions Advisor"
      className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-50 w-[min(94vw,430px)] h-[min(78vh,620px)] rounded-3xl flex flex-col overflow-hidden bg-[#f7f9fc] dark:bg-[#0b111c] border border-[#0a162e]/15 dark:border-[#9cb6e6]/20 shadow-[0_24px_60px_-12px_rgba(10,22,46,0.38)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-[#eef2f8] via-[#f7f9fc] to-[#e8eef7] dark:from-[#0f182a] dark:via-[#121a28] dark:to-[#0c1422] border-b border-[var(--clay-border)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <MsProductLogo product="copilot" size={28} />
          <div className="min-w-0">
            <h2 className="font-display text-sm font-extrabold text-[var(--text-primary)] truncate">
              ms365.help AI Solutions Advisor
            </h2>
            <p className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 truncate">
              Learn, Errors, Network Ports, Licenses &amp; Health
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            title="Clear conversation"
            aria-label="Clear conversation"
            className="rounded-xl p-1.5 text-[var(--text-secondary)] hover:bg-emerald-500/15 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggle(false)}
            aria-label="Close AI Advisor"
            className="rounded-xl p-1.5 text-[var(--text-secondary)] hover:bg-rose-500/15 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Chat Log */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3">
        {messages.map((m) => (
          <div key={m.id} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && (
              <div className="h-7 w-7 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed space-y-2 ${
                m.role === 'user'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'skeuo-well text-[var(--text-primary)]'
              }`}
            >
              <div className="whitespace-pre-line">{m.text}</div>

              {m.matches && m.matches.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {m.matches.map((hit, idx) => (
                    <div
                      key={`${hit.title}-${idx}`}
                      className="rounded-xl border border-emerald-500/20 bg-white/70 dark:bg-emerald-950/45 p-2 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                          {hit.type}
                        </span>
                        {hit.url && (
                          <a
                            href={hit.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-sky-600 dark:text-sky-300 hover:underline"
                          >
                            Learn <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </div>
                      <div className="text-[11px] font-bold text-[var(--text-primary)]">{hit.title}</div>
                      <div className="text-[10px] text-[var(--text-secondary)]">{hit.detail}</div>
                    </div>
                  ))}
                </div>
              )}

              {m.commands && m.commands.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {m.commands.map((cmd, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-slate-950 text-emerald-300 p-2 font-mono text-[10px] flex items-start justify-between gap-2"
                    >
                      <div className="flex items-start gap-1.5 min-w-0">
                        <Terminal className="h-3 w-3 shrink-0 mt-0.5 text-emerald-400" />
                        <span className="break-all">{cmd}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyCommand(cmd)}
                        aria-label="Copy command"
                        className="shrink-0 rounded p-1 hover:bg-white/10 text-slate-300 cursor-pointer"
                      >
                        {copiedCmd === cmd ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {m.recommendedSection && m.recommendedSection !== 'overview' && (
                <button
                  type="button"
                  onClick={() => onJump(m.recommendedSection!)}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                >
                  Open in {SECTION_LABELS[m.recommendedSection]} <ArrowUpRight className="h-3 w-3" />
                </button>
              )}
            </div>

            {m.role === 'user' && (
              <div className="h-7 w-7 rounded-xl bg-sky-500/15 border border-sky-500/25 flex items-center justify-center shrink-0 mt-0.5">
                <User className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 px-2">
            <Sparkles className="h-3.5 w-3.5 animate-spin" />
            <span>Synthesizing Microsoft Learn &amp; live tenant data...</span>
          </div>
        )}
      </div>

      {/* Quick Prompt Chips */}
      <div className="px-3.5 py-2 border-t border-[var(--clay-border)] flex flex-wrap gap-1.5 bg-[#eef2f8] dark:bg-[#0e1522]">
        {QUICK_PROMPTS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => handleSend(chip)}
            className="rounded-full border border-[var(--clay-border)] bg-white dark:bg-[#162033] px-2.5 py-1 text-[10px] font-bold text-[var(--text-primary)] hover:border-[#2f64c8]/50 transition cursor-pointer"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 px-3.5 py-3 border-t border-[var(--clay-border)] bg-white dark:bg-[#0a101b]"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about errors, Teams bandwidth, AZ-305, E5..."
          className="flex-1 rounded-xl border border-emerald-500/20 bg-white/90 dark:bg-emerald-950/70 px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          aria-label="Send question"
          className="mint-pill-btn inline-flex items-center justify-center rounded-xl px-3 py-2 text-xs font-bold disabled:opacity-50 cursor-pointer"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
