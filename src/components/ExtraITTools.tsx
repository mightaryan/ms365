import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Gauge,
  KeyRound,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { MS_ERROR_CODES } from '../data/tenantSetupData';

function CopyBtn({
  id,
  value,
  copiedKey,
  onCopy,
  label = 'Copy',
}: {
  id: string;
  value: string;
  copiedKey: string | null;
  onCopy: (k: string, v: string) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onCopy(id, value)}
      className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
    >
      {copiedKey === id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copiedKey === id ? 'Copied' : label}</span>
    </button>
  );
}

/* 1. SPF 10-DNS-Lookup Counter & Flattener Validator */
export function SpfLookupTool({
  copiedKey,
  onCopy,
}: {
  copiedKey: string | null;
  onCopy: (k: string, v: string) => void;
}) {
  const [spf, setSpf] = useState(
    'v=spf1 include:spf.protection.outlook.com include:_spf.google.com include:servers.mcsv.net include:sendgrid.net include:mail.zendesk.com ip4:40.107.0.0/16 ~all'
  );

  const tokens = spf.trim().split(/\s+/).filter(Boolean);
  const lookupMechanisms = tokens.filter((t) =>
    /^(include:|a$|a:|a\/|mx$|mx:|mx\/|ptr|exists:|redirect=)/i.test(t)
  );
  const includes = tokens.filter((t) => /^include:/i.test(t));
  const hasPtr = tokens.some((t) => /^ptr(:|$)/i.test(t));
  const allTerm = tokens.find((t) => /^[+\-~?]all$/i.test(t)) || '';
  const startsSpf = /^v=spf1$/i.test(tokens[0] || '');
  const lookupCount = lookupMechanisms.length;
  const charLen = spf.trim().length;
  const overLimit = lookupCount > 10;

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-7 space-y-5">
      <div>
        <span className="sky-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase">
          RFC 7208 Mail Validator
        </span>
        <h2 className="mt-1.5 font-display text-xl font-extrabold text-[var(--text-primary)]">
          SPF 10-DNS-Lookup Counter &amp; Security Auditor
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Paste any SPF TXT record to check the strict 10-lookup RFC ceiling, Microsoft 365 alignment, dangerous `+all`/`ptr` terms, and TXT length limits.
        </p>
      </div>

      <textarea
        rows={3}
        value={spf}
        onChange={(e) => setSpf(e.target.value)}
        className="skeuo-well w-full rounded-2xl p-3.5 font-mono text-xs text-[var(--text-primary)]"
        placeholder="v=spf1 include:spf.protection.outlook.com -all"
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className={`rounded-2xl border p-3.5 ${overLimit ? 'border-rose-500/40 bg-rose-500/10' : 'skeuo-well'}`}>
          <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Direct Lookups</div>
          <div className={`mt-1 font-display text-2xl font-extrabold ${overLimit ? 'text-rose-500' : 'text-[var(--text-primary)]'}`}>
            {lookupCount} / 10
          </div>
          <div className="text-[10px] text-[var(--text-muted)]">Nested includes may add more</div>
        </div>
        <div className="skeuo-well rounded-2xl p-3.5">
          <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">TXT Length</div>
          <div className={`mt-1 font-display text-2xl font-extrabold ${charLen > 255 ? 'text-amber-500' : 'text-[var(--text-primary)]'}`}>
            {charLen} B
          </div>
          <div className="text-[10px] text-[var(--text-muted)]">{charLen > 255 ? 'Needs split strings!' : 'Fits 255B chunk'}</div>
        </div>
        <div className="skeuo-well rounded-2xl p-3.5">
          <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Ending Policy</div>
          <div className="mt-1 font-mono text-xl font-extrabold text-[var(--text-primary)]">
            {allTerm || 'MISSING'}
          </div>
          <div className="text-[10px] text-[var(--text-muted)]">
            {allTerm === '-all' ? 'Hardfail (Best)' : allTerm === '~all' ? 'Softfail (Common)' : allTerm === '+all' ? 'CRITICAL: Allows all!' : 'Add -all'}
          </div>
        </div>
        <div className="skeuo-well rounded-2xl p-3.5">
          <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Includes Found</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">
            {includes.length}
          </div>
          <div className="text-[10px] text-[var(--text-muted)]">External senders</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="skeuo-well rounded-2xl p-4 space-y-2">
          <div className="font-extrabold text-[var(--text-primary)]">Detected Lookup Mechanisms</div>
          {lookupMechanisms.length === 0 ? (
            <p className="text-[var(--text-muted)]">None detected.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {lookupMechanisms.map((m, i) => (
                <span key={i} className="rounded-lg bg-emerald-500/12 border border-emerald-500/20 px-2 py-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  {m}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="skeuo-well rounded-2xl p-4 space-y-1.5">
          <div className="font-extrabold text-[var(--text-primary)]">Audit Warnings &amp; Advice</div>
          {!startsSpf && <p className="text-rose-500 font-semibold">• Missing `v=spf1` header prefix.</p>}
          {overLimit && <p className="text-rose-500 font-semibold">• Exceeds 10 DNS lookups (PermError risk)! Move bulk tools to subdomains (`mail.brand.com`).</p>}
          {hasPtr && <p className="text-amber-500 font-semibold">• Remove deprecated `ptr` mechanism (RFC 7208 discourages it).</p>}
          {allTerm === '+all' && <p className="text-rose-500 font-semibold">• `+all` authorizes every attacker on the Internet to spoof your domain!</p>}
          {startsSpf && !overLimit && !hasPtr && allTerm !== '+all' && (
            <p className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-semibold">
              <CheckCircle2 className="h-4 w-4" /> Looks clean! Verify nested vendor includes via Live MX/SPF audit too.
            </p>
          )}
        </div>
      </div>

      <div className="code-glass rounded-2xl p-3 flex items-center justify-between gap-2">
        <code className="font-mono text-[11px] text-[var(--text-primary)] break-all">
          Resolve-DnsName -Name "yourdomain.com" -Type TXT | Where-Object Strings -match "v=spf1"
        </code>
        <CopyBtn id="spf-cmd" value='Resolve-DnsName -Name "yourdomain.com" -Type TXT | Where-Object Strings -match "v=spf1"' copiedKey={copiedKey} onCopy={onCopy} />
      </div>
    </section>
  );
}

/* 2. Instant Error Code & Exit Code Decoder */
const EXTRA_EXIT_CODES = [
  { code: '1603', product: 'MSI / Intune Win32', title: 'Fatal error during installation', plainMeaning: 'MSI returned generic failure (locked file, pending reboot, missing prerequisite VC++ / .NET, or insufficient privileges).', fixSteps: ['Re-run installer with `/L*V C:\\Windows\\Temp\\app.log` and search `Return value 3`.', 'Test silently in SYSTEM context using `psexec -s -i cmd.exe`.'] },
  { code: '3010', product: 'MSI / Intune Win32', title: 'Success — Reboot required to finish', plainMeaning: 'Installation succeeded cleanly; Intune should treat this as Soft Reboot (graceful restart prompt).', fixSteps: ['Map exit code `3010` to Soft Reboot inside Intune Win32 Return Codes.', 'Never mark `3010` as Failed inside custom wrapper scripts.'] },
  { code: '0x80070005', product: 'Windows / Autopilot', title: 'E_ACCESSDENIED — Access Denied', plainMeaning: 'Script, registry write, or Intune enrollment task lacked elevated permissions or hit ASR/AppLocker block.', fixSteps: ['Verify Intune Win32 install behavior is set to `System` when writing to `HKLM` or `Program Files`.', 'Review Defender ASR & Event Viewer Applications/Operational logs.'] },
  { code: '0x80072EE7', product: 'Windows Update / Intune', title: 'DNS name resolution failure', plainMeaning: 'Device could not resolve Microsoft Update, Delivery Optimization, or Intune MDM cloud endpoints.', fixSteps: ['Verify proxy PAC, captive portal Wi-Fi, and DNS servers.', 'Run `Test-NetConnection manage.microsoft.com -Port 443`.'] },
];

export function ErrorCodeTool({
  copiedKey,
  onCopy,
}: {
  copiedKey: string | null;
  onCopy: (k: string, v: string) => void;
}) {
  const [q, setQ] = useState('');
  const allCodes = [...MS_ERROR_CODES, ...EXTRA_EXIT_CODES];
  const matches = allCodes.filter((e) =>
    !q.trim()
      ? true
      : `${e.code} ${e.product} ${e.title} ${e.plainMeaning} ${e.fixSteps.join(' ')}`.toLowerCase().includes(q.trim().toLowerCase())
  );

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-7 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
            Microsoft Error &amp; Exit Code Quick Decoder ({allCodes.length} Codes)
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Search `AADSTS*`, Intune `0x8018*`, Exchange SMTP `550/451`, Autopilot `0x8007*`, or Win32 MSI exit codes (`1603`, `3010`).
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="e.g. AADSTS50076, 1603, 0x8018..."
            className="skeuo-well w-full rounded-2xl pl-9 pr-4 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[540px] overflow-y-auto pr-1">
        {matches.slice(0, 20).map((e) => (
          <div key={e.code} className="skeuo-well rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-500/12 px-2.5 py-0.5 rounded-lg">
                {e.code}
              </span>
              <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">{e.product}</span>
            </div>
            <div className="text-sm font-bold text-[var(--text-primary)]">{e.title}</div>
            <p className="text-xs text-[var(--text-secondary)]">{e.plainMeaning}</p>
            <ul className="space-y-1 text-[11px] text-[var(--text-primary)]">
              {e.fixSteps.map((st, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{st}</span>
                </li>
              ))}
            </ul>
            <div className="pt-1 flex justify-end">
              <CopyBtn
                id={`err-${e.code}`}
                value={`${e.code} — ${e.title}: ${e.fixSteps.join(' | ')}`}
                copiedKey={copiedKey}
                onCopy={onCopy}
                label="Copy Fix"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* 3. Intune Win32 Package Builder */
export function Win32PackagerTool({
  copiedKey,
  onCopy,
}: {
  copiedKey: string | null;
  onCopy: (k: string, v: string) => void;
}) {
  const [appName, setAppName] = useState('7-Zip Enterprise x64');
  const [sourceDir, setSourceDir] = useState('C:\\IntuneApps\\7zip');
  const [setupFile, setSetupFile] = useState('7z2409-x64.msi');
  const [outputDir, setOutputDir] = useState('C:\\IntuneOut\\7zip');
  const [installArgs, setInstallArgs] = useState('/quiet /norestart');
  const [uninstallArgs, setUninstallArgs] = useState('/x {PRODUCT-GUID} /quiet /norestart');

  const isMsi = setupFile.toLowerCase().endsWith('.msi');
  const wrapCmd = `.\\IntuneWinAppUtil.exe -c "${sourceDir}" -s "${setupFile}" -o "${outputDir}" -q`;
  const installCmd = isMsi ? `msiexec /i "${setupFile}" ${installArgs}` : `"${setupFile}" ${installArgs}`;
  const uninstallCmd = isMsi ? `msiexec ${uninstallArgs}` : uninstallArgs;

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-7 space-y-5">
      <div>
        <span className="mint-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase">
          <Package className="h-3 w-3" /> Microsoft Intune Win32
        </span>
        <h2 className="mt-1.5 font-display text-xl font-extrabold text-[var(--text-primary)]">
          Intune `.intunewin` Package &amp; Command Generator
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Build deterministic `IntuneWinAppUtil.exe` wrapping commands, silent install/uninstall strings, and recommended return codes.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        {[
          { label: 'Display Name', val: appName, set: setAppName },
          { label: 'Source Folder', val: sourceDir, set: setSourceDir },
          { label: 'Installer Filename (.msi/.exe)', val: setupFile, set: setSetupFile },
          { label: 'Output Folder', val: outputDir, set: setOutputDir },
          { label: 'Silent Install Args', val: installArgs, set: setInstallArgs },
          { label: 'Silent Uninstall Command/Args', val: uninstallArgs, set: setUninstallArgs },
        ].map((f) => (
          <label key={f.label} className="space-y-1 block">
            <span className="font-bold text-[var(--text-primary)]">{f.label}</span>
            <input
              type="text"
              value={f.val}
              onChange={(e) => f.set(e.target.value)}
              className="skeuo-well w-full rounded-xl px-3 py-2 font-mono text-[11px] text-[var(--text-primary)]"
            />
          </label>
        ))}
      </div>

      <div className="space-y-3">
        {[
          { k: 'wrap', title: '1. Wrap Package (.intunewin)', val: wrapCmd },
          { k: 'inst', title: '2. Intune Install Command', val: installCmd },
          { k: 'uninst', title: '3. Intune Uninstall Command', val: uninstallCmd },
        ].map((block) => (
          <div key={block.k} className="code-glass rounded-2xl p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                {block.title}
              </span>
              <CopyBtn id={`w32-${block.k}`} value={block.val} copiedKey={copiedKey} onCopy={onCopy} />
            </div>
            <pre className="font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap break-all">{block.val}</pre>
          </div>
        ))}
      </div>

      <div className="skeuo-well rounded-2xl p-4 text-xs text-[var(--text-secondary)] flex items-start gap-2">
        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
        <span>
          <strong>Recommended Settings for {appName}:</strong> Install behavior = <code>System</code> • Return codes = <code>0</code> (Success), <code>1707</code> (Success), <code>3010</code> (Soft reboot), <code>1641</code> (Hard reboot) • Test locally via <code>psexec -s -i cmd.exe</code> before ESP assignment!
        </span>
      </div>
    </section>
  );
}

/* 4. Teams QoS DSCP & Branch Bandwidth Planner */
export function TeamsQosPlannerTool({
  copiedKey,
  onCopy,
}: {
  copiedKey: string | null;
  onCopy: (k: string, v: string) => void;
}) {
  const [users, setUsers] = useState(50);
  const [videoPct, setVideoPct] = useState(65);
  const [sharePct, setSharePct] = useState(25);

  const audioUsers = users;
  const videoUsers = Math.round((users * videoPct) / 100);
  const shareUsers = Math.round((users * sharePct) / 100);

  const audioMbps = (audioUsers * 0.058); // 58 kbps w/ overhead
  const videoMbps = (videoUsers * 2.0);   // 720p/1080p group HD average
  const shareMbps = (shareUsers * 0.35);  // app/screen share
  const totalMbps = audioMbps + videoMbps + shareMbps;
  const headroomMbps = totalMbps * 1.25;

  const qosScript = [
    '# Microsoft Teams Windows QoS DSCP Policy (Run Elevated)',
    'New-NetQosPolicy -Name "Teams-Audio" -AppPathNameMatchCondition "ms-teams.exe" -IPProtocolMatchCondition UDP -IPSrcPortStartMatchCondition 50000 -IPSrcPortEndMatchCondition 50019 -DSCPAction 46 -NetworkProfile All',
    'New-NetQosPolicy -Name "Teams-Video" -AppPathNameMatchCondition "ms-teams.exe" -IPProtocolMatchCondition UDP -IPSrcPortStartMatchCondition 50020 -IPSrcPortEndMatchCondition 50039 -DSCPAction 34 -NetworkProfile All',
    'New-NetQosPolicy -Name "Teams-Share" -AppPathNameMatchCondition "ms-teams.exe" -IPProtocolMatchCondition UDP -IPSrcPortStartMatchCondition 50040 -IPSrcPortEndMatchCondition 50059 -DSCPAction 18 -NetworkProfile All',
  ].join('\n');

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-7 space-y-5">
      <div>
        <span className="sky-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase">
          <Gauge className="h-3 w-3" /> Teams Network Planner
        </span>
        <h2 className="mt-1.5 font-display text-xl font-extrabold text-[var(--text-primary)]">
          Teams Branch Bandwidth &amp; QoS DSCP Calculator
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Estimate required symmetric branch WAN bandwidth for concurrent Microsoft Teams users + copy Windows DSCP QoS PowerShell policies.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="skeuo-well rounded-2xl p-4 space-y-2">
          <div className="flex justify-between font-bold"><span>Concurrent Users</span><span className="font-mono">{users}</span></div>
          <input type="range" min={5} max={500} step={5} value={users} onChange={(e) => setUsers(Number(e.target.value))} className="w-full cursor-pointer" />
        </div>
        <div className="skeuo-well rounded-2xl p-4 space-y-2">
          <div className="flex justify-between font-bold"><span>HD Video Ratio</span><span className="font-mono">{videoPct}%</span></div>
          <input type="range" min={0} max={100} step={5} value={videoPct} onChange={(e) => setVideoPct(Number(e.target.value))} className="w-full cursor-pointer" />
        </div>
        <div className="skeuo-well rounded-2xl p-4 space-y-2">
          <div className="flex justify-between font-bold"><span>Screen Share Ratio</span><span className="font-mono">{sharePct}%</span></div>
          <input type="range" min={0} max={100} step={5} value={sharePct} onChange={(e) => setSharePct(Number(e.target.value))} className="w-full cursor-pointer" />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="skeuo-well rounded-2xl p-4">
          <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Audio (DSCP 46 EF)</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">{audioMbps.toFixed(1)} Mbps</div>
        </div>
        <div className="skeuo-well rounded-2xl p-4">
          <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Video (DSCP 34 AF41)</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">{videoMbps.toFixed(1)} Mbps</div>
        </div>
        <div className="skeuo-well rounded-2xl p-4">
          <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Share (DSCP 18 AF21)</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">{shareMbps.toFixed(1)} Mbps</div>
        </div>
        <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4">
          <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">WAN Target (+25%)</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">{headroomMbps.toFixed(1)} Mbps</div>
          <div className="text-[10px] text-[var(--text-muted)]">Baseline: {totalMbps.toFixed(1)} Mbps</div>
        </div>
      </div>

      <div className="code-glass rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
            <Terminal className="inline h-3.5 w-3.5 mr-1" /> Windows Endpoint QoS PowerShell
          </span>
          <CopyBtn id="teams-qos" value={qosScript} copiedKey={copiedKey} onCopy={onCopy} label="Copy Script" />
        </div>
        <pre className="font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap break-all">{qosScript}</pre>
      </div>
    </section>
  );
}

/* 5. Conditional Access Report-Only JSON Builder */
const CA_TEMPLATES = [
  { id: 'legacy', label: 'CA01 • Block Legacy Auth', clientApps: ['exchangeActiveSync', 'other'], grant: ['block'] },
  { id: 'admin-mfa', label: 'CA02 • Admin Phishing-Resistant MFA', clientApps: ['all'], grant: ['mfa'], strength: 'Phishing-resistant MFA' },
  { id: 'compliant', label: 'CA03 • Require Compliant Device', clientApps: ['all'], grant: ['compliantDevice', 'mfa'] },
  { id: 'guest-mfa', label: 'CA04 • External Guests MFA (7d)', clientApps: ['all'], grant: ['mfa'], users: 'GuestsOrExternalUsers' },
];

export function CaPolicyBuilderTool({
  copiedKey,
  onCopy,
}: {
  copiedKey: string | null;
  onCopy: (k: string, v: string) => void;
}) {
  const [tplId, setTplId] = useState('legacy');
  const [excludeGroup, setExcludeGroup] = useState('<BREAK-GLASS-GROUP-OBJECT-ID>');

  const tpl = CA_TEMPLATES.find((t) => t.id === tplId) || CA_TEMPLATES[0];
  const jsonPayload = JSON.stringify(
    {
      displayName: tpl.label,
      state: 'enabledForReportingButNotEnforced',
      conditions: {
        users: {
          includeUsers: tpl.users === 'GuestsOrExternalUsers' ? [] : ['All'],
          includeGuestsOrExternalUsers:
            tpl.users === 'GuestsOrExternalUsers' ? { guestOrExternalUserTypes: 'b2bCollaborationGuest' } : undefined,
          excludeGroups: [excludeGroup || '<BREAK-GLASS-GROUP-ID>'],
        },
        applications: { includeApplications: ['All'] },
        clientAppTypes: tpl.clientApps,
      },
      grantControls: {
        operator: 'OR',
        builtInControls: tpl.grant,
      },
    },
    null,
    2
  );

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-7 space-y-5">
      <div>
        <span className="mint-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase">
          <ShieldCheck className="h-3 w-3" /> Safe Report-Only Default
        </span>
        <h2 className="mt-1.5 font-display text-xl font-extrabold text-[var(--text-primary)]">
          Entra Conditional Access Policy JSON Generator
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Generate Microsoft Graph-ready Conditional Access JSON in safe `enabledForReportingButNotEnforced` mode with Break-Glass exclusions pre-wired.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CA_TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTplId(t.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              tplId === t.id ? 'mint-pill-btn' : 'skeuo-well text-[var(--text-secondary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <label className="block space-y-1 text-xs max-w-md">
        <span className="font-bold text-[var(--text-primary)]">Break-Glass Exclusion Group Object ID</span>
        <input
          type="text"
          value={excludeGroup}
          onChange={(e) => setExcludeGroup(e.target.value)}
          className="skeuo-well w-full rounded-xl px-3 py-2 font-mono text-[11px] text-[var(--text-primary)]"
        />
      </label>

      <div className="code-glass rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
            POST https://graph.microsoft.com/v1.0/identity/conditionalAccess/policies
          </span>
          <CopyBtn id="ca-json" value={jsonPayload} copiedKey={copiedKey} onCopy={onCopy} label="Copy JSON" />
        </div>
        <pre className="font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap break-words max-h-80 overflow-y-auto">
          {jsonPayload}
        </pre>
      </div>
    </section>
  );
}

/* 6. Break-Glass Secret Generator + Base64 / KQL Time Helper */
function genCryptoSecret(len: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+';
  const buf = new Uint32Array(len);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => chars[n % chars.length]).join('');
}

export function BreakGlassEncoderTool({
  copiedKey,
  onCopy,
}: {
  copiedKey: string | null;
  onCopy: (k: string, v: string) => void;
}) {
  const [length, setLength] = useState(32);
  const [secret, setSecret] = useState(() => genCryptoSecret(32));
  const [b64Input, setB64Input] = useState('https://login.microsoftonline.com/common/v2.0');
  const [b64Mode, setB64Mode] = useState<'encode' | 'decode'>('encode');

  const entropyBits = Math.round(length * Math.log2(71));
  let b64Output = '';
  try {
    b64Output = b64Mode === 'encode' ? btoa(b64Input) : atob(b64Input.trim());
  } catch {
    b64Output = 'Invalid Base64 string';
  }

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-7 space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="gold-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase">
              <KeyRound className="h-3 w-3" /> WebCrypto Local Only
            </span>
            <h2 className="mt-1 font-display text-xl font-extrabold text-[var(--text-primary)]">
              Break-Glass Passphrase Generator &amp; Base64 Encoder
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSecret(genCryptoSecret(length))}
            className="mint-pill-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Regenerate
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="font-bold whitespace-nowrap">Length: {length} chars</span>
          <input
            type="range"
            min={24}
            max={56}
            step={2}
            value={length}
            onChange={(e) => {
              const next = Number(e.target.value);
              setLength(next);
              setSecret(genCryptoSecret(next));
            }}
            className="flex-1 max-w-xs cursor-pointer"
          />
          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">~{entropyBits} bits entropy</span>
        </div>

        <div className="code-glass rounded-2xl p-3.5 flex items-center justify-between gap-2">
          <code className="font-mono text-xs sm:text-sm font-bold text-[var(--text-primary)] break-all">{secret}</code>
          <CopyBtn id="bg-secret" value={secret} copiedKey={copiedKey} onCopy={onCopy} />
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--clay-border)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
            Local Base64 / SAML / OAuth Helper
          </h3>
          <div className="flex gap-1.5">
            {(['encode', 'decode'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setB64Mode(m)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold capitalize cursor-pointer ${
                  b64Mode === m ? 'mint-pill-btn' : 'skeuo-well text-[var(--text-secondary)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea
            rows={3}
            value={b64Input}
            onChange={(e) => setB64Input(e.target.value)}
            className="skeuo-well rounded-2xl p-3 font-mono text-xs text-[var(--text-primary)]"
          />
          <div className="code-glass rounded-2xl p-3 flex flex-col justify-between gap-2">
            <pre className="font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap break-all">{b64Output}</pre>
            <div className="flex justify-end">
              <CopyBtn id="b64-out" value={b64Output} copiedKey={copiedKey} onCopy={onCopy} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
