import type { MsProductKey } from '../components/MicrosoftLogos';

export interface AdminPortalBlade {
  bladeName: string;
  path: string;
  whatToCheck: string;
  hotkeyTip: string;
}

export interface AdminGuideStep {
  id: string;
  stepNumber: number;
  title: string;
  durationMin: number;
  portalPath: string;
  objective: string;
  configValues: string[];
  cliCommand: string;
  pitfallWarning: string;
}

export interface AdminDeepArticleSection {
  heading: string;
  body: string;
  bulletPoints?: string[];
  code?: string;
}

export interface AdminDeepArticle {
  id: string;
  title: string;
  readTimeMin: number;
  audience: string;
  takeAwayBanner: string;
  sections: AdminDeepArticleSection[];
}

export interface AdminCenterGuide {
  id: string;
  name: string;
  shortName: string;
  portalUrl: string;
  productKey: MsProductKey;
  image: string;
  imageCaption: string;
  leastPrivilegeRole: string;
  estimatedMinutes: number;
  difficulty: 'Core Essentials' | 'Zero Trust Deep Dive' | 'Enterprise Scale';
  summary: string;
  portalBlades: AdminPortalBlade[];
  steps: AdminGuideStep[];
  deepArticles: AdminDeepArticle[];
}

export const ADMIN_CENTER_GUIDES: AdminCenterGuide[] = [
  {
    id: 'm365-admin',
    name: 'Microsoft 365 Admin Center',
    shortName: 'M365 Admin',
    portalUrl: 'https://admin.microsoft.com',
    productKey: 'm365',
    image: '/images/m365-suite.jpg',
    imageCaption: 'Central tenant command plane for domains, licensing, org settings, release preferences, and Microsoft 365 Copilot seat rollout.',
    leastPrivilegeRole: 'Billing Admin + License Admin + Service Support Admin',
    estimatedMinutes: 30,
    difficulty: 'Core Essentials',
    summary:
      'The master cockpit for every Microsoft 365 tenant. Configure verified domains, manage CSP/EA license pools, monitor Service Health advisories, lock Integrated Apps consent, and tune Org Settings before delegating workloads.',
    portalBlades: [
      {
        bladeName: 'Users & Billing',
        path: 'Billing -> Licenses & Your products',
        whatToCheck: 'Reclaim unused E3/E5/Copilot seats from blocked accounts and check renewal dates.',
        hotkeyTip: 'Always assign licenses via Entra Security Groups rather than per-user manual clicks.',
      },
      {
        bladeName: 'Settings -> Org settings',
        path: 'Settings -> Org settings -> Services & Security',
        whatToCheck: 'Control Modern Auth, Integrated Apps, Calendar external sharing, and Copilot web grounding.',
        hotkeyTip: 'Audit "Security & privacy" tab monthly to verify Idle Session Timeout & Customer Lockbox.',
      },
      {
        bladeName: 'Health -> Service health',
        path: 'Health -> Service health & Message center',
        whatToCheck: 'Review active TM/EX/SP incidents and weekly Message Center breaking changes.',
        hotkeyTip: 'Sync Message Center tasks directly into Microsoft Planner so ops teams never miss deadlines.',
      },
      {
        bladeName: 'Setup -> Domains',
        path: 'Settings -> Domains',
        whatToCheck: 'Verify custom DNS health (MX, SPF, CNAME Autodiscover, EnterpriseEnrollment).',
        hotkeyTip: 'Set your primary vanity domain as Default so new UPNs never default to .onmicrosoft.com.',
      },
    ],
    steps: [
      {
        id: 'm365-s1',
        stepNumber: 1,
        title: 'Lock Integrated Apps & Disable Unverified Consent',
        durationMin: 6,
        portalPath: 'Settings -> Integrated apps -> Add-ins & User owned apps',
        objective: 'Stop employees from installing unapproved OAuth store add-ins that harvest mailbox or SharePoint data.',
        configValues: [
          'Let users access the Office Store: Off (Admin-managed deployment only)',
          'Admin consent workflow: Enabled with Security Team approvers',
          'Publish approved add-ins via Centralized Deployment to targeted groups',
        ],
        cliCommand: 'Get-MgPolicyAuthorizationPolicy | Select-Object AllowedToSignUpEmailBasedSubscriptions, DefaultUserRolePermissions',
        pitfallWarning: 'Never leave third-party Outlook add-in trials open tenant-wide; attackers abuse consent phishing.',
      },
      {
        id: 'm365-s2',
        stepNumber: 2,
        title: 'Configure Targeted Release & Idle Session Timeout',
        durationMin: 5,
        portalPath: 'Settings -> Org settings -> Organization profile -> Release preferences & Idle session timeout',
        objective: 'Test Microsoft 365 UI/feature updates on an IT Pilot ring first while terminating abandoned browser sessions.',
        configValues: [
          'Release track: Targeted release for selected users (IT/Champions pilot group)',
          'M365 web apps idle session timeout: 3 hours on unmanaged devices',
          'Usage reports anonymization: Enabled unless legal audit requires named telemetry',
        ],
        cliCommand: 'Get-MgOrganization | Select-Object DisplayName, TechnicalNotificationMails, SecurityComplianceNotificationMails',
        pitfallWarning: 'Standard Release for everyone delays troubleshooting visibility; always include an IT pilot group.',
      },
      {
        id: 'm365-s3',
        stepNumber: 3,
        title: 'Enable Group-Based Licensing & Auto-Reclaim Automation',
        durationMin: 8,
        portalPath: 'Billing -> Licenses -> Select Product -> Groups -> + Assign licenses',
        objective: 'Automate seat provisioning so HR joiner/mover/leaver groups grant E3/Business Premium/Copilot seats automatically.',
        configValues: [
          'Create Entra dynamic/security groups: LIC-M365-E5-Core, LIC-M365-Copilot-Wave1',
          'Disable unused service plans (e.g., Sway or Yammer) directly inside the group assignment template',
          'Audit "Reprocess" status weekly for duplicate proxyAddress or usageLocation missing errors',
        ],
        cliCommand: 'Get-MgSubscribedSku | Select-Object SkuPartNumber, @{N="Used";E={$_.ConsumedUnits}}, @{N="Total";E={$_.PrepaidUnits.Enabled}}',
        pitfallWarning: 'Users missing a 2-letter UsageLocation (e.g., "US") fail Group-Based Licensing silently!',
      },
      {
        id: 'm365-s4',
        stepNumber: 4,
        title: 'Connect Message Center Digest to Microsoft Planner / Teams',
        durationMin: 4,
        portalPath: 'Health -> Message center -> Preferences -> Planner syncing',
        objective: 'Turn upcoming cmdlet deprecations and UI changes into assigned weekly ops tickets automatically.',
        configValues: [
          'Sync categories: Major updates + Stay informed + Plan for change',
          'Target Team: IT Operations Hub -> Planner bucket "Microsoft Roadmap"',
          'Weekly email digest enabled for Exchange, Intune, and Entra owners',
        ],
        cliCommand: 'Get-MgServiceAnnouncementMessage -Top 10 | Select-Object Id, Category, Title, LastModifiedDateTime',
        pitfallWarning: 'Admins who ignore Message Center wake up surprised when legacy URLs or Cmdlets retire.',
      },
      {
        id: 'm365-s5',
        stepNumber: 5,
        title: 'Verify Technical & Billing Contacts + Primary Vanity Domain',
        durationMin: 4,
        portalPath: 'Settings -> Org settings -> Organization profile -> Organization information & Domains',
        objective: 'Ensure critical breach, quota, and certificate expiry alerts go to a monitored distribution list rather than a former employee.',
        configValues: [
          'Technical notification email: it-ops-alerts@yourdomain.com (never a single person!)',
          'Verify custom TXT + MX + Autodiscover green checkmarks across every domain',
          'Enable Customer Lockbox under Security & privacy (requires E5 / Compliance add-on)',
        ],
        cliCommand: 'Get-MgDomain | Select-Object Id, IsDefault, IsVerified, AuthenticationType',
        pitfallWarning: 'If the sole billing contact leaves the company, password recovery and invoice disputes stall.',
      },
      {
        id: 'm365-s6',
        stepNumber: 6,
        title: 'Review Microsoft 365 Adoption Score & Productivity Signals',
        durationMin: 3,
        portalPath: 'Reports -> Adoption score -> Communication, Meetings & Endpoint Analytics',
        objective: 'Measure real employee value from Teams, OneDrive Known Folder Move, and startup boot speed.',
        configValues: [
          'Target OneDrive content collaboration > 80% active cloud attachments vs email attachments',
          'Inspect Microsoft 365 Apps Update Channel health (Current / Monthly Enterprise)',
          'Keep organization-level aggregation ON for privacy compliance',
        ],
        cliCommand: 'Get-MgReportOffice365ActiveUserCount -Period "D30"',
        pitfallWarning: 'Avoid micro-tracking individuals; use aggregated org telemetry for training campaigns.',
      },
    ],
    deepArticles: [
      {
        id: 'm365-art-first-hour',
        title: 'The 60-Minute Blueprint: Hardening a Brand-New Microsoft 365 Tenant From Zero',
        readTimeMin: 8,
        audience: 'Tenant Architects & IT Admins',
        takeAwayBanner: 'Complete Identity, Domain Authentication, and Audit Logging BEFORE migrating a single employee mailbox.',
        sections: [
          {
            heading: '1. Why Order of Operations Saves Weeks of Cleanup',
            body: 'Most tenant pain happens when admins import users and open email before setting up Break-Glass accounts, Unified Audit Logging, SPF/DKIM/DMARC, and Group-Based Licensing. Fixing overshared links or compromised legacy SMTP AUTH accounts after 500 users log in takes 10x longer.',
            bulletPoints: [
              'Minute 0–15: Provision 2 cloud-only @tenant.onmicrosoft.com Break-Glass Global Admins on FIDO2 hardware keys and exclude them from Conditional Access.',
              'Minute 15–30: Verify custom DNS domain + MX + SPF (`-all`) + 2048-bit DKIM + DMARC (`p=quarantine`).',
              'Minute 30–45: Flip Unified Audit Log ON, block external Auto-Forwarding, disable SMTP AUTH globally, and configure Conditional Access MFA.',
              'Minute 45–60: Assign licenses via Entra Security Groups (`UsageLocation` populated via HR sync or script).',
            ],
          },
          {
            heading: '2. Quick PowerShell Health Check Every Monday',
            body: 'Run this read-only Graph & Exchange audit script each week to catch drift in license utilization, unverified domains, or forwarding rules.',
            code: 'Connect-MgGraph -Scopes "Organization.Read.All","Directory.Read.All","AuditLog.Read.All"\nGet-MgSubscribedSku | Select-Object SkuPartNumber, ConsumedUnits\nGet-MgDomain | Format-Table Id, IsVerified, IsDefault',
          },
        ],
      },
      {
        id: 'm365-art-lic-opt',
        title: 'License Optimization Playbook: Saving 20%+ Monthly Across E3, E5 & Business Premium',
        readTimeMin: 6,
        audience: 'IT Procurement & FinOps Leads',
        takeAwayBanner: 'Never give F1/Shared-Mailbox/Service accounts full E5 seats; harvest inactive 90-day licenses automatically.',
        sections: [
          {
            heading: 'Right-Sizing by Persona Instead of Blanket E5',
            body: 'Organizations under 300 users almost always save 35%+ choosing M365 Business Premium ($22/user/mo) over E3 ($36) + third-party AV/MDM, while enterprise tenants above 300 users should split between F3 frontline, E3 core knowledge workers, and E5 for admins/high-risk targets.',
            bulletPoints: [
              'Shared & Room Mailboxes: Keep UNLICENSED unless size exceeds 50 GB or Litigation Hold is needed.',
              'Deskless / Retail Workers: Microsoft 365 F1/F3 gives Teams, SharePoint read/collab, and Intune at a fraction of E3 cost.',
              'Dormant Copilot Add-On ($30/mo): Check Copilot Usage Report every 30 days; reassign unused Copilot seats from zero-prompt users.',
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'entra',
    name: 'Microsoft Entra Admin Center',
    shortName: 'Entra ID',
    portalUrl: 'https://entra.microsoft.com',
    productKey: 'entra',
    image: '/images/admin-entra.jpg',
    imageCaption: 'Zero Trust identity gatekeeper controlling Conditional Access, Phishing-Resistant MFA, PIM JIT elevation, and Enterprise OAuth apps.',
    leastPrivilegeRole: 'Conditional Access Admin + Privileged Role Admin (JIT via PIM)',
    estimatedMinutes: 35,
    difficulty: 'Zero Trust Deep Dive',
    summary:
      'Your Zero Trust control plane. Replace standing Global Admins with PIM, block Legacy Auth permanently, enforce Number-Matching / Passkey MFA, back up Break-Glass accounts, and lock user app consent.',
    portalBlades: [
      {
        bladeName: 'Conditional Access',
        path: 'Protection -> Conditional Access -> Policies',
        whatToCheck: 'Verify policies exist for Block Legacy Auth, Require MFA All Users, Phishing-Resistant MFA for Admins, and Compliant Device.',
        hotkeyTip: 'Always deploy new CA policies in "Report-only" mode for 48 hours and inspect Workbooks first!',
      },
      {
        bladeName: 'Authentication Methods',
        path: 'Protection -> Authentication methods -> Policies',
        whatToCheck: 'Migrate away from SMS/Voice toward Microsoft Authenticator Number Matching, FIDO2 Passkeys, and TAP.',
        hotkeyTip: 'Disable SMS/Voice OTP before attackers SIM-swap executive phone numbers.',
      },
      {
        bladeName: 'Privileged Identity Management',
        path: 'Identity governance -> Privileged Identity Management -> Microsoft Entra roles',
        whatToCheck: 'Confirm zero standing Global Admins (besides 2 Break-Glass accounts); require MFA + Ticket justification for activation.',
        hotkeyTip: 'Set Global Admin max activation duration to 4–8 hours so privileges automatically vanish.',
      },
      {
        bladeName: 'Enterprise Applications',
        path: 'Applications -> Enterprise applications -> Consent and permissions',
        whatToCheck: 'Block users from consenting to third-party risky scopes (`Mail.Read`, `Files.ReadWrite.All`).',
        hotkeyTip: 'Review "Permissions" tab quarterly and prune stale App Secrets past 180 days.',
      },
    ],
    steps: [
      {
        id: 'entra-s1',
        stepNumber: 1,
        title: 'Create 2 Cloud-Only Emergency Break-Glass Accounts',
        durationMin: 6,
        portalPath: 'Users -> All users -> + New user (on .onmicrosoft.com domain)',
        objective: 'Guarantee tenant recovery even if Conditional Access, IdP federation, or MFA cloud experiences an outage.',
        configValues: [
          'UPN: bg-emergency-1@tenant.onmicrosoft.com (Cloud-only, NEVER synced from on-prem AD)',
          'Auth: 25+ char unique passphrase + Physical FIDO2 YubiKey stored in safe',
          'Exclude BOTH Break-Glass accounts + 1 Break-Glass Exclusion Group from ALL CA policies',
          'Alert Sentinel/Monitor immediately if either Break-Glass account ever logs in',
        ],
        cliCommand: 'Get-MgUser -Filter "startsWith(userPrincipalName,\'bg-\')" | Select-Object DisplayName,UserPrincipalName,AccountEnabled',
        pitfallWarning: 'Never assign Break-Glass accounts to a single admin personal phone MFA — store hardware FIDO2 keys in separate safes.',
      },
      {
        id: 'entra-s2',
        stepNumber: 2,
        title: 'Enforce Block Legacy Authentication & Require MFA for All Users',
        durationMin: 7,
        portalPath: 'Protection -> Conditional Access -> + New policy -> Templates / Custom',
        objective: 'Eliminate password spray against POP/IMAP/SMTP/Exchange Web Services where MFA cannot prompt.',
        configValues: [
          'Policy CA01: Grant = Block Access for Client Apps = Exchange ActiveSync + Other Clients',
          'Policy CA02: All Users (exclude Break-Glass group) -> All Cloud Apps -> Grant = Require Multifactor Authentication',
          'Policy CA03 (Admins): Require Phishing-Resistant MFA Authentication Strength',
        ],
        cliCommand: 'Get-MgIdentityConditionalAccessPolicy | Select-Object DisplayName, State',
        pitfallWarning: 'Enabling Security Defaults AND Conditional Access at the same time is blocked; move directly to Conditional Access once P1/Business Premium is active.',
      },
      {
        id: 'entra-s3',
        stepNumber: 3,
        title: 'Enable Authenticator Number Matching, Location Context & FIDO2 Passkeys',
        durationMin: 5,
        portalPath: 'Protection -> Authentication methods -> Microsoft Authenticator & FIDO2',
        objective: 'Stop MFA Fatigue ("prompt bombing") dead in its tracks.',
        configValues: [
          'Require number matching for push notifications: Enabled (All Users)',
          'Show application name & geographic location in push notifications: Yes',
          'Enable FIDO2 Security Keys + Passkeys (Synced/Hardware) & Temporary Access Pass (TAP)',
        ],
        cliCommand: 'Get-MgPolicyAuthenticationMethodPolicy | Select-Object -ExpandProperty AuthenticationMethodConfigurations | Select-Object Id, State',
        pitfallWarning: 'Migrate old Legacy Per-User MFA toggles to "Disabled" once Conditional Access covers everyone so rules stay unified.',
      },
      {
        id: 'entra-s4',
        stepNumber: 4,
        title: 'Convert Standing Admin Roles to PIM Just-In-Time Eligibility',
        durationMin: 7,
        portalPath: 'Identity governance -> Privileged Identity Management -> Manage Roles -> Assignments',
        objective: 'Minimize blast radius if a daily laptop account is phished — daily driver accounts hold zero admin tokens when idle.',
        configValues: [
          'Max standing Global Admins: <= 4 (only Break-Glass = Permanent Active)',
          'Admin daily accounts: Assigned separate `-adm@` cloud accounts eligible via PIM',
          'Activation settings: Max 4h, Require MFA + Justification + Alert Security Ops',
        ],
        cliCommand: 'Get-MgRoleManagementDirectoryRoleEligibilityScheduleInstance -All | Select-Object PrincipalId, RoleDefinitionId, StartDateTime',
        pitfallWarning: 'Require Entra ID P2 or Governance add-on for PIM; verify eligible admins keep a separate `-adm` UPN.',
      },
      {
        id: 'entra-s5',
        stepNumber: 5,
        title: 'Lock Down Enterprise App User Consent (Block Illicit OAuth Phishing)',
        durationMin: 5,
        portalPath: 'Applications -> Enterprise applications -> Consent and permissions -> User consent settings',
        objective: 'Prevent attackers from sending malicious "Verify Document App" OAuth links that steal Exchange mail.',
        configValues: [
          'User consent for applications: "Allow user consent for apps from verified publishers, for selected low-impact permissions ONLY" OR "Do not allow user consent"',
          'Admin consent request workflow: Enabled -> Notify SecOps / Entra Admins',
        ],
        cliCommand: 'Get-MgOauth2PermissionGrant -All | Select-Object ClientId, ConsentType, Scope',
        pitfallWarning: 'Review existing tenant-wide OAuth grants immediately after hardening to purge old unauthorized apps.',
      },
      {
        id: 'entra-s6',
        stepNumber: 6,
        title: 'Block Risky Sign-Ins & Risky Users via Entra ID Protection (P2)',
        durationMin: 5,
        portalPath: 'Protection -> Conditional Access -> Conditions -> User risk / Sign-in risk',
        objective: 'Force instant password reset + MFA re-auth or block when leaked credentials or anonymous Tor IPs appear.',
        configValues: [
          'Sign-in Risk High/Medium -> Require MFA + Re-authentication',
          'User Risk High -> Require Secure Password Change (forces immediate session revocation)',
          'Combine with Continuous Access Evaluation (CAE) for instant token revocation',
        ],
        cliCommand: 'Get-MgRiskyUser -Filter "riskLevel eq \'high\'" | Select-Object UserPrincipalName, RiskState, RiskLastUpdatedDateTime',
        pitfallWarning: 'High User Risk auto-remediation requires SSPR enabled for target users so they can change passwords cleanly.',
      },
    ],
    deepArticles: [
      {
        id: 'entra-art-ca-matrix',
        title: 'Zero Trust Conditional Access Persona Matrix: The 8 Core Policies Every Tenant Needs',
        readTimeMin: 9,
        audience: 'Identity Engineers & SC-300 Architects',
        takeAwayBanner: 'Follow a numbered naming taxonomy (`CA01-Global-...`) with explicit exclusions so rules never accidentally lock out admins.',
        sections: [
          {
            heading: 'Standardized Policy Naming Convention (`CA00–CA20`)',
            body: 'Disorganized Conditional Access policies cause mysterious AADSTS53003 blocks during audits. Organize every tenant using clean numeric prefixes separated by persona: Global Foundations, Admins, Employees, Guests, and Workload Identities.',
            bulletPoints: [
              'CA01-Global-Block-LegacyAuth: Blocks Exchange ActiveSync & legacy protocols for All Users.',
              'CA02-Admins-Require-PhishingResistantMFA: Requires FIDO2/Passkey/WHfB for all directory roles + 1h sign-in frequency.',
              'CA03-Employees-Require-MFA-And-CompliantDevice: Grants M365 access only on Intune-compliant endpoints (with App Protection fallback for BYOD mobile).',
              'CA04-Guests-Require-MFA-7DayFrequency: Enforces MFA on external B2B guests regardless of their home tenant posture.',
              'CA05-Sec-Block-HighRisk-Users-And-SignIns: Automatically challenges compromised tokens via Entra ID Protection.',
            ],
          },
          {
            heading: 'Always Check "What If" & Sign-In Logs Before Enforcing',
            body: 'Use the built-in What If evaluator under Conditional Access -> Policies -> What If to simulate user + IP + device compliance before switching from Report-only to On.',
            code: 'Get-MgAuditLogSignIn -Filter "conditionalAccessStatus eq \'failure\'" -Top 10 | Select-Object CreatedDateTime, UserPrincipalName, AppDisplayName, Status',
          },
        ],
      },
      {
        id: 'entra-art-oauth',
        title: 'Hunting & Preventing Illicit OAuth App Consent Attacks in Entra ID',
        readTimeMin: 6,
        audience: 'SOC Analysts & Identity Admins',
        takeAwayBanner: 'Attackers no longer need your password if a user clicks "Accept" on a rogue Enterprise App granting `Mail.ReadWrite`.',
        sections: [
          {
            heading: 'Audit Existing Enterprise Applications Today',
            body: 'Inspect Enterprise Applications -> Permissions & Sign-in logs for apps created outside your IT CI/CD pipeline holding `Mail.Read`, `offline_access`, or `Files.Read.All`.',
            bulletPoints: [
              'Disable "Users can register applications" in User Settings so staff cannot spawn rogue App Registrations.',
              'Switch Consent Settings to Admin Approval required and review pending queues daily.',
              'Check App Governance inside Defender for Cloud Apps for abnormal Graph API download spikes.',
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'intune',
    name: 'Microsoft Intune Admin Center',
    shortName: 'Microsoft Intune',
    portalUrl: 'https://intune.microsoft.com',
    productKey: 'intune',
    image: '/images/admin-intune.jpg',
    imageCaption: 'Modern MDM/MAM command hub orchestrating Windows Autopilot OOBE provisioning, BitLocker encryption, LAPS, and Conditional Access compliance.',
    leastPrivilegeRole: 'Intune Administrator (with RBAC Scope Tags by region)',
    estimatedMinutes: 30,
    difficulty: 'Zero Trust Deep Dive',
    summary:
      'Replace legacy on-prem SCCM imaging forever. Configure Automatic MDM Enrollment, Windows Autopilot Deployment Profiles, Compliance Policies tied to Conditional Access, BitLocker + Windows LAPS, and Win32 App Deployment.',
    portalBlades: [
      {
        bladeName: 'Devices -> Enrollment',
        path: 'Devices -> Onboarding / Enrollment -> Windows Autopilot',
        whatToCheck: 'Verify Automatic Enrollment MDM scope, Autopilot Deployment Profile, and Enrollment Status Page (ESP).',
        hotkeyTip: 'Keep ESP blocking apps strictly Win32 OR strictly MSI LOB — NEVER mix both in the same Autopilot phase!',
      },
      {
        bladeName: 'Devices -> Compliance',
        path: 'Devices -> Compliance -> Policies & Scripts',
        whatToCheck: 'Enforce BitLocker encryption, TPM 2.0, Defender AV active, and OS minimum patch versions.',
        hotkeyTip: 'Link Compliance state to Conditional Access CA03 so non-compliant laptops cannot access email/SharePoint.',
      },
      {
        bladeName: 'Endpoint Security',
        path: 'Endpoint security -> Disk encryption, Firewall & Account protection',
        whatToCheck: 'Silently escrow BitLocker XTS-AES-256 keys and Windows LAPS local admin passwords into Entra ID.',
        hotkeyTip: 'Configure Account Protection -> Windows LAPS so no two laptops share a hardcoded local admin password.',
      },
      {
        bladeName: 'Apps -> All apps',
        path: 'Apps -> Windows / macOS -> Add Microsoft 365 Apps & Win32',
        whatToCheck: 'Deploy Microsoft 365 Apps (Monthly Enterprise Channel), Company Portal, and packaged `.intunewin` tools.',
        hotkeyTip: 'Make Company Portal an Autopilot required store app so users gain self-service software catalogs immediately.',
      },
    ],
    steps: [
      {
        id: 'intune-s1',
        stepNumber: 1,
        title: 'Configure MDM Auto-Enrollment Scope & Hardware Hash Sync',
        durationMin: 5,
        portalPath: 'Entra ID -> Mobility (MDM and WIP) -> Microsoft Intune -> Enrollment CNAME',
        objective: 'Automatically register every Entra-joined Windows/macOS laptop into Intune management.',
        configValues: [
          'MDM User Scope: All (or Licensed MDM Group)',
          'DNS CNAMEs verified: `enterpriseenrollment.<domain>` -> `enterpriseenrollment.manage.microsoft.com`',
          'OEM Autopilot registration requested from hardware distributor at purchase',
        ],
        cliCommand: 'Get-MgDeviceManagementManagedDevice -Top 10 | Select-Object DeviceName, OperatingSystem, ComplianceState, ManagementAgent',
        pitfallWarning: 'Ensure users actually hold an Intune Plan 1 / Business Premium / E3 license before OOBE login!',
      },
      {
        id: 'intune-s2',
        stepNumber: 2,
        title: 'Build Cloud-Native Windows Autopilot Profile & Optimized ESP',
        durationMin: 7,
        portalPath: 'Devices -> Enrollment -> Windows -> Deployment Profiles + Enrollment Status Page',
        objective: 'Take factory-sealed laptops from cardboard box to corporate desktop in ~15 minutes over home Wi-Fi.',
        configValues: [
          'Join to Microsoft Entra ID as: Microsoft Entra joined (Cloud-native — prefer over Hybrid Join!)',
          'User account type: Standard User (NEVER Local Admin!)',
          'Hide License Terms, Privacy, and Change Account options during OOBE',
          'ESP blocking timeout: 45 minutes; allow user to collect logs & continue/reset',
        ],
        cliCommand: 'Get-MgDeviceManagementWindowsAutopilotDeviceIdentity | Select-Object SerialNumber, Model, GroupTag, DeploymentProfileAssignmentStatus',
        pitfallWarning: 'Blocking 15 heavy apps in ESP causes remote timeouts — block ONLY Company Portal + Security Agent and let remaining apps install silently after login.',
      },
      {
        id: 'intune-s3',
        stepNumber: 3,
        title: 'Deploy Zero Trust Device Compliance Policy + Grace Period',
        durationMin: 5,
        portalPath: 'Devices -> Compliance -> Create policy (Windows 10/11, iOS, Android, macOS)',
        objective: 'Verify hardware health before Entra Conditional Access issues a corporate resource token.',
        configValues: [
          'Require BitLocker + Secure Boot + Code Integrity + TPM 2.0',
          'Microsoft Defender Antivirus + Real-time protection + Firewall required',
          'Non-compliance action: Mark non-compliant after 3-day Grace Period + email IT notice',
        ],
        cliCommand: 'Get-MgDeviceManagementDeviceCompliancePolicy | Select-Object DisplayName, CreatedDateTime',
        pitfallWarning: 'Always set a 2–3 day grace period on brand-new compliance rollouts so existing fleet isn’t blocked at 9 AM Monday.',
      },
      {
        id: 'intune-s4',
        stepNumber: 4,
        title: 'Enforce Silent BitLocker (XTS-AES-256) & Windows LAPS Escrow',
        durationMin: 5,
        portalPath: 'Endpoint security -> Disk encryption + Account protection -> Windows LAPS',
        objective: 'Encrypt drives with zero user prompts and rotate unique local Administrator passwords per machine every 30 days.',
        configValues: [
          'BitLocker: Silent encryption enabled (Warning prompt suppressed for Standard users)',
          'Encryption method: XTS-AES 256-bit; Backup recovery key cleanly to Entra ID',
          'Windows LAPS: Managed local account Backup Directory = Microsoft Entra ID only; 14+ char complexity',
        ],
        cliCommand: 'Get-MgInformationProtectionBitlockerRecoveryKey -Top 10 | Select-Object Id, DeviceId, VolumeType, CreatedDateTime',
        pitfallWarning: 'Reading BitLocker or LAPS secrets creates an immutable audit record under Entra Audit Logs.',
      },
      {
        id: 'intune-s5',
        stepNumber: 5,
        title: 'Configure OneDrive Known Folder Move & Windows Autopatch Rings',
        durationMin: 4,
        portalPath: 'Devices -> Configuration -> Settings catalog (OneDrive) + Windows -> Windows Autopatch',
        objective: 'Silently redirect Desktop, Documents, and Pictures to OneDrive for Business while automating Patch Tuesday rings.',
        configValues: [
          'OneDrive KFM: Silently move Windows known folders with your Tenant ID',
          'Enable OneDrive Files On-Demand + Block syncing consumer OneDrive accounts',
          'Windows Update Rings: Pilot (Day 0), Fast (Day 3), Broad (Day 7); Auto-reboot outside work hours',
        ],
        cliCommand: 'Get-MgDeviceManagementDeviceConfiguration | Select-Object DisplayName, LastModifiedDateTime',
        pitfallWarning: 'Do not push conflicting WU GPOs from on-prem AD simultaneously with Intune Update Rings (MDM Wins vs Policy conflicts).',
      },
      {
        id: 'intune-s6',
        stepNumber: 6,
        title: 'Enable MAM App Protection Policies (WIP Replacement) for Personal Phones',
        durationMin: 4,
        portalPath: 'Apps -> App protection policies (iOS & Android)',
        objective: 'Protect Outlook & Teams data inside encrypted corporate containers on personal BYOD phones without enrolling users’ private devices.',
        configValues: [
          'Backup org data to iCloud / Google Drive: Block',
          'Cut/Copy/Paste between corporate & personal apps: Blocked (or Policy-managed apps only)',
          'Require PIN / Biometric on work app launch + Offline wipe after 90 days',
        ],
        cliCommand: 'Get-MgDeviceAppManagementManagedAppPolicy | Select-Object DisplayName, LastModifiedDateTime',
        pitfallWarning: 'Pair MAM App Protection with a Conditional Access policy ("Require Approved Client App + App Protection Policy").',
      },
    ],
    deepArticles: [
      {
        id: 'intune-art-autopilot',
        title: 'Cloud-Native Windows Autopilot vs Hybrid Entra Join: Architecture Decision Guide',
        readTimeMin: 7,
        audience: 'Endpoint Engineers (MD-102)',
        takeAwayBanner: 'Default to Cloud-Native Microsoft Entra Join (`Entra Joined`) for 99% of new laptops — eliminate VPN/Domain Controller line-of-sight OOBE failures forever.',
        sections: [
          {
            heading: 'Why Microsoft Recommends Cloud-Native Entra Join',
            body: 'Hybrid Entra Join during Autopilot requires an Active Directory Domain Controller reachable via VPN tunnel during unboxing, causing fragile timeouts whenever VPN clients stall. With Cloud-Native Entra Join + Cloud Kerberos Trust, users still open on-prem SMB file shares and printers seamlessly!',
            bulletPoints: [
              'Zero Domain Controller line-of-sight required at OOBE unboxing.',
              'Native Windows Hello for Business (FIDO2/TPM) + Web Sign-In supported out of the box.',
              'Replace legacy Group Policy Objects (GPOs) using Intune Settings Catalog + Group Policy Analytics migration tool.',
            ],
          },
          {
            heading: 'Collect Autopilot Logs Fast When Stuck on ESP',
            body: 'Press Shift + F10 during Windows OOBE setup and export diagnostic cabs without wiping the machine.',
            code: 'mdmdiagnosticstool.exe -area Autopilot;TPM -cab C:\\AutopilotDiag.cab\ndsregcmd /status',
          },
        ],
      },
      {
        id: 'intune-art-win32',
        title: 'Mastering Win32 App Packaging (`.intunewin`), Detection Rules & Exit Codes',
        readTimeMin: 6,
        audience: 'App Packagers & Intune Admins',
        takeAwayBanner: 'Always deploy `.intunewin` packages with deterministic Registry/MSI/File Version detection rules and non-blocking silent switches.',
        sections: [
          {
            heading: 'Standard Packaging Checklist',
            body: 'Use Microsoft Win32 Content Prep Tool (`IntuneWinAppUtil.exe`) to wrap installers, specify exact silent install/uninstall parameters (`/quiet /norestart`), and test in System context (`psexec -s -i cmd.exe`) before fleet push.',
            bulletPoints: [
              'Never mix MSI LOB apps and Win32 apps in the same Autopilot ESP blocking phase.',
              'Set Return Code `3010` as Soft Reboot so Intune waits politely for scheduled restart.',
              'Leverage Supersedence rules to upgrade older app versions automatically across groups.',
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'exchange',
    name: 'Exchange Admin Center (EAC)',
    shortName: 'Exchange Online',
    portalUrl: 'https://admin.exchange.microsoft.com',
    productKey: 'exchange',
    image: '/images/admin-exchange.jpg',
    imageCaption: 'Cloud mail flow engine managing MX/SPF/DKIM/DMARC authentication, Message Trace, Connectors, Shared Mailboxes, and Anti-Exfiltration rules.',
    leastPrivilegeRole: 'Exchange Administrator',
    estimatedMinutes: 25,
    difficulty: 'Core Essentials',
    summary:
      'Guarantee email deliverability and lock down tenant mail flow. Enable 2048-bit DKIM across all domains, enforce DMARC alignment, disable SMTP AUTH & Auto-Forwarding, run live Message Traces, and configure Shared Mailboxes cleanly.',
    portalBlades: [
      {
        bladeName: 'Mail Flow -> Message trace',
        path: 'Mail flow -> Message trace -> Start a trace',
        whatToCheck: 'Debug inbound/outbound delivery delays, SPF/DKIM failures, and Transport Rule quarantines in real time.',
        hotkeyTip: 'Always check extended Message Trace (> 10 days) via downloadable CSV for forensic mail audits.',
      },
      {
        bladeName: 'Mail Flow -> Rules & Connectors',
        path: 'Mail flow -> Rules + Connectors + Accepted domains',
        whatToCheck: 'Review external email warning banners, external partner TLS connectors, and verify no attacker Inbox Forward rules exist.',
        hotkeyTip: 'Turn on Native External Sender Tagging (`Set-ExternalInOutlook -Enabled $true`) instead of messy HTML disclaimer transport rules!',
      },
      {
        bladeName: 'Recipients -> Mailboxes',
        path: 'Recipients -> Mailboxes & Shared mailboxes',
        whatToCheck: 'Convert former employee mailboxes to Shared Mailboxes (<50GB free!), enable Auto-Expanding Archive, and check LitHold.',
        hotkeyTip: 'Always block sign-in on Entra accounts converted to Shared Mailboxes so attackers cannot use stale credentials!',
      },
      {
        bladeName: 'Reports & Organization',
        path: 'Organization -> Sharing + Reports -> Mail flow insights',
        whatToCheck: 'Spot legacy SMTP AUTH clients before disabling tenant-wide basic SMTP.',
        hotkeyTip: 'Use "SMTP AUTH clients report" inside EAC to find legacy printers needing Graph Mail or HVE.',
      },
    ],
    steps: [
      {
        id: 'exo-s1',
        stepNumber: 1,
        title: 'Publish MX, SPF (`-all`), 2048-bit DKIM & DMARC Enforcement',
        durationMin: 6,
        portalPath: 'Microsoft Defender / EAC + DNS Provider -> DKIM Signing Settings',
        objective: 'Pass Gmail, Yahoo, and enterprise bulk-sender authentication requirements with zero spoofing gaps.',
        configValues: [
          'SPF TXT: `v=spf1 include:spf.protection.outlook.com -all` (never exceeding 10 DNS lookups)',
          'DKIM CNAMEs: `selector1._domainkey` & `selector2._domainkey` rotated to 2048-bit keys',
          'DMARC TXT `_dmarc`: start `p=quarantine`, move to `p=reject` after verifying aggregate XML reports',
        ],
        cliCommand: 'Connect-ExchangeOnline; Get-DkimSigningConfig | Select-Object Domain, Enabled, Status',
        pitfallWarning: 'Even parked domains that send zero email MUST publish `v=spf1 -all` and `v=DMARC1; p=reject;` so scammers cannot spoof them!',
      },
      {
        id: 'exo-s2',
        stepNumber: 2,
        title: 'Disable External Auto-Forwarding & Legacy SMTP AUTH',
        durationMin: 5,
        portalPath: 'Mail flow -> Remote domains (Default) + Settings -> Mail flow -> Turn off SMTP AUTH',
        objective: 'Block number-one BEC attack vector (silent auto-forward rules forwarding corporate email to attackers).',
        configValues: [
          'Remote Domains Default -> Automatic forwarding: OFF (and in Defender Outbound Spam Policy: Automatic = Off)',
          'TransportConfig: `SmtpClientAuthenticationDisabled = $true` globally',
          'Per-mailbox SMTP exception ONLY if unavoidable for legacy scanner IP connectors',
        ],
        cliCommand: 'Get-TransportConfig | Select-Object SmtpClientAuthenticationDisabled; Get-RemoteDomain Default | Select-Object AutoForwardEnabled',
        pitfallWarning: 'Blocking auto-forward in Defender Anti-Spam Outbound Policy overrides both Remote Domain and Inbox rule forwarding safely.',
      },
      {
        id: 'exo-s3',
        stepNumber: 3,
        title: 'Enable Native External Sender Tagging & Plus Addressing',
        durationMin: 3,
        portalPath: 'Exchange Online PowerShell -> External In Outlook Tagging',
        objective: 'Display crisp native Outlook "External" pills on external emails without breaking cryptographic DKIM signatures inside transport HTML rewrites.',
        configValues: [
          'Native External Tagging: `Set-ExternalInOutlook -Enabled $true`',
          'Plus Addressing (`alice+vendor@domain.com`): Enabled tenant-wide',
        ],
        cliCommand: 'Set-ExternalInOutlook -Enabled $true; Get-ExternalInOutlook',
        pitfallWarning: 'Transport rules injecting top HTML banners often corrupt S/MIME or digital signatures — prefer `Set-ExternalInOutlook`.',
      },
      {
        id: 'exo-s4',
        stepNumber: 4,
        title: 'Audit Mailbox Audit Logging & Shared Mailbox Hardening',
        durationMin: 5,
        portalPath: 'Recipients -> Mailboxes -> Shared -> Block Sign-in',
        objective: 'Track every `MailItemsAccessed` / `Send` / `UpdateInboxRules` forensic event and lock dormant shared accounts.',
        configValues: [
          'Set AuditEnabled = $true tenant-wide (`DefaultAuditSet`)',
          'Convert leaver mailboxes < 50GB to Shared, remove M365 license, and Set Block Sign-in = Yes',
          'Enable `MessageCopyForSentAsEnabled` & `MessageCopyForSendOnBehalfEnabled` on Shared Mailboxes',
        ],
        cliCommand: 'Get-OrganizationConfig | Select-Object AuditDisabled; Get-EXOMailbox -RecipientTypeDetails SharedMailbox -ResultSize Unlimited',
        pitfallWarning: 'Default Send-As from Shared Mailbox drops copies in the delegate’s Sent Items unless `MessageCopyForSentAsEnabled` is toggled ON!',
      },
      {
        id: 'exo-s5',
        stepNumber: 5,
        title: 'Enable Auto-Expanding Archive for Large E3/E5 Mailboxes',
        durationMin: 3,
        portalPath: 'Recipients -> Mailboxes -> Others -> Manage mailbox archive',
        objective: 'Eliminate 100 GB mailbox quota freezes for executives and legal custodians.',
        configValues: [
          'Enable Online Archive + `Enable-AutoExpandingArchive` tenant-wide',
          'Assign Retention Tag moving items > 2 years automatically to Online Archive',
        ],
        cliCommand: 'Get-OrganizationConfig | Select-Object AutoExpandingArchiveEnabled; Get-EXOMailboxStatistics user@domain.com | Select TotalItemSize',
        pitfallWarning: 'Auto-Expanding Archive cannot be turned off once enabled and adds incremental storage up to 1.5 TB.',
      },
      {
        id: 'exo-s6',
        stepNumber: 6,
        title: 'Configure High Volume Email (HVE) / OAuth Graph Mail for Scanners & Apps',
        durationMin: 3,
        portalPath: 'Mail flow -> High volume email (preview) + Entra App Graph `Mail.Send`',
        objective: 'Migrate legacy apps & MFPs off SMTP Basic Auth before permanent Exchange SMTP deprecation.',
        configValues: [
          'Internal printers/alerts: Configure Exchange Online HVE account or Direct Send MX relay by static IP',
          'Modern custom apps: Migrate from SMTP to Microsoft Graph `POST /users/{id}/sendMail` scoped with RBAC for Applications',
        ],
        cliCommand: 'Get-InboundConnector | Select-Object Name, ConnectorType, SenderIPAddresses, Enabled',
        pitfallWarning: 'Limit Entra App `Mail.Send` using Exchange RBAC for Applications in Exchange Online so an app can only send as `noreply@`, NOT CEO mailboxes!',
      },
    ],
    deepArticles: [
      {
        id: 'exo-art-bec-defense',
        title: 'Exchange Online BEC Defense: Hunting Hidden Inbox Rules & Compromised Mailboxes in 5 Minutes',
        readTimeMin: 7,
        audience: 'Exchange Admins & Incident Responders',
        takeAwayBanner: 'Business Email Compromise attackers hide inside Inbox Rules that mark invoices read and forward to RSS/Conversation History folders.',
        sections: [
          {
            heading: 'Immediate Forensic Sweep Across Tenant Mailboxes',
            body: 'Whenever a user reports suspicious sent emails or falls for an AiTM MFA phishing page, revoke Entra sessions first, then inspect `Get-InboxRule`, `ForwardingSmtpAddress`, and recent `AuditLog` entries.',
            code: 'Connect-ExchangeOnline -ShowBanner:$false\nGet-EXOMailbox -ResultSize Unlimited | ForEach-Object {\n  Get-InboxRule -Mailbox $_.UserPrincipalName | Where-Object { $_.ForwardTo -or $_.RedirectTo -or $_.DeleteMessage }\n}',
          },
          {
            heading: 'Prevent Re-Infection Permanently',
            body: 'Block external auto-forwarding at the Outbound Spam policy level, enforce Phishing-Resistant MFA / Conditional Access on Exchange Online, and turn on Defender Safe Links.',
          },
        ],
      },
      {
        id: 'exo-art-dkim',
        title: 'DNS Auth Deep Dive: Surviving Gmail & Yahoo Bulk Mail Enforcement (550 5.7.26 Fixes)',
        readTimeMin: 5,
        audience: 'Mail Flow & DNS Administrators',
        takeAwayBanner: 'SPF + 2048-bit DKIM + DMARC Alignment (`p=quarantine`/`reject`) guarantees high inbox placement for transactional & corporate mail.',
        sections: [
          {
            heading: 'Common Reasons Messages Bounce With 550 5.7.1 / 550 5.7.26',
            body: 'If your SPF TXT includes more than 10 nested DNS `include:` mechanisms, recipients throw `PermError` and reject messages. Flatten third-party marketing tools onto dedicated subdomains (e.g., `mail.news.domain.com`) with separate SPF/DKIM.',
            bulletPoints: [
              'Always verify Selector1 and Selector2 CNAMEs resolve in public DNS BEFORE flipping `Enabled = $true` in Exchange.',
              'Rotate DKIM keys from 1024-bit to 2048-bit via `Rotate-DkimSigningConfig -KeySize 2048 -Identity domain.com`.',
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sharepoint',
    name: 'SharePoint Admin Center',
    shortName: 'SharePoint',
    portalUrl: 'https://admin.microsoft.com -> Admin centers -> SharePoint',
    productKey: 'sharepoint',
    image: '/images/admin-sharepoint.jpg',
    imageCaption: 'Governance engine for SharePoint sites, OneDrive retention, external sharing links, and Copilot oversharing prevention.',
    leastPrivilegeRole: 'SharePoint Administrator',
    estimatedMinutes: 25,
    difficulty: 'Zero Trust Deep Dive',
    summary:
      'Prevent accidental data leaks before deploying M365 Copilot. Tighten Anyone anonymous links to Specific People, apply Sensitivity Labels to sensitive sites, audit broad Everyone groups, and automate orphaned site lifecycle.',
    portalBlades: [
      {
        bladeName: 'Policies -> Sharing',
        path: 'Policies -> Sharing -> External sharing & File/folder links',
        whatToCheck: 'Set Default sharing link type = "Only people with existing access" or "Specific people", never "Anyone"!',
        hotkeyTip: 'Restrict OneDrive external sharing strictly tighter than SharePoint (e.g., "Existing guests only").',
      },
      {
        bladeName: 'Sites -> Active sites',
        path: 'Sites -> Active sites -> Sensitivity, Sharing & Storage columns',
        whatToCheck: 'Filter Confidential HR/Finance sites, apply container Sensitivity Labels, and verify owners >= 2.',
        hotkeyTip: 'Use Advanced Management (SAM) or Data Access Governance (DAG) reports to spot top overshared sites before Copilot!',
      },
      {
        bladeName: 'Policies -> Access control',
        path: 'Policies -> Access control -> Unmanaged devices, Idle session sign-out & Apps',
        whatToCheck: 'Block downloads on unmanaged browser devices (browser-only view) and turn off legacy SharePoint workflows.',
        hotkeyTip: 'Conditional Access App Enforced Restrictions require matching CAE/Session rules in Entra ID.',
      },
      {
        bladeName: 'OneDrive Settings',
        path: 'Settings -> OneDrive -> Retention & Storage & Sync',
        whatToCheck: 'Extend departed user OneDrive retention from 30 days to 365+ days so manager handoffs never lose files.',
        hotkeyTip: 'Restrict OneDrive Sync Client solely to Entra-Joined corporate domains under Sync settings.',
      },
    ],
    steps: [
      {
        id: 'spo-s1',
        stepNumber: 1,
        title: 'Switch Default Sharing Links Away from "Anyone" & Organization-Wide',
        durationMin: 5,
        portalPath: 'Policies -> Sharing -> Default link type & Default permission',
        objective: 'Stop accidental `Everyone except external users` oversharing (critical pre-Copilot guardrail!).',
        configValues: [
          'Default link type: "Only people with existing access" OR "Specific people"',
          'Default link permission: "View" (requires deliberate switch to Edit)',
          'Anyone link expiration (where allowed on Marketing site): Max 14–30 days',
        ],
        cliCommand: 'Connect-SPOService -Url "https://tenant-admin.sharepoint.com"; Get-SPOTenant | Select-Object SharingCapability, DefaultSharingLinkType, DefaultLinkPermission',
        pitfallWarning: 'Microsoft 365 Copilot respects SharePoint permissions—meaning any file shared with "Everyone except external users" becomes discoverable by Copilot!',
      },
      {
        id: 'spo-s2',
        stepNumber: 2,
        title: 'Restrict Unmanaged Devices to Web-Only Limited Access',
        durationMin: 5,
        portalPath: 'Policies -> Access control -> Unmanaged devices',
        objective: 'Allow contractors/BYOD web viewing while blocking local file download, print, and OneDrive desktop sync.',
        configValues: [
          'Unmanaged devices: "Allow limited, web-only access" (creates matching Entra CA policy)',
          'Legacy Auth (Office 2010 / non-modern protocols): Block completely',
        ],
        cliCommand: 'Get-SPOTenant | Select-Object ConditionalAccessPolicy, AllowDownloadingNonWebViewableFiles',
        pitfallWarning: 'Requires configuring unmanaged device session control in Entra Conditional Access simultaneously.',
      },
      {
        id: 'spo-s3',
        stepNumber: 3,
        title: 'Audit & Clean Up "Everyone Except External Users" (EEEU) Pre-Copilot',
        durationMin: 6,
        portalPath: 'Reports -> Data access governance -> Sharing links & EEEU report',
        objective: 'Identify Finance, HR, and Legal libraries inadvertently readable by the whole company.',
        configValues: [
          'Toggle `ShowPeoplePickerSuggestionsForGuestUsers` carefully',
          'Consider Restricted SharePoint Search (RSS) while cleaning sensitive site ACLs',
          'Replace broad EEEU permissions on HR/Finance with scoped M365/Security groups',
        ],
        cliCommand: 'Get-SPOSite -Limit All | Where-Object { $_.SharingCapability -eq "ExternalUserAndGuestSharing" } | Select-Object Url, Title, SensitivityLabel',
        pitfallWarning: 'Restricted SharePoint Search (RSS) is a temporary bridge—clean actual overshared permissions permanently!',
      },
      {
        id: 'spo-s4',
        stepNumber: 4,
        title: 'Increase Departed User OneDrive Retention & Restrict Sync Domain',
        durationMin: 4,
        portalPath: 'Settings -> OneDrive Retention + Sync',
        objective: 'Prevent data loss after employee offboarding and block corporate files syncing onto personal PCs.',
        configValues: [
          'Retention for deleted users: Increase default 30 days -> 180 or 365 days',
          'Allow syncing only on computers joined to specific domains (Entra Tenant/Domain GUID)',
          'Block syncing of dangerous extensions (`.exe`, `.ps1`, `.pst`, `.ost`) via OneDrive Admin',
        ],
        cliCommand: 'Get-SPOTenant | Select-Object OrphanedPersonalSitesRetentionPeriod, IsUnmanagedSyncClientForTenantRestricted',
        pitfallWarning: 'Assigning Manager delegation automatically upon deletion ensures direct managers receive email links to recover offboarded files.',
      },
      {
        id: 'spo-s5',
        stepNumber: 5,
        title: 'Attach Container Sensitivity Labels to Confidential Sites',
        durationMin: 3,
        portalPath: 'Sites -> Active sites -> Select Site -> Settings -> Sensitivity',
        objective: 'Enforce automatic privacy ("Private team only"), disabled guest sharing, and block unmanaged devices per site classification.',
        configValues: [
          'Enable Purview Sensitivity Labels for Containers (`EnableAIPIntegration`)',
          'Map "Highly Confidential" label -> Private only + No External Guests + Web-only unmanaged',
        ],
        cliCommand: 'Set-SPOTenant -EnableAIPIntegration $true',
        pitfallWarning: 'Container labels control access/privacy at the site level; document-level encryption labels protect downloaded files independently.',
      },
      {
        id: 'spo-s6',
        stepNumber: 6,
        title: 'Automate Site Lifecycle & Storage Pool Management',
        durationMin: 2,
        portalPath: 'Settings -> Site storage limits + Policies -> Site lifecycle',
        objective: 'Prevent runaway abandoned sites exhausting pooled tenant SharePoint TB quotas ($0.20/GB/mo overages).',
        configValues: [
          'Storage management: Automatic (or Set per-site caps 25–100 GB + alert threshold at 80%)',
          'Version History limits: Intelligent automatic versioning or cap major/minor versions (e.g., 100 versions) to reclaim TB!',
        ],
        cliCommand: 'Get-SPOSite -Limit All | Sort-Object StorageUsageCurrent -Descending | Select-Object -First 15 Title, Url, StorageUsageCurrent',
        pitfallWarning: 'Enabling automatic Version History expiration trims massive storage bloat without deleting active documents!',
      },
    ],
    deepArticles: [
      {
        id: 'spo-art-copilot-oversharing',
        title: 'SharePoint Copilot Readiness: Finding & Fixing Overshared Sites in 3 Steps',
        readTimeMin: 7,
        audience: 'SharePoint & Copilot Architects',
        takeAwayBanner: 'Copilot does not invent new access—it accelerates discovery of existing overly permissive links.',
        sections: [
          {
            heading: 'Why Default Links Must Change Before Assigning Copilot Licenses',
            body: 'Many tenants spent years leaving SharePoint Default Sharing Links set to "Everyone in your org". When Copilot rolls out, a prompt asking "What are the Q4 bonus plans?" surfaces forgotten links that staff technically already had permission to read.',
            bulletPoints: [
              'Step 1: Switch Tenant & Site Default Link Type to "Only people with existing access" or "Specific people".',
              'Step 2: Run SharePoint Data Access Governance (DAG) "Sharing Links" report on sites holding HR, Executive, Legal, and M&A folders.',
              'Step 3: Apply Purview Sensitivity Labels (`Confidential - Internal`) and enforce Site Access Reviews.',
            ],
          },
        ],
      },
      {
        id: 'spo-art-version-storage',
        title: 'Cut SharePoint Storage Costs 40% with Version History Limits & Microsoft 365 Archive',
        readTimeMin: 5,
        audience: 'SharePoint Storage & FinOps Admins',
        takeAwayBanner: '500 unpruned file versions on large PowerPoint decks silently consume most of your pooled tenant TB.',
        sections: [
          {
            heading: 'Intelligent Version History Expiration',
            body: 'Enable automatic version expiration limits across SharePoint Libraries so older snapshots age out intelligently while active versions stay protected.',
            code: 'Set-SPOTenant -EnableAutoExpirationVersionTrim $true',
          },
        ],
      },
    ],
  },

  {
    id: 'teams',
    name: 'Microsoft Teams Admin Center',
    shortName: 'Microsoft Teams',
    portalUrl: 'https://admin.teams.microsoft.com',
    productKey: 'teams',
    image: '/images/ms-universe-3d.jpg',
    imageCaption: 'Real-time voice, HD video, Teams Phone SBC routing, meeting lobby safety, external federation, and CQD network optimization.',
    leastPrivilegeRole: 'Teams Administrator',
    estimatedMinutes: 25,
    difficulty: 'Core Essentials',
    summary:
      'Keep calls crisp and secure against external phishing/bombed lobbies. Lock external chat domains, require Lobby bypass only for Org members, curate approved Teams Apps, monitor Call Quality Dashboard, and tune UDP 3478-3481 QoS.',
    portalBlades: [
      {
        bladeName: 'Users -> External access',
        path: 'Users -> External access & Guest access',
        whatToCheck: 'Block unmanaged Consumer Teams accounts (`AllowTeamsConsumer = $false`) and enforce domain Allow/Block lists.',
        hotkeyTip: 'Never allow unverified external federated tenants to message executives unchallenged without an approved domain list!',
      },
      {
        bladeName: 'Meetings -> Meeting policies',
        path: 'Meetings -> Meeting policies (Global / Custom)',
        whatToCheck: 'Force anonymous external users into the Lobby, control Auto-Recording Expiration, and govern Copilot meeting transcripts.',
        hotkeyTip: 'Always turn OFF "Anonymous users can join & start a meeting" so external guests wait in Lobby.',
      },
      {
        bladeName: 'Teams Apps -> Permission policies',
        path: 'Teams apps -> Manage apps & Permission policies',
        whatToCheck: 'Block unauthorized third-party AI note-taker bots and rogue store apps; approve vetted IT apps safely.',
        hotkeyTip: 'Disable sideloading custom Teams apps in Global Setup Policy (allow only Dev Test sandbox groups).',
      },
      {
        bladeName: 'Analytics -> CQD & Voice',
        path: 'Analytics & reports -> Call Quality Dashboard + Voice -> Calling policies',
        whatToCheck: 'Track poor audio streams (>1% packet loss or VPN hairpinning) and configure Teams Phone / Emergency E911 addresses.',
        hotkeyTip: 'Split UDP 3478–3481 outside corporate VPN tunnels to fix 90% of choppy Teams calls overnight!',
      },
    ],
    steps: [
      {
        id: 'teams-s1',
        stepNumber: 1,
        title: 'Block Unmanaged Consumer Teams & Restrict External Domain Federation',
        durationMin: 5,
        portalPath: 'Users -> External access -> Teams accounts not managed by an organization',
        objective: 'Stop social engineering malware campaigns sent over open external Teams chats.',
        configValues: [
          'Chat with external Teams personal accounts: OFF (`AllowTeamsConsumer = $false`)',
          'External B2B organization chat: Switch to Allow Only Specific Domains (approved partners/customers)',
          'Block Trial / Unverified tenant chats cleanly',
        ],
        cliCommand: 'Connect-MicrosoftTeams; Get-CsTenantFederationConfiguration | Select-Object AllowFederatedUsers, AllowTeamsConsumer, AllowedDomains',
        pitfallWarning: 'Notify Sales/Recruiting before switching federation from Open to Allowed Domains List so key customer domains are pre-whitelisted!',
      },
      {
        id: 'teams-s2',
        stepNumber: 2,
        title: 'Harden Global Meeting Policies, Lobby Controls & Recording Expiry',
        durationMin: 5,
        portalPath: 'Meetings -> Meeting policies -> Global (Org-wide default)',
        objective: 'Prevent uninvited external participants joining calls early and stop old recordings bloating SharePoint.',
        configValues: [
          'Who can bypass the lobby: People in my org and guests (Exclude anonymous)',
          'Anonymous users can join & interact with apps: OFF / Restrict screen share',
          'Meetings automatically expire recordings after 90–120 days (unless marked Hold)',
          'Copilot in Teams Meetings: Set "Without saving transcript" for confidential boardrooms if needed',
        ],
        cliCommand: 'Get-CsTeamsMeetingPolicy -Identity Global | Select-Object AutoAdmittedUsers, AllowAnonymousUsersToStartMeeting, NewMeetingRecordingExpirationDays',
        pitfallWarning: 'Setting "Without transcript" Copilot preserves live Q&A during the meeting without leaving stored transcripts afterward.',
      },
      {
        id: 'teams-s3',
        stepNumber: 3,
        title: 'Audit Third-Party Apps, Block Unapproved Meeting Bots & Sideloading',
        durationMin: 4,
        portalPath: 'Teams apps -> Manage apps + App permission policies',
        objective: 'Prevent unauthorized third-party AI bots from recording confidential customer or executive calls.',
        configValues: [
          'Third-party apps: Allow specific apps and block all others (Whitelist only IT-reviewed bots)',
          'Upload custom apps (`sideloading`): OFF in Global App Setup policy',
        ],
        cliCommand: 'Get-CsTeamsAppPermissionPolicy -Identity Global | Select-Object GlobalCatalogAppsType, PrivateCatalogAppsType',
        pitfallWarning: 'Remind employees not to invite personal consumer AI note-taker bots into internal confidential Teams meetings.',
      },
      {
        id: 'teams-s4',
        stepNumber: 4,
        title: 'Deploy Network QoS DSCP Markings & VPN Split-Tunneling for UDP 3478–3481',
        durationMin: 5,
        portalPath: 'Meetings -> Meeting settings -> Network QoS + Intune Firewall Rules',
        objective: 'Guarantee crystal-clear HD video/audio across branch offices and remote VPN users.',
        configValues: [
          'Insert QoS DSCP markers: Audio = `46 (EF)`, Video = `34 (AF41)`, App Sharing = `18 (AF21)`',
          'Allow outbound UDP `3478–3481` directly to `13.107.64.0/18`, `52.112.0.0/14`, `52.122.0.0/15`',
          'Bypass SSL proxy inspection & VPN hairpins completely for Teams Optimize subnets',
        ],
        cliCommand: 'Get-CsTeamsMeetingConfiguration | Select-Object EnableQoS, ClientAudioPort, ClientVideoPort',
        pitfallWarning: 'Routing UDP 3478–3481 through a stateful VPN gateway causes choppy jitter & falls back to sluggish TCP 443!',
      },
      {
        id: 'teams-s5',
        stepNumber: 5,
        title: 'Configure Emergency Calling (E911) Locations & Teams Phone Policies',
        durationMin: 3,
        portalPath: 'Locations -> Emergency addresses + Voice -> Emergency policies',
        objective: 'Ensure compliance with Kari’s Law & RAY BAUM’S Act for branch office & remote emergency dialing.',
        configValues: [
          'Register validated civic street address per office location',
          'Map Trusted Subnets / Wi-Fi BSSIDs for dynamic inside-office location detection',
          'Enable Emergency notification security desk alerts when 911/999/112 is dialed',
        ],
        cliCommand: 'Get-CsOnlineLisLocation | Select-Object Description, CompanyName, City, CountryOrRegion',
        pitfallWarning: 'Always test emergency call notifications with your local safety desk after subnet/switch changes.',
      },
      {
        id: 'teams-s6',
        stepNumber: 6,
        title: 'Eliminate Ownerless Teams Using Access Reviews & Naming/Expiry Policies',
        durationMin: 3,
        portalPath: 'Teams -> Teams settings + Entra M365 Groups Expiration',
        objective: 'Keep Teams directory clean and ensure every active channel holds at least 2 owners.',
        configValues: [
          'Group Creation: Restrict M365 Group/Team creation to trained staff or Governance Request app',
          'M365 Group Expiration: 180 or 365 days (auto-renews automatically if chats/files stay active!)',
        ],
        cliCommand: 'Get-MgGroup -Filter "resourceProvisioningOptions/Any(x:x eq \'Team\')" -ConsistencyLevel eventual -CountVariable c | Select-Object -First 10 DisplayName',
        pitfallWarning: 'Microsoft 365 Auto-Renewal tracks active chat, SharePoint edits, and Outlook visits so active Teams NEVER expire unexpectedly.',
      },
    ],
    deepArticles: [
      {
        id: 'teams-art-call-quality',
        title: 'Fixing Choppy Microsoft Teams Calls: Inside CQD Telemetry & VPN Split-Tunneling',
        readTimeMin: 6,
        audience: 'Teams Voice & Network Engineers (MS-700)',
        takeAwayBanner: 'If audio uses TCP 443 instead of UDP 3478–3481, firewall proxies or VPNs are throttling your Teams calls.',
        sections: [
          {
            heading: 'Check These 3 Metrics Inside Call Quality Dashboard (CQD)',
            body: 'Open Teams Admin Center -> Call Quality Dashboard and inspect Monthly Poor Call Percentage filtered by Subnet and Wi-Fi vs Wired.',
            bulletPoints: [
              'Packet Loss > 1.0%: Upgrade branch egress or bypass congested SSL proxies.',
              'Round-Trip Time (RTT) > 100ms: Stop backhauling remote laptops through headquarters VPNs (`teams.microsoft.com` Split-Tunnel!).',
              'Transport Type = TCP: Verify firewall permits outbound UDP 3478–3481 without NAT timeout drops.',
            ],
          },
        ],
      },
      {
        id: 'teams-art-retire-webhooks',
        title: 'Migrating Off Retired Office 365 Connectors to Teams Workflows Before Permanent Cutoff',
        readTimeMin: 5,
        audience: 'DevOps & Teams Automation Owners',
        takeAwayBanner: 'Legacy `outlook.office.com/webhook` URLs fail permanently unless rebuilt inside Teams Workflows (`Post to a channel when a webhook request is received`).',
        sections: [
          {
            heading: '3-Step Webhook Replacement Workflow',
            body: 'Audit existing channel connectors across GitHub, Jira, Datadog, and Azure Monitor Alert Action Groups, then regenerate modern Power Automate / Teams Workflow HTTP triggers.',
          },
        ],
      },
    ],
  },

  {
    id: 'defender',
    name: 'Microsoft Defender XDR Portal',
    shortName: 'Defender XDR',
    portalUrl: 'https://security.microsoft.com',
    productKey: 'defender',
    image: '/images/defender-shield-e5.jpg',
    imageCaption: 'Unified SOC workspace uniting Defender for Office 365, Endpoint EDR, Identity sensors, Safe Links, Attack Disruption & KQL Hunting.',
    leastPrivilegeRole: 'Security Administrator / Security Operator',
    estimatedMinutes: 30,
    difficulty: 'Zero Trust Deep Dive',
    summary:
      'Stop phishing, ransomware, and compromised accounts in seconds. Activate Strict/Standard Preset Security Policies (Safe Links/Safe Attachments), enable Automatic Attack Disruption, enforce ASR rules, and hunt threats with KQL.',
    portalBlades: [
      {
        bladeName: 'Policies & Rules -> Threat Policies',
        path: 'Email & collaboration -> Policies & rules -> Preset security policies',
        whatToCheck: 'Apply Standard & Strict Preset Security Policies across Anti-Phishing, Safe Links, Safe Attachments, and ZAP.',
        hotkeyTip: 'Preset Security Policies auto-adopt Microsoft’s newest ML protections without manual drift!',
      },
      {
        bladeName: 'Incidents & Alerts Queue',
        path: 'Incidents & alerts -> Incidents (Automatic Attack Disruption)',
        whatToCheck: 'Triage unified multi-stage incidents linking Defender for Endpoint, Entra ID, and Office 365 mail.',
        hotkeyTip: 'Ensure Automatic Attack Disruption is enabled so Compromised Users & Devices auto-contain mid-attack!',
      },
      {
        bladeName: 'Email & Collab -> Review',
        path: 'Review -> Quarantine & Restricted Entities',
        whatToCheck: 'Safely inspect quarantined phishing/malware emails & unblock accidentally throttled bulk accounts.',
        hotkeyTip: 'Never allow end-users to self-release High-Confidence Phishing or Malware from Quarantine!',
      },
      {
        bladeName: 'Hunting -> Advanced Hunting',
        path: 'Hunting -> Advanced hunting (KQL Schema)',
        whatToCheck: 'Query `EmailEvents`, `DeviceProcessEvents`, `IdentityLogonEvents`, and `UrlClickEvents` in seconds.',
        hotkeyTip: 'Pin Custom Detection Rules on high-risk KQL queries to trigger automated SOAR alerts.',
      },
    ],
    steps: [
      {
        id: 'def-s1',
        stepNumber: 1,
        title: 'Apply Standard & Strict Preset Security Policies (Safe Links + Safe Attachments)',
        durationMin: 6,
        portalPath: 'Email & collaboration -> Policies & rules -> Threat policies -> Preset security policies',
        objective: 'Protect executives (Strict Protection) and employees (Standard Protection) with real-time URL click scanning and attachment sandboxing.',
        configValues: [
          'Executives, Finance & Admins -> Assigned to STRICT Protection Preset Policy',
          'All remaining employees -> Assigned to STANDARD Protection Preset Policy',
          'Turn ON Safe Links for Microsoft Teams & Office Desktop Apps + Zero-hour Auto Purge (ZAP)',
        ],
        cliCommand: 'Connect-ExchangeOnline; Get-SafeLinksPolicy | Select-Object Name, EnableSafeLinksForTeams, ScanUrls',
        pitfallWarning: 'Exempt security testing/honeypot accounts separately ONLY if required; leave Preset Policies untouched on production staff.',
      },
      {
        id: 'def-s2',
        stepNumber: 2,
        title: 'Configure User & Domain Impersonation Anti-Phishing Protection',
        durationMin: 4,
        portalPath: 'Threat policies -> Anti-phishing -> Protected users & domains',
        objective: 'Detect external lookalike emails pretending to be your CEO, CFO, or `micros0ft.com`.',
        configValues: [
          'Protect up to 350 Priority Users (C-Suite, Payroll, IT Helpdesk) by Display Name + Email',
          'Enable Mailbox Intelligence + Impersonation Safety Tips + Move Phish to Quarantine',
        ],
        cliCommand: 'Get-AntiPhishPolicy | Select-Object Name, EnableTargetedUserProtection, EnableMailboxIntelligenceProtection',
        pitfallWarning: 'Add Executives’ external personal Gmail/work partner addresses to Trusted Senders exceptions only where legitimately needed.',
      },
      {
        id: 'def-s3',
        stepNumber: 3,
        title: 'Verify Automatic Attack Disruption & Tamper Protection',
        durationMin: 5,
        portalPath: 'Settings -> Microsoft Defender XDR -> Automatic attack disruption + Endpoint Settings',
        objective: 'Contain live Business Email Compromise and Human-Operated Ransomware automatically in seconds.',
        configValues: [
          'Tamper Protection: ON across every Windows & macOS endpoint',
          'Defender for Endpoint EDR in Block Mode: ON (even if migration runs alongside legacy AV)',
          'Automatic Attack Disruption: Active (requires MDE + MDI / MDO XDR telemetry)',
        ],
        cliCommand: 'Write-Host "Verify via Security Center -> Settings -> Endpoints -> Advanced features -> Tamper Protection = On"',
        pitfallWarning: 'Tamper Protection prevents ransomware scripts from running `Set-MpPreference -DisableRealtimeMonitoring $true` even as local Admin!',
      },
      {
        id: 'def-s4',
        stepNumber: 4,
        title: 'Roll Out Attack Surface Reduction (ASR) Rules Gradually via Audit Mode',
        durationMin: 6,
        portalPath: 'Intune Endpoint security -> Attack surface reduction',
        objective: 'Stop malicious Word/Excel macro child processes, credential dumping (`LSASS`), and unsigned USB executables.',
        configValues: [
          'Deploy in AUDIT mode for 14 days first; review Intune/Defender ASR Telemetry',
          'Switch high-confidence rules to BLOCK: Block LSASS credential stealing, Block Adobe/Office child processes, Block obfuscated scripts',
        ],
        cliCommand: 'Get-MpPreference | Select-Object -ExpandProperty AttackSurfaceReductionRules_Ids',
        pitfallWarning: 'Never jump straight to Block Mode on ASR rule #1 without Audit telemetry — finance ERP Excel plugins sometimes spawn legacy processes!',
      },
      {
        id: 'def-s5',
        stepNumber: 5,
        title: 'Protect Domain Controllers With Defender for Identity (MDI Sensor)',
        durationMin: 5,
        portalPath: 'Settings -> Identities -> Sensors (Domain Controllers & ADFS)',
        objective: 'Catch DCSync, Pass-the-Hash, Golden Ticket, and Kerberoasting in hybrid AD before lateral spread hits Entra.',
        configValues: [
          'Install lightweight MDI sensor across ALL On-Prem Active Directory Domain Controllers',
          'Configure Dedicated Directory Service Read-Only gMSA account + Microsoft Entra ID Connect sensor',
        ],
        cliCommand: 'Get-Service AATPSensor | Select-Object Name, Status',
        pitfallWarning: 'Automatic Attack Disruption relies heavily on MDI signals to disable compromised hybrid accounts immediately.',
      },
      {
        id: 'def-s6',
        stepNumber: 6,
        title: 'Bookmark Weekly Microsoft Secure Score Improvement Actions',
        durationMin: 4,
        portalPath: 'Microsoft Secure Score -> Recommended actions',
        objective: 'Track measurable risk reduction (aim > 75% Score) and document planned third-party mitigations.',
        configValues: [
          'Review top 5 high-impact Identity & Endpoint actions weekly',
          'Mark third-party compensated controls accurately ("Covered by third party") so board metrics stay clean',
        ],
        cliCommand: 'Get-MgSecuritySecureScore -Top 3 | Select-Object CreatedDateTime, CurrentScore, MaxScore',
        pitfallWarning: 'Secure Score ignores excluded accounts unless documented properly — clean stale test accounts regularly.',
      },
    ],
    deepArticles: [
      {
        id: 'def-art-kql-pack',
        title: 'Top 5 Defender XDR KQL Hunting Queries Every SOC Admin Should Pin',
        readTimeMin: 6,
        audience: 'SOC Analysts & SC-200 Engineers',
        takeAwayBanner: 'Run cross-domain KQL joining Email click events directly with Windows process execution and Entra sign-ins.',
        sections: [
          {
            heading: 'Catch Clicked Malicious URLs & Subsequent PowerShell Spawns',
            body: 'Paste directly inside security.microsoft.com -> Hunting -> Advanced hunting.',
            code: 'UrlClickEvents\n| where Timestamp > ago(24h) and ActionType == "ClickAllowed"\n| project Timestamp, AccountUpn, Url, ThreatTypes\n| join kind=inner (DeviceProcessEvents | where Timestamp > ago(24h) and FileName has_any ("powershell.exe","cmd.exe","mshta.exe")) on $left.AccountUpn == $right.InitiatingProcessAccountUpn',
          },
        ],
      },
      {
        id: 'def-art-restricted',
        title: 'Handling Compromised Users in "Restricted Entities" Without Spreading Spam',
        readTimeMin: 5,
        audience: 'M365 Messaging & Security Support',
        takeAwayBanner: 'NEVER remove a user from Restricted Entities before resetting their password, revoking tokens, and deleting attacker Inbox rules!',
        sections: [
          {
            heading: 'Clean Recovery Order',
            body: 'When Microsoft Defender blocks an account for anomalous outbound spam bursts, follow strict order before clearing restriction:',
            bulletPoints: [
              '1. Revoke all refresh tokens in Entra ID (`Revoke-MgUserSignInSession`) + Reset password.',
              '2. Re-register MFA methods if an attacker added an unauthorized authenticator device.',
              '3. Clean all rogue Forwarding addresses / Inbox rules via Exchange PowerShell.',
              '4. THEN Remove from Defender -> Review -> Restricted Entities (waits ~1–2 hours to clear outbound SMTP queue).',
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'purview',
    name: 'Microsoft Purview Portal',
    shortName: 'Microsoft Purview',
    portalUrl: 'https://purview.microsoft.com',
    productKey: 'purview',
    image: '/images/admin-purview-fabric.jpg',
    imageCaption: 'Information protection suite for Sensitivity Labels, Data Loss Prevention (DLP), DSPM for AI Copilot Guardrails, Retention & eDiscovery.',
    leastPrivilegeRole: 'Compliance Administrator / Information Protection Admin',
    estimatedMinutes: 25,
    difficulty: 'Zero Trust Deep Dive',
    summary:
      'Protect sensitive PII, IP, and regulated financial data everywhere it travels—including AI prompts. Roll out Sensitivity Labels, M365 & Endpoint DLP policies, DSPM for AI analytics, Immutable Retention, and Unified Audit Logs.',
    portalBlades: [
      {
        bladeName: 'Information Protection -> Labels',
        path: 'Solutions -> Information protection -> Sensitivity labels & Policies',
        whatToCheck: 'Keep taxonomy simple (4–5 labels max: Public, General, Confidential, Highly Confidential) before deploying auto-labeling.',
        hotkeyTip: 'Always turn ON Sensitivity Labels in M365 Containers BEFORE enforcing Auto-labeling policies.',
      },
      {
        bladeName: 'Data Loss Prevention (DLP)',
        path: 'Solutions -> Data loss prevention -> Policies (M365 & Endpoint)',
        whatToCheck: 'Alert/block SSN, Credit Cards, Source Code, or Secret Keys sent outside via Email, Teams, USB, or Browser Upload.',
        hotkeyTip: 'Deploy DLP in "Run in simulation mode" first to eliminate false positives before enabling Block with Override!',
      },
      {
        bladeName: 'DSPM for AI',
        path: 'Solutions -> Data Security Posture Management for AI -> Copilot & AI apps',
        whatToCheck: 'Inspect which employees prompt M365 Copilot & external AI tools (`chatgpt`, `claude`) with sensitive files.',
        hotkeyTip: 'Deploy Purview Browser Extension / Defender Endpoint integration to audit unauthorized external GenAI uploads.',
      },
      {
        bladeName: 'Data Lifecycle & Audit',
        path: 'Solutions -> Audit + Data lifecycle management -> Retention',
        whatToCheck: 'Confirm Unified Audit Log is ON (180d standard, 1y–10y E5 add-on) and set immutable Retention vs Deletion policies.',
        hotkeyTip: 'Remember: Litigation Hold & Preservation Policies override manual user Deletions safely into the Recoverable Items folder.',
      },
    ],
    steps: [
      {
        id: 'purview-s1',
        stepNumber: 1,
        title: 'Confirm Unified Audit Logging (UAL) Active Across Tenant',
        durationMin: 3,
        portalPath: 'Solutions -> Audit -> Start recording user and admin activity',
        objective: 'Ensure security and compliance teams retain forensic visibility across Exchange, SharePoint, Teams, Entra, and Copilot prompts.',
        configValues: [
          'Unified Audit Log Ingestion: True',
          'Standard Audit Retention: 180 days default; E5: 365 days default across core logs',
        ],
        cliCommand: 'Connect-ExchangeOnline; Get-AdminAuditLogConfig | Select-Object UnifiedAuditLogIngestionEnabled',
        pitfallWarning: 'Wait up to 60 minutes after toggling UAL on brand-new tenants before logs stream reliably.',
      },
      {
        id: 'purview-s2',
        stepNumber: 2,
        title: 'Design a Clean 4-Tier Sensitivity Label Taxonomy & Publish Policy',
        durationMin: 6,
        portalPath: 'Information protection -> Sensitivity labels + Label policies',
        objective: 'Give users simple visual classification with built-in RMS encryption and Copilot data boundaries.',
        configValues: [
          'Labels: 1. Public (No Encryption), 2. General (Default), 3. Confidential (Internal Only + Watermark/Encrypt), 4. Highly Confidential (Custom Permissions)',
          'Publish via Policy: Enable Mandatory Labeling + Default Label = General (Word/Excel/PPT/Email)',
          'Enable Built-in Outlook & Office Labeling (no legacy AIP unified labeling add-in required!)',
        ],
        cliCommand: 'Connect-IPPSSession; Get-Label | Select-Object DisplayName, Priority, ContentType',
        pitfallWarning: 'Too many granular sub-labels confuse staff and reduce compliance — stick to 4–5 crisp tiers!',
      },
      {
        id: 'purview-s3',
        stepNumber: 3,
        title: 'Deploy M365 & Endpoint DLP in Simulation Mode -> Block PII/Secrets',
        durationMin: 6,
        portalPath: 'Data loss prevention -> Policies -> + Create policy',
        objective: 'Detect Credit Card numbers, National IDs, and API keys across Exchange, SharePoint, Teams, and Windows/macOS browsers.',
        configValues: [
          'Locations: Exchange, SharePoint, OneDrive, Teams chats/channels, Devices (Endpoint DLP)',
          'Start in Simulation Mode for 2 weeks -> Review Activity Explorer -> Switch to Block with Override + Policy Tips',
        ],
        cliCommand: 'Get-DlpCompliancePolicy | Select-Object Name, Mode, Enabled, Workload',
        pitfallWarning: 'Never push blocking DLP globally on day 1 without testing false-positive invoice/payroll templates in Simulation Mode.',
      },
      {
        id: 'purview-s4',
        stepNumber: 4,
        title: 'Activate DSPM for AI to Protect M365 Copilot & Monitor External GenAI',
        durationMin: 4,
        portalPath: 'Solutions -> DSPM for AI -> Recommendations & One-click policies',
        objective: 'Guard Copilot against citing Confidential data and monitor Confidential files pasted into unapproved AI websites.',
        configValues: [
          'Enable Auditing for Microsoft 365 Copilot interactions cleanly inside Purview',
          'Apply Adaptive Protection / Browser DLP rules blocking Highly Confidential file pastes into public LLMs',
        ],
        cliCommand: 'Search-UnifiedAuditLog -StartDate (Get-Date).AddDays(-7) -EndDate (Get-Date) -RecordType CopilotInteraction -ResultSize 10',
        pitfallWarning: 'Make sure SharePoint site permissions & Sensitivity labels are in order alongside DSPM for AI.',
      },
      {
        id: 'purview-s5',
        stepNumber: 5,
        title: 'Configure Retention Policies Across Mail, Teams & SharePoint',
        durationMin: 3,
        portalPath: 'Data lifecycle management -> Retention policies',
        objective: 'Prevent accidental permanent deletion while ensuring obsolete chat/mail expires per corporate legal policy.',
        configValues: [
          'Teams Chat Retention: Retain 1–3 years -> Delete automatically (reduces eDiscovery clutter)',
          'Executive/Finance Retention: Retain 7 years across Exchange + OneDrive + SharePoint',
        ],
        cliCommand: 'Get-RetentionCompliancePolicy | Select-Object Name, Enabled, Mode, Workload',
        pitfallWarning: 'Retention policies preserve deleted Teams chats inside hidden substrate folders — plan eDiscovery scopes accordingly.',
      },
      {
        id: 'purview-s6',
        stepNumber: 6,
        title: 'Verify Separation of Duties: Compliance Admin vs Security Admin',
        durationMin: 3,
        portalPath: 'Purview -> Settings -> Roles and scopes + RBAC Role Groups',
        objective: 'Ensure IT Sysadmins cannot read HR Legal eDiscovery cases without explicit Compliance Role assignment.',
        configValues: [
          'Assign eDiscovery Manager ONLY to Legal/Compliance counsel',
          'Keep Global Admins out of standing eDiscovery Administrator permissions',
        ],
        cliCommand: 'Get-RoleGroup | Where-Object { $_.Name -like "*eDiscovery*" } | Select-Object Name, Members',
        pitfallWarning: 'RBAC scope tags allow Legal to investigate specific regions without exposing global records.',
      },
    ],
    deepArticles: [
      {
        id: 'purview-art-copilot-dspm',
        title: 'Securing Microsoft 365 Copilot with Purview Sensitivity Labels & DSPM for AI',
        readTimeMin: 6,
        audience: 'Compliance Officers & SC-401 Admins',
        takeAwayBanner: 'Encrypted Sensitivity Labels automatically stay attached even inside Copilot summaries and Office exports.',
        sections: [
          {
            heading: 'How Sensitivity Labels Work Inside Copilot Prompts',
            body: 'When Microsoft 365 Copilot references multiple documents (say 3 General specs + 1 Confidential HR sheet), the generated summary inside Word/Loop inherits the HIGHEST (`Confidential`) sensitivity label automatically and prevents unauthorized viewers from opening protected sources.',
            bulletPoints: [
              'Users without `VIEW` rights on an encrypted Confidential file NEVER get that file’s facts in Copilot answers.',
              'DSPM for AI Weekly Digest highlights top overshared SharePoint sites prioritized by user prompt activity.',
            ],
          },
        ],
      },
      {
        id: 'purview-art-audit-vs-lit',
        title: 'Retention Policies vs Litigation Hold vs Backups: Clearing Up the Confusion',
        readTimeMin: 5,
        audience: 'Records Managers & Legal IT',
        takeAwayBanner: 'Retention protects against accidental deletion & supports legal holds, while Microsoft 365 Backup protects against rapid point-in-time mass ransomware restore.',
        sections: [
          {
            heading: 'Principle of Longest Retention Wins',
            body: 'When multiple Purview retention and deletion policies apply to a file or email, Retention ALWAYS beats Deletion, and longest retention period always wins until explicit holds clear.',
          },
        ],
      },
    ],
  },

  {
    id: 'azure',
    name: 'Microsoft Azure Portal',
    shortName: 'Azure Portal',
    portalUrl: 'https://portal.azure.com',
    productKey: 'azure',
    image: '/images/azure-cloud-core.jpg',
    imageCaption: 'Enterprise Cloud control plane managing Subscriptions, Management Groups, Hub-Spoke VNets, Azure Firewall, Key Vault & FinOps Budgets.',
    leastPrivilegeRole: 'Subscription Contributor + User Access Admin (Scoped via Management Groups)',
    estimatedMinutes: 30,
    difficulty: 'Enterprise Scale',
    summary:
      'Architect scalable, secure, and cost-controlled Azure cloud workloads. Configure Management Groups & Azure Policy guardrails, Hub-Spoke Private Link networking, Managed Identities for Key Vault, Budgets/Alerts, and Azure Monitor.',
    portalBlades: [
      {
        bladeName: 'Management Groups & Policy',
        path: 'Management groups -> Policy -> Definitions & Initiatives',
        whatToCheck: 'Deny public blob access, enforce allowed Azure regions, and require Tag taxonomy (`CostCenter`, `Owner`) automatically.',
        hotkeyTip: 'Always assign Azure Policy at the Management Group root ("Landing Zones") so new subscriptions inherit guardrails on Day 0.',
      },
      {
        bladeName: 'Virtual Networks & Private Link',
        path: 'Networking -> Hub-Spoke VNet, NSGs, Azure Firewall & Private Endpoints',
        whatToCheck: 'Verify PaaS databases (SQL, Storage, Key Vault) disable public internet firewall access in favor of Private Endpoints.',
        hotkeyTip: 'Enable DDoS IP Protection / Standard and Central Private DNS Zones on your Connectivity Hub VNet!',
      },
      {
        bladeName: 'Key Vault & Managed Identities',
        path: 'Security -> Key Vaults -> Access configuration (Azure RBAC)',
        whatToCheck: 'Switch Key Vaults from legacy Access Policies to Azure RBAC + Soft Delete & Purge Protection.',
        hotkeyTip: 'Bind App Service / AKS Pods to Managed Identities (`Key Vault Secrets User`) so zero passwords ever live in code!',
      },
      {
        bladeName: 'Cost Management + Advisor',
        path: 'Cost Management + Billing -> Budgets + Azure Advisor',
        whatToCheck: 'Set automated 50% / 80% / 100% spend threshold alerts and terminate unattached Managed Disks & idle Public IPs.',
        hotkeyTip: 'Commit stable 24/7 compute baselines to 1y/3y Azure Savings Plans or Reserved Instances for up to 65% discount.',
      },
    ],
    steps: [
      {
        id: 'az-s1',
        stepNumber: 1,
        title: 'Structure Management Groups & Enforce Azure Policy Guardrails',
        durationMin: 6,
        portalPath: 'Management groups -> Tenant Root -> Platform / Landing Zones + Policy',
        objective: 'Ensure every new Azure subscription automatically blocks unapproved regions, public storage, and missing resource tags.',
        configValues: [
          'Hierarchy: Root -> Platform (Identity, Connectivity, Management) + Landing Zones (Prod, Corp, Dev)',
          'Assign Initiative: Microsoft Cloud Security Benchmark (MCSB) + Allowed Locations + Require Tags',
        ],
        cliCommand: 'az account management-group list -o table; az policy assignment list -o table',
        pitfallWarning: 'Use `DeployIfNotExists` or `Audit` before switching destructive `Deny` policies onto existing live Landing Zones.',
      },
      {
        id: 'az-s2',
        stepNumber: 2,
        title: 'Deploy Production FinOps Budgets, Anomaly Alerts & Idle Resource Cleanup',
        durationMin: 5,
        portalPath: 'Cost Management -> Budgets + Cost alerts (Anomaly Detection)',
        objective: 'Eliminate surprise monthly Azure bills caused by forgotten GPU VMs or runaway Log Analytics ingestion.',
        configValues: [
          'Create Monthly Budgets per Subscription (Forecasted 80% + Actual 90%/100% alerts to Slack/Teams)',
          'Enable Cost Anomaly Alerts (AI alerts within 24h of sudden spend spikes)',
          'Prune Unattached Disks, Unused Public IPs, and oversized Dev VMs',
        ],
        cliCommand: 'az disk list --query "[?diskState==\'Unattached\'].{Name:name,RG:resourceGroup,GB:diskSizeGb}" -o table',
        pitfallWarning: 'Watch Log Analytics table retention & verbose Firewall diagnostic logs—they often rival VM compute spend!',
      },
      {
        id: 'az-s3',
        stepNumber: 3,
        title: 'Migrate Key Vaults to Azure RBAC + Managed Identity + Purge Protection',
        durationMin: 5,
        portalPath: 'Key Vault -> Access configuration -> Azure role-based access control',
        objective: 'Enforce least-privilege secret access (`Key Vault Secrets User`) with zero client secrets stored in pipelines.',
        configValues: [
          'Permission model: Azure RBAC (replaces coarse Vault Access Policy)',
          'Enable Soft Delete + Purge Protection (prevents irreversible malicious secret deletion)',
          'GitHub Actions -> Entra OIDC Federated Identity Credentials (`az ad app federated-credential`)',
        ],
        cliCommand: 'az keyvault list --query "[].{Name:name,RBAC:properties.enableRbacAuthorization,PurgeProt:properties.enablePurgeProtection}" -o table',
        pitfallWarning: 'Purge Protection cannot be disabled once activated cleanly; always pair it with backup recovery procedures.',
      },
      {
        id: 'az-s4',
        stepNumber: 4,
        title: 'Lock Public Access on PaaS Data Tier via Private Endpoints & Private DNS',
        durationMin: 5,
        portalPath: 'Azure SQL / Storage Account / Key Vault -> Networking -> Private Access',
        objective: 'Keep all database & storage traffic strictly inside your Azure Hub-Spoke backbone (`10.x.x.x`), never crossing public IPs.',
        configValues: [
          'Set `Public network access = Disabled` on Prod Storage, Azure SQL, and Key Vault',
          'Route DNS cleanly via Hub VNet `privatelink.*` Private DNS Zones + Private DNS Resolver',
        ],
        cliCommand: 'az network private-endpoint list --query "[].{Name:name,RG:resourceGroup,State:provisioningState}" -o table',
        pitfallWarning: 'Check CI/CD self-hosted runners or VNet Integration on Azure DevOps/GitHub before disabling Public Network Access completely.',
      },
      {
        id: 'az-s5',
        stepNumber: 5,
        title: 'Enable Resource Locks (`CanNotDelete`) & Azure Backup on Production Tiers',
        durationMin: 4,
        portalPath: 'Resource Group / Key Storage / DB -> Locks -> Add Delete Lock',
        objective: 'Prevent catastrophic accidental `az group delete` or portal clicks from wiping production databases or VNets.',
        configValues: [
          'Apply `CanNotDelete` Lock onto Hub VNet, ExpressRoute Gateway, Core Key Vaults & Production DBs',
          'Enable Immutable Vault Locks on Azure Backup Recovery Services Vaults (anti-ransomware)',
        ],
        cliCommand: 'az lock list --query "[].{Name:name,Level:level,ResourceGroup:resourceGroup}" -o table',
        pitfallWarning: 'Note that Azure `ReadOnly` locks block VM power state changes and Storage key reads — use `CanNotDelete` on live workloads!',
      },
      {
        id: 'az-s6',
        stepNumber: 6,
        title: 'Route Activity Logs & Diagnostic Settings to Centralized Log Analytics',
        durationMin: 5,
        portalPath: 'Monitor -> Activity log -> Export Activity Logs + Diagnostic Settings',
        objective: 'Keep immutable security/audit metrics searchable via KQL and integrated into Microsoft Sentinel.',
        configValues: [
          'Stream Subscription Activity Logs -> Central `law-sec-prod` Log Analytics Workspace',
          'Set Resource diagnostic policies cleanly via Azure Policy DINE (`DeployIfNotExists`)',
        ],
        cliCommand: 'az monitor diagnostic-settings subscription list -o table',
        pitfallWarning: 'Avoid sending verbose Debug health checks to paid Sentinel tables when basic Azure Monitor Metrics suffice.',
      },
    ],
    deepArticles: [
      {
        id: 'az-art-landing-zones',
        title: 'Azure Landing Zones in Plain English: Hub-Spoke Networking & Management Groups',
        readTimeMin: 8,
        audience: 'Solutions Architects (AZ-305 & AZ-104)',
        takeAwayBanner: 'Separate shared Connectivity/Identity ("Platform") from Workload Subscriptions ("Landing Zones") so teams move fast safely.',
        sections: [
          {
            heading: 'Why One Giant VNet Breaks Down at Scale',
            body: 'Putting every app team inside one shared VNet causes IP exhaustion, brittle NSG blast radius, and cross-billing chaos. A Hub-Spoke topology centralizes Azure Firewall, Bastion, VPN/ExpressRoute, and Private DNS Resolver inside the Hub Subscription while giving each team an isolated Spoke Subscription peered with zero-overlap CIDR blocks (`10.10.0.0/16`, `10.11.0.0/16`).',
            code: 'az network vnet peering create -g HubRG -n Hub-to-AppSpoke --vnet-name HubVNet --remote-vnet /subscriptions/.../AppSpokeVNet --allow-vnet-access --allow-forwarded-traffic',
          },
        ],
      },
      {
        id: 'az-art-finops',
        title: '30-Minute Azure FinOps Audit: Immediate Monthly Savings Checklist',
        readTimeMin: 5,
        audience: 'Azure Cloud & FinOps Engineers',
        takeAwayBanner: 'Right-sizing over-provisioned B/D-series VMs + switching to Azure Hybrid Benefit cuts typical compute spend 25–45%.',
        sections: [
          {
            heading: 'Quick CLI Audit Commands',
            body: 'Run these read-only Azure CLI checks monthly to spot zero-value resources billing silently.',
            code: 'az network public-ip list --query "[?ipConfiguration==null].{Name:name,RG:resourceGroup}" -o table\naz vm list -d --query "[?powerState==\'VM stopped\'].{Name:name,RG:resourceGroup}" -o table',
          },
        ],
      },
    ],
  },

  {
    id: 'copilot-control',
    name: 'Microsoft Copilot Control System',
    shortName: 'Copilot Admin',
    portalUrl: 'https://admin.microsoft.com/Adminportal/Home#/copilot',
    productKey: 'copilot',
    image: '/images/copilot-ai.jpg',
    imageCaption: 'Dedicated AI governance dashboard managing M365 Copilot licenses, Agent & Plugin approvals, Web Grounding toggles, and Copilot Adoption analytics.',
    leastPrivilegeRole: 'AI Administrator (Dedicated Role — Avoid Global Admin)',
    estimatedMinutes: 20,
    difficulty: 'Core Essentials',
    summary:
      'Governing Microsoft 365 Copilot securely across your company. Use the dedicated AI Administrator role to assign wave seats, lock web search grounding policies if required, approve Copilot Agents, and track active prompt ROI.',
    portalBlades: [
      {
        bladeName: 'Copilot Overview & Usage',
        path: 'M365 Admin -> Copilot -> Overview & Reports',
        whatToCheck: 'Track enabled seats vs active prompt users in Word, Excel, Teams, and Outlook + identify inactive seats to reassign.',
        hotkeyTip: 'Schedule a 30-day inactive Copilot seat check so unused $30/mo licenses shift automatically to eager teams!',
      },
      {
        bladeName: 'Copilot Settings -> Data & Agents',
        path: 'M365 Admin -> Copilot -> Settings -> Data access, Web search & Agents',
        whatToCheck: 'Approve/block third-party Copilot plugins & Copilot Studio Agents + govern optional Web Search grounding.',
        hotkeyTip: 'Pair Copilot rollout with SharePoint Data Access Governance (DAG) & Purview Sensitivity Labels cleanly.',
      },
      {
        bladeName: 'Pay-As-You-Go & Chat Security',
        path: 'Copilot -> Billing & Usage (SharePoint Agents / Pay-as-you-go)',
        whatToCheck: 'Confirm Enterprise Data Protection (EDP) covers all non-licensed staff using Copilot Chat securely.',
        hotkeyTip: 'Remind staff that Copilot Chat signed in with Entra ID gives Enterprise Data Protection — NEVER paste company data into unauthenticated public AI!',
      },
      {
        bladeName: 'Self-Service & Deployment',
        path: 'M365 Apps Update Channel + Network Test for *.copilot.microsoft.com',
        whatToCheck: 'Verify user Office suites run Current or Monthly Enterprise Channel (Semi-Annual hides Copilot!).',
        hotkeyTip: 'Visit our ms365.help IT Tools Network Test to verify Copilot WebSocket / API domains bypass proxy SSL breaks.',
      },
    ],
    steps: [
      {
        id: 'cop-s1',
        stepNumber: 1,
        title: 'Delegate the Dedicated "AI Administrator" Role Instead of Global Admin',
        durationMin: 3,
        portalPath: 'Entra ID -> Roles -> AI Administrator -> Eligible via PIM',
        objective: 'Follow Microsoft’s zero-trust least-privilege model for managing Copilot settings, plugins, and Enterprise AI adoption.',
        configValues: [
          'Assign Entra role: AI Administrator (manages Copilot Control System, Agents & M365 AI controls)',
          'Verify zero standing Global Admin accounts solely managing Copilot plugins',
        ],
        cliCommand: 'Get-MgRoleManagementDirectoryRoleDefinition -Filter "displayName eq \'AI Administrator\'"',
        pitfallWarning: 'Remember AI Administrator does not bypass Purview eDiscovery or SharePoint site ACL boundaries cleanly.',
      },
      {
        id: 'cop-s2',
        stepNumber: 2,
        title: 'Confirm Eligibility: Base License + Update Channel + Semantic Index',
        durationMin: 4,
        portalPath: 'Billing -> Licenses + M365 Apps Admin (`config.office.com`)',
        objective: 'Prevent day-one helpdesk tickets where licensed users complain Copilot icon is missing inside Word/Excel/Teams.',
        configValues: [
          'Eligible base SKU required: Business Standard, Business Premium, E3, or E5 (NOT Business Basic)',
          'Office 365 Update Channel: Current Channel or Monthly Enterprise Channel',
          'Wait 1–4 hours after license sync; trigger File -> Account -> Update License on desktop apps',
        ],
        cliCommand: 'Get-MgUserLicenseDetail -UserId "pilot@domain.com" | Select-Object SkuPartNumber',
        pitfallWarning: 'Running Semi-Annual Enterprise Channel keeps older Office builds without the Copilot ribbon icons!',
      },
      {
        id: 'cop-s3',
        stepNumber: 3,
        title: 'Audit Integrated Copilot Agents & Connector Permissions',
        durationMin: 4,
        portalPath: 'Copilot -> Settings -> Integrated apps / Copilot Agents',
        objective: 'Allow vetted internal SharePoint/ServiceNow/Jira agents while blocking unreviewed external SaaS agents.',
        configValues: [
          'Agent publishing permission: Allowed for IT-approved Champions & Creators only',
          'Review Connector permissions (`Graph Connectors` / APIs) before tenant-wide enablement',
        ],
        cliCommand: 'Write-Host "Inspect Integrated Apps & Agent approvals under admin.microsoft.com -> Copilot -> Agents"',
        pitfallWarning: 'Third-party Copilot plugins can send prompt context outward to external SaaS APIs—verify DPA compliance first!',
      },
      {
        id: 'cop-s4',
        stepNumber: 4,
        title: 'Govern Web Search Grounding & Privacy Policies',
        durationMin: 3,
        portalPath: 'M365 Admin -> Settings -> Search & intelligence / Copilot -> Web Search',
        objective: 'Control whether Copilot queries Bing public search dynamically alongside internal SharePoint/OneDrive files.',
        configValues: [
          'Allow web search in Copilot: Enabled (public web grounding runs securely without exposing tenant data to ads) OR Scoped by group for regulated banks',
          'Confirm Optional Connected Experiences match corporate privacy compliance rules',
        ],
        cliCommand: 'Write-Host "Verify Cloud Policy Config via config.office.com -> Customization -> Policy Management"',
        pitfallWarning: 'Disabling Connected Experiences globally breaks Copilot + Dictate + Design Ideas simultaneously.',
      },
      {
        id: 'cop-s5',
        stepNumber: 5,
        title: 'Pre-Check Network Bandwidth & SSL Inspection Bypass',
        durationMin: 3,
        portalPath: 'ms365.help IT Tools -> M365 Network Test -> Copilot & Office',
        objective: 'Ensure WebSockets and Graph calls to `*.copilot.cloud.microsoft` and `substrate.office.com` never stall behind TLS firewalls.',
        configValues: [
          'Recommended bandwidth: 2.0 Mbps/user for crisp streaming Copilot responses + Loop embeds',
          'SSL Inspection Bypass on `*.copilot.microsoft.com`, `copilot.cloud.microsoft`, `substrate.office.com`',
        ],
        cliCommand: 'Test-NetConnection -ComputerName "copilot.microsoft.com" -Port 443',
        pitfallWarning: 'Proxy WebSocket timeouts cause "Something went wrong — please try again" right in the middle of long Word drafts.',
      },
      {
        id: 'cop-s6',
        stepNumber: 6,
        title: 'Automate 30-Day Active Adoption Tracking & Seat Reclamation',
        durationMin: 3,
        portalPath: 'Reports -> Usage -> Microsoft 365 Copilot Usage + Viva Insights',
        objective: 'Maximize $30/user/mo license ROI by running champion training or reallocating idle licenses after 30 days.',
        configValues: [
          'Track active users per app (Teams Recap, Outlook Drafts, Excel Python/Copilot)',
          'Pair pilot cohorts with 2-hour Prompt Engineering Champions workshops',
        ],
        cliCommand: 'Get-MgReportOffice365ActiveUserDetail -Period "D30"',
        pitfallWarning: 'Handing licenses out without 15-minute prompt training leads to 40% unused licenses by Month 2!',
      },
    ],
    deepArticles: [
      {
        id: 'cop-art-rollout',
        title: '90-Day Microsoft 365 Copilot Rollout Playbook: From 50 Pilot Users to Full Enterprise',
        readTimeMin: 7,
        audience: 'AI Champions & IT Modernization Leads',
        takeAwayBanner: 'Wave 1 Pilot + SharePoint Permissions Cleanup + Champion Training equals 3x higher daily active prompt retention.',
        sections: [
          {
            heading: '3 Waves to Smooth Copilot Adoption',
            body: 'Never dump 1,000 Copilot licenses in Week 1 without validating SharePoint hygiene and Update Channels. Run a crisp 3-wave deployment:',
            bulletPoints: [
              'Wave 1 (Days 1–30): 25–50 IT, Comms, and Champions on Monthly Enterprise Channel + Purview Labels active.',
              'Wave 2 (Days 31–60): Department Cohorts (Finance Excel FinOps, Legal Word contract review, Sales CRM/Outlook summary).',
              'Wave 3 (Days 61–90): Reclaim idle 30-day seats and scale to general availability backed by Champions Teams Channel.',
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'power-platform',
    name: 'Power Platform Admin Center',
    shortName: 'Power Platform',
    portalUrl: 'https://admin.powerplatform.microsoft.com',
    productKey: 'powerplatform',
    image: '/images/tenant-shield.jpg',
    imageCaption: 'Low-code enterprise guardrail console managing Environments, Managed Environments, Connector DLP policies, and CoE ALM governance.',
    leastPrivilegeRole: 'Power Platform Administrator',
    estimatedMinutes: 22,
    difficulty: 'Enterprise Scale',
    summary:
      'Prevent "Shadow IT spreadsheets-turned-apps" inside the Default environment. Lock down non-business connectors via Power Platform DLP (`HTTP`, personal Gmail, Twitter), turn on Managed Environments, and govern Copilot Studio AI agents.',
    portalBlades: [
      {
        bladeName: 'Policies -> Data Policies (DLP)',
        path: 'Policies -> Data policies -> Business / Non-Business / Blocked',
        whatToCheck: 'Keep SharePoint, Teams, Dataverse & SQL strictly isolated in "Business" while placing public social/unapproved HTTP connectors in "Blocked".',
        hotkeyTip: 'DLP rules inside Power Platform stop an employee’s Flow from copying SharePoint files directly to personal Dropbox/Gmail!',
      },
      {
        bladeName: 'Manage -> Environments',
        path: 'Manage -> Environments -> Default vs Prod / Sandbox',
        whatToCheck: 'Rename Default to "Personal Productivity (Restricted)" and require Admin approval to create new Prod environments.',
        hotkeyTip: 'Enable Managed Environments to get weekly Sharing Limits & Maker Digest emails automatically!',
      },
      {
        bladeName: 'Tenant Settings',
        path: 'Settings -> Tenant settings',
        whatToCheck: 'Disable "Trial licenses & Self-service sign-ups" unless approved + configure Environment Routing for new Makers.',
        hotkeyTip: 'Turn ON Developer Environment Routing so first-time Makers land in their own isolated sandbox rather than the Default environment!',
      },
      {
        bladeName: 'Resources -> Capacity',
        path: 'Resources -> Capacity + Copilot Studio messages',
        whatToCheck: 'Monitor Dataverse DB/File GB usage and AI Builder / Copilot Studio capacity packs before overage blocks.',
        hotkeyTip: 'Move stale non-production Power Apps exports out of shared Dataverse storage regularly.',
      },
    ],
    steps: [
      {
        id: 'pp-s1',
        stepNumber: 1,
        title: 'Build a Strict Tenant-Wide Connector DLP Policy Immediately',
        durationMin: 6,
        portalPath: 'Policies -> Data policies -> + New policy (All Environments)',
        objective: 'Prevent data exfiltration by isolating Microsoft/Enterprise Connectors from Consumer Social & raw HTTP Connectors.',
        configValues: [
          'Business Group: SharePoint, Teams, Outlook, Dataverse, Azure Key Vault, SQL Server',
          'Blocked Group: Twitter/X, Facebook, Instagram, Personal Dropbox/Google Drive, Unapproved Custom HTTP (except Dev Sandbox)',
          'Non-Business Group: Remaining connectors (cannot share flow execution with Business data!)',
        ],
        cliCommand: 'pac admin list; # Or Microsoft.PowerApps.Administration.PowerShell: Get-DlpPolicy',
        pitfallWarning: 'Never add HTTP or SQL Server and public Twitter into the SAME Business DLP group — attackers/staff can bridge corporate DB rows straight out!',
      },
      {
        id: 'pp-s2',
        stepNumber: 2,
        title: 'Rename & Lock Down the "Default" Environment + Route Makers',
        durationMin: 5,
        portalPath: 'Settings -> Tenant settings -> Environment routing + Environments -> Default',
        objective: 'Stop production finance apps from accumulating inside the shared ungoverned Default workspace.',
        configValues: [
          'Rename Default Environment -> "Personal Productivity (No Sensitive Prod Apps)"',
          'Enable Developer Environment Routing: New makers auto-receive isolated Developer workspaces',
          'Restrict Production Environment creation strictly to Power Platform Admins',
        ],
        cliCommand: 'Get-AdminPowerAppEnvironment | Select-Object DisplayName, EnvironmentType, IsDefault',
        pitfallWarning: 'Every tenant starts with 1 Default environment everyone can edit unless Tenant Isolation & Routing are configured!',
      },
      {
        id: 'pp-s3',
        stepNumber: 3,
        title: 'Enable Managed Environments, Sharing Limits & Weekly Maker Digests',
        durationMin: 4,
        portalPath: 'Environments -> Select -> Edit Managed Environments',
        objective: 'Cap Canvas App sharing (`Max 20 users or No Everyone groups`) and enforce Solution Checker on deployment.',
        configValues: [
          'Enable Managed Environment across Production workspaces',
          'Exclude "Share with Everyone" completely on Canvas Apps',
          'Enable Weekly Usage & Inactive App Digest reports',
        ],
        cliCommand: 'Write-Host "Verify Managed Environments governance rules under admin.powerplatform.microsoft.com -> Environments"',
        pitfallWarning: 'Managed Environments features require users interacting with them to hold standalone Power Apps / Automate or M365 Copilot entitlements as licensed.',
      },
      {
        id: 'pp-s4',
        stepNumber: 4,
        title: 'Deploy Center of Excellence (CoE) Starter Kit or Monitor Shadow Flows',
        durationMin: 4,
        portalPath: 'CoE Starter Kit Managed Solution + Power Platform Admin Analytics',
        objective: 'Discover every single Flow, orphaned Maker account after offboarding, and high-traffic Canvas App across the tenant.',
        configValues: [
          'Inventory orphaned flows whose creator left the organization cleanly -> reassign to Teams Service Principal',
          'Spot deprecated SharePoint 2013 workflows and HTTP triggers',
        ],
        cliCommand: 'Get-AdminFlow | Where-Object { $_.Enabled -eq $true } | Select-Object -First 10 DisplayName, CreatedTime',
        pitfallWarning: 'Automated Cloud Flows created under a personal user account BREAK immediately when that employee’s account is disabled — migrate critical flows to Service Principals!',
      },
      {
        id: 'pp-s5',
        stepNumber: 5,
        title: 'Govern Copilot Studio Custom Agents & Generative Orchestration',
        durationMin: 3,
        portalPath: 'Manage -> Copilot Studio Agent governance + Data Policies',
        objective: 'Control authentication (`Authenticate with Microsoft`) and restrict custom public website agents safely.',
        configValues: [
          'Require Entra ID authentication on internal HR/IT Copilot Studio bots by default',
          'Block unauthenticated external website channels unless specifically cleared by Security',
        ],
        cliCommand: 'Write-Host "Check Copilot Studio Authentication & DLP enforcement under Environment Settings"',
        pitfallWarning: 'Double-check Knowledge Sources attached to an agent so restricted SharePoint folders aren’t surfaced through service credentials.',
      },
    ],
    deepArticles: [
      {
        id: 'pp-art-dlp',
        title: 'Power Platform DLP Architecture: Why Moving Critical Flows to Service Principals Saves Outages',
        readTimeMin: 6,
        audience: 'Power Platform & M365 Governance Leads',
        takeAwayBanner: 'Business-critical Power Automate workflows fail during employee offboarding unless owned by an Application User / Service Principal.',
        sections: [
          {
            heading: 'Stop Single-Owner Flow Breakage Permanently',
            body: 'Deploy Production Automations inside dedicated ALM Solutions (Dev -> Test -> Prod Pipelines) using a dedicated non-expiring Service Account or Managed Service Principal connection rather than a human user token.',
          },
        ],
      },
    ],
  },

  {
    id: 'fabric',
    name: 'Microsoft Fabric & Power BI Admin Portal',
    shortName: 'Fabric & Power BI',
    portalUrl: 'https://app.powerbi.com/admin-portal',
    productKey: 'fabric',
    image: '/images/admin-purview-fabric.jpg',
    imageCaption: 'Enterprise data & BI admin portal controlling Fabric F-Capacities, OneLake Shortcuts, Publish-to-Web bans, and DirectLake semantic models.',
    leastPrivilegeRole: 'Fabric Administrator',
    estimatedMinutes: 20,
    difficulty: 'Enterprise Scale',
    summary:
      'Protect analytics workspaces and OneLake data lakes from accidental public leaks. Restrict "Publish to Web" codes immediately, cap Workspace creation, enforce Purview Sensitivity Labels across Lakehouses & Power BI reports, and monitor F-SKU throttling.',
    portalBlades: [
      {
        bladeName: 'Tenant Settings -> Export & Publish',
        path: 'Admin portal -> Tenant settings -> Export and sharing settings',
        whatToCheck: 'Restrict "Publish to Web" strictly to approved PR Champions — NEVER leave public unauthenticated embed codes open globally!',
        hotkeyTip: 'Restrict Export to Excel / CSV on Confidential labeled financial workspaces!',
      },
      {
        bladeName: 'Capacity Settings (Fabric F-SKUs)',
        path: 'Admin portal -> Capacity settings -> Fabric capacity metrics',
        whatToCheck: 'Assign Production Workspaces to dedicated F-Capacities and watch Smoothing / Throttling CPU peaks via the Capacity Metrics App.',
        hotkeyTip: 'Pause Dev/Test Fabric capacities overnight via Azure Automation / CLI to save 65% monthly spend!',
      },
      {
        bladeName: 'Workspaces & OneLake Domains',
        path: 'Admin portal -> Workspaces + Domains + OneLake settings',
        whatToCheck: 'Organize Workspaces into Domains (Finance, Sales, Ops) and govern external OneLake Shortcuts & Git Integration.',
        hotkeyTip: 'Turn OFF "External data sharing" globally until specific Partner tenants are cleared by SecOps.',
      },
      {
        bladeName: 'Information Protection & Lineage',
        path: 'Tenant settings -> Information protection + Embed codes',
        whatToCheck: 'Audit `Embed codes` blade regularly — delete ANY legacy public unauthenticated Power BI URLs immediately!',
        hotkeyTip: 'Enable Purview Sensitivity Label inheritance from Azure SQL/Data Lake straight into DirectLake semantic models.',
      },
    ],
    steps: [
      {
        id: 'fab-s1',
        stepNumber: 1,
        title: 'Restrict "Publish to Web" & Audit Legacy Public Embed Codes Immediately',
        durationMin: 4,
        portalPath: 'Admin portal -> Tenant settings -> Publish to web + Embed codes blade',
        objective: 'Ensure zero internal financial/customer dashboards are exposed unauthenticated on the public Internet.',
        configValues: [
          'Allow ONLY new embed codes -> Specific Security Group (`GRP-Fabric-PublicEmbed`)',
          'Audit `Embed codes` menu today and revoke any internal dashboard published publicly in the past!',
        ],
        cliCommand: 'Get-PowerBIActivityEvent -StartDateTime (Get-Date).AddDays(-1).ToString("yyyy-MM-ddTHH:mm:ss") -EndDateTime (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss") | Where-Object { $_.Activity -eq "CreateEmbedCode" }',
        pitfallWarning: '"Publish to Web" links bypass ALL Row-Level Security (RLS) & authentication—anyone with the URL sees everything!',
      },
      {
        id: 'fab-s2',
        stepNumber: 2,
        title: 'Lock Workspace Creation, Guest Access & External Data Sharing',
        durationMin: 4,
        portalPath: 'Admin portal -> Tenant settings -> Workspace settings + Export and sharing',
        objective: 'Prevent chaotic duplicate workspaces and restrict external B2B report viewing to curated Partner workspaces.',
        configValues: [
          'Create workspaces: Restricted to IT BI Makers / Champions group',
          'Guest users can work with shared items: Restricted strictly to specific partner groups',
          'Allow external OneLake data sharing: Disabled until audited per domain',
        ],
        cliCommand: 'Connect-PowerBIServiceAccount; Get-PowerBIWorkspace -Scope Organization -All | Select-Object -First 15 Name, State, Type',
        pitfallWarning: 'Give personal ad-hoc testing a clean My Workspace / Dev Sandbox while keeping Prod Workspaces managed under Git Deployment Pipelines.',
      },
      {
        id: 'fab-s3',
        stepNumber: 3,
        title: 'Configure Fabric Capacity Metrics & Dev Pause/Resume Automation',
        durationMin: 5,
        portalPath: 'Azure Portal -> Fabric Capacity + Power BI Capacity Metrics App',
        objective: 'Monitor CU% smoothing/throttling spikes cleanly and cut Dev/QA Fabric costs in half via evening auto-pause.',
        configValues: [
          'Install official "Microsoft Fabric Capacity Metrics" app across all F-SKUs',
          'Configure Azure Logic App / CLI Runbook to `az fabric capacity suspend` Dev SKUs at 7 PM and resume at 7 AM weekdays',
        ],
        cliCommand: 'az resource list --resource-type "Microsoft.Fabric/capacities" -o table',
        pitfallWarning: 'Keep Production F64+ capacities running cleanly and isolate noisy ad-hoc Dataflows Gen2 on separate workspaces.',
      },
      {
        id: 'fab-s4',
        stepNumber: 4,
        title: 'Enforce Purview Sensitivity Labels & Endorsement Badges (`Certified`)',
        durationMin: 4,
        portalPath: 'Tenant settings -> Information protection + Certification',
        objective: 'Give executives clear trust indicators ("Certified") and carry RMS encryption straight into Excel exports.',
        configValues: [
          'Allow users to apply Sensitivity Labels + Auto-inherit downstream onto Excel exports',
          'Restrict `Certified` badge authority strictly to BI Governance Leads',
        ],
        cliCommand: 'Write-Host "Audit Power BI datasets with Certification & Sensitivity labels under Fabric Admin -> Workspaces"',
        pitfallWarning: 'Ensure Power BI Pro/PPU or Fabric F64+ licenses cover viewers when rolling out organization-wide Apps.',
      },
      {
        id: 'fab-s5',
        stepNumber: 5,
        title: 'Require On-Premises Data Gateway Clusters (Never Single-Laptop Gateways)',
        durationMin: 3,
        portalPath: 'Manage connections and gateways -> Gateway clusters',
        objective: 'Eliminate midnight scheduled refresh failures when an analyst shuts their laptop lid.',
        configValues: [
          'Restrict Personal Mode Gateway installations cleanly via Tenant Settings / Gateway Admin',
          'Deploy HA 2-node Standard Gateway Cluster running as dedicated servers in Azure/On-prem',
        ],
        cliCommand: 'Write-Host "Check high-availability Gateway nodes under Power BI Settings -> Manage Connections and Gateways"',
        pitfallWarning: 'Always record Gateway Recovery Key securely inside Azure Key Vault during installation!',
      },
    ],
    deepArticles: [
      {
        id: 'fab-art-directlake',
        title: 'Microsoft Fabric Admin Guide: OneLake Governance & DirectLake Security Model',
        readTimeMin: 6,
        audience: 'Fabric & DP-600 Analytics Engineers',
        takeAwayBanner: 'DirectLake skips slow Scheduled Imports and reads Delta Parquet tables straight from OneLake — protect OneLake folders with RBAC + Purview.',
        sections: [
          {
            heading: 'Security Best Practice Across Bronze / Silver / Gold Lakehouses',
            body: 'Separate raw Bronze ingestion workspaces from curated Gold Semantic Model workspaces so report consumers read clean certified metrics via Row-Level Security without accessing raw PII storage paths.',
          },
        ],
      },
    ],
  },
];
