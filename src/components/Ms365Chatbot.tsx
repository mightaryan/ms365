import { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Check,
  Copy,
  ExternalLink,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { ACADEMY_3D_LESSONS, CERT_BLUEPRINTS } from '../data/academy3d';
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
  matches?: ChatMatch[];
  commands?: string[];
  recommendedSection?: SectionId;
}

interface Ms365ChatbotProps {
  open: boolean;
  onToggle: (next: boolean) => void;
  snapshot: DashboardSnapshot;
  onJump: (section: SectionId) => void;
}

const QUICK_PROMPTS = [
  'Fix AADSTS50076 / MFA error',
  'Teams UDP ports & Learn bandwidth',
  'How do I plan AZ-305 + MS-102?',
  'Migrate from Get-MsolUser',
  'Latest LinkedIn Microsoft AI news',
  'Which M365 license for Intune & Copilot?',
];

export function Ms365Chatbot({ open, onToggle, snapshot, onJump }: Ms365ChatbotProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I am the ms365.help Copilot Solutions Engineer. Ask me about any Microsoft error code (AADSTS*, 0x8018*, 550*), service health ETA, network bandwidth/allowed domains, PowerShell Graph migration, M365 licensing, or 3D certification path.',
    },
  ]);

  function copyCmd(id: string, cmd: string) {
    navigator.clipboard.writeText(cmd);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  function buildLocalFallbackMatches(q: string): {
    matches: ChatMatch[];
    commands: string[];
    recommendedSection: SectionId;
    leadText: string;
  } {
    const ql = q.toLowerCase();
    const matches: ChatMatch[] = [];
    const commands: string[] = [];
    let recommendedSection: SectionId = 'overview';
    let leadText = 'Here are the exact Microsoft solutions & resources matched for your query:';

    const errMatches = MS_ERROR_CODES.filter((e) =>
      `${e.code} ${e.product} ${e.title} ${e.plainMeaning}`.toLowerCase().includes(ql) ||
      ql.split(/\s+/).some((w) => w.length >= 4 && `${e.code} ${e.title}`.toLowerCase().includes(w))
    ).slice(0, 3);

    if (errMatches.length) {
      recommendedSection = 'health';
      leadText = `Found ${errMatches.length} matching Microsoft error code fix(es):`;
      errMatches.forEach((e) => {
        matches.push({
          type: `Error ${e.code}`,
          title: `${e.product}: ${e.title}`,
          detail: `${e.plainMeaning} Fix: ${e.fixSteps.join(' • ')}`,
          section: 'health',
        });
      });
    }

    const certMatches = CERT_BLUEPRINTS.filter((c) =>
      ql.includes(c.code.toLowerCase()) ||
      ql.split(/\s+/).some((w) => w.length >= 3 && `${c.code} ${c.title} ${c.roleFocus}`.toLowerCase().includes(w))
    ).slice(0, 2);

    certMatches.forEach((c) => {
      recommendedSection = 'academy';
      matches.push({
        type: `${c.code} Cert`,
        title: `${c.title} (${c.level})`,
        detail: `${c.whatToGet} ${c.howToGet[0] || ''}`,
        section: 'academy',
        url: c.officialUrl,
      });
    });

    const labMatches = ACADEMY_3D_LESSONS.filter((l) =>
      ql.split(/\s+/).some((w) => w.length >= 3 && `${l.title} ${l.certCode} ${l.tldr}`.toLowerCase().includes(w))
    ).slice(0, 2);

    labMatches.forEach((l) => {
      if (recommendedSection === 'overview') recommendedSection = 'academy';
      matches.push({
        type: `3D Lab (${l.certCode})`,
        title: l.title,
        detail: l.tldr,
        section: 'academy',
      });
    });

    if (/licens|sku|e3|e5|business premium|copilot price|intune license/i.test(ql)) {
      recommendedSection = 'store';
      leadText = 'Microsoft 365 License Recommendation:';
      matches.unshift({
        type: 'Licensing Advisor',
        title: 'M365 Business Premium ($22/user, <=300 seats) vs M365 E5 ($57/user)',
        detail:
          'Business Premium includes Entra P1, Intune MDM & Defender for Business. Add M365 Copilot (+$30/user) cleanly on BusPrem, E3, or E5.',
        section: 'store',
      });
    }

    if (/tenant|dns|spf|dkim|dmarc|setup/i.test(ql) && matches.length === 0) {
      recommendedSection = 'tenant';
      leadText = 'Use our 5-phase Tenant Setup Studio + DNS Generator for zero-to-production deployment:';
    }

    if (!matches.length && snapshot.news.length) {
      snapshot.news.slice(0, 2).forEach((n) =>
        matches.push({
          type: n.category,
          title: n.title,
          detail: n.summary,
          section: 'news',
          url: n.url,
        })
      );
    }

    return { matches: matches.slice(0, 5), commands, recommendedSection, leadText };
  }

  async function handleAsk(promptOverride?: string) {
    const q = (promptOverride ?? input).trim();
    if (!q || loading) return;
    if (!promptOverride) setInput('');

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const local = buildLocalFallbackMatches(q);
      let serverData: {
        recommendedSection?: SectionId;
        matches?: ChatMatch[];
        commands?: string[];
      } | null = null;

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q }),
        });
        if (res.ok) serverData = await res.json();
      } catch {
        serverData = null;
      }

      const combinedMatches = Array.from(
        new Map(
          [...local.matches, ...(serverData?.matches || [])].map((m) => [m.title, m])
        ).values()
      ).slice(0, 5);

      const finalSection =
        local.recommendedSection !== 'overview'
          ? local.recommendedSection
          : serverData?.recommendedSection || 'overview';

      const cmds = serverData?.commands?.length ? serverData.commands : local.commands;

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text:
            combinedMatches.length > 0
              ? local.leadText
              : 'I checked our live Microsoft 365, Azure, Learn, and Error catalogs. Open the suggested module below or narrow your error code / product term:',
          matches: combinedMatches,
          commands: cmds,
          recommendedSection: finalSection,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Floating Claymorphism Trigger Button */}
      {!open && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open ms365.help AI Assistant"
          className="violet-pill-btn fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 rounded-full px-4 py-3 text-xs font-extrabold shadow-2xl cursor-pointer"
        >
          <Bot className="h-4 w-4" />
          <span>Ask ms365 AI</span>
          <Sparkles className="h-3.5 w-3.5 text-amber-200" />
        </button>
      )}

      {/* Responsive Mobile & Desktop Chat Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="ms365.help AI Solutions Chatbot"
          className="glass-card-strong fixed inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-5 sm:right-5 z-50 w-auto sm:w-[430px] max-h-[82vh] rounded-3xl flex flex-col overflow-hidden shadow-2xl border-emerald-500/35"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-emerald-500/18 flex items-center justify-between gap-2 bg-gradient-to-r from-emerald-500/12 via-sky-500/10 to-violet-500/12">
            <div className="flex items-center gap-2.5 min-w-0">
              <MsProductLogo product="copilot" size={26} />
              <div className="min-w-0">
                <div className="font-display text-xs sm:text-sm font-extrabold text-[var(--text-primary)] truncate">
                  ms365.help AI Solutions Advisor
                </div>
                <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 truncate">
                  Errors • Bandwidth • 3D Academy • PowerShell
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              className="rounded-xl p-1.5 hover:bg-emerald-500/15 cursor-pointer"
              aria-label="Close AI Advisor"
            >
              <X className="h-4 w-4 text-[var(--text-primary)]" />
            </button>
          </div>

          {/* Starter Prompt Rail */}
          <div className="px-3 py-2 border-b border-emerald-500/12 flex items-center gap-1.5 overflow-x-auto clay-rail">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => handleAsk(qp)}
                className="shrink-0 whitespace-nowrap skeuo-well rounded-full px-2.5 py-1 text-[10px] font-bold text-[var(--text-primary)] hover:border-violet-500/45 cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Conversation Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'mint-pill-btn font-semibold'
                      : 'skeuo-well text-[var(--text-primary)] space-y-2.5'
                  }`}
                >
                  <p>{m.text}</p>

                  {m.matches && m.matches.length > 0 && (
                    <div className="space-y-1.5">
                      {m.matches.map((hit) => (
                        <div
                          key={hit.title}
                          className="rounded-xl bg-white/80 dark:bg-emerald-950/55 border border-emerald-500/15 p-2.5 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="sky-accent-badge rounded-full px-2 py-0.5 text-[9px] font-extrabold">
                              {hit.type}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {hit.section && (
                                <button
                                  type="button"
                                  onClick={() => onJump(hit.section!)}
                                  className="text-[10px] font-bold text-emerald-600 dark:text-emerald-300 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                                >
                                  Open <ArrowRight className="h-2.5 w-2.5" />
                                </button>
                              )}
                              {hit.url && (
                                <a
                                  href={hit.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[10px] font-bold text-sky-600 dark:text-sky-300 hover:underline inline-flex items-center gap-0.5"
                                >
                                  Docs <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              )}
                            </div>
                          </div>
                          <div className="font-bold text-[11px] text-[var(--text-primary)]">{hit.title}</div>
                          <div className="text-[10px] text-[var(--text-secondary)]">{hit.detail}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {m.commands && m.commands.length > 0 && (
                    <div className="space-y-1.5">
                      {m.commands.map((cmd, idx) => (
                        <div key={cmd} className="code-glass rounded-xl p-2 space-y-1">
                          <div className="flex items-center justify-between text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                            <span>CLI / PowerShell Fix</span>
                            <button
                              type="button"
                              onClick={() => copyCmd(`${m.id}-${idx}`, cmd)}
                              className="inline-flex items-center gap-1 cursor-pointer"
                            >
                              {copiedId === `${m.id}-${idx}` ? <Check className="h-2.5 w-2.5" /> : <Copy className="h-2.5 w-2.5" />}
                              <span>{copiedId === `${m.id}-${idx}` ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>
                          <pre className="font-mono text-[10px] text-[var(--text-primary)] whitespace-pre-wrap break-words">
                            {cmd}
                          </pre>
                        </div>
                      ))}
                    </div>
                  )}

                  {m.recommendedSection && m.recommendedSection !== 'overview' && (
                    <button
                      type="button"
                      onClick={() => onJump(m.recommendedSection!)}
                      className="sky-pill-btn w-full rounded-xl py-1.5 text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1"
                    >
                      <span>Jump to {m.recommendedSection.toUpperCase()} Workspace</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="skeuo-well rounded-2xl px-3.5 py-2 text-xs text-[var(--text-muted)]">
                Searching Microsoft live catalogs &amp; error KB...
              </div>
            )}
          </div>

          {/* Prompt Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            className="p-3 border-t border-emerald-500/18 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask error code, cert plan, Teams ports, DNS..."
              className="flex-1 rounded-2xl border border-emerald-500/20 bg-white/80 dark:bg-emerald-950/50 px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="mint-pill-btn shrink-0 rounded-2xl p-2.5 cursor-pointer disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
