import type { MsProductKey } from '../components/MicrosoftLogos';

export interface TenantSetupPhase {
  id: string;
  phaseNumber: number;
  title: string;
  product: MsProductKey;
  estimatedMinutes: number;
  summary: string;
  tasks: {
    id: string;
    title: string;
    whyItMatters: string;
    psCommand: string;
  }[];
}

export const TENANT_SETUP_PHASES: TenantSetupPhase[] = [
  {
    id: 'phase-dns',
    phaseNumber: 1,
    title: 'Domain Ownership, DNS & Mail Authentication',
    product: 'm365',
    estimatedMinutes: 20,
    summary:
      'Add your custom corporate domain, publish TXT ownership verification, and harden SPF, DKIM, and DMARC so emails never land in spam.',
    tasks: [
      {
        id: 'dns-verify',
        title: 'Add & verify custom domain in Microsoft 365 Admin Center',
        whyItMatters: 'Lets users sign in with @yourdomain.com instead of @tenant.onmicrosoft.com.',
        psCommand: 'Connect-MgGraph -Scopes "Domain.ReadWrite.All"; New-MgDomain -Id "yourdomain.com"',
      },
      {
        id: 'dns-dkim',
        title: 'Enable 2048-bit DKIM signing & DMARC reporting',
        whyItMatters: 'Blocks domain spoofing and ensures high email deliverability with Gmail/Yahoo bulk sender rules.',
        psCommand: 'Connect-ExchangeOnline; New-DkimSigningConfig -DomainName "yourdomain.com" -Enabled $true',
      },
      {
        id: 'dns-company-brand',
        title: 'Configure Entra ID Company Branding & Custom Sign-In Logo',
        whyItMatters: 'Helps employees recognize authentic login screens and avoid phishing portals.',
        psCommand: 'Get-MgOrganization | Select-Object Id, DisplayName, VerifiedDomains',
      },
    ],
  },
  {
    id: 'phase-identity',
    phaseNumber: 2,
    title: 'Zero Trust Identity, Break-Glass & Conditional Access',
    product: 'entra',
    estimatedMinutes: 30,
    summary:
      'Establish cloud-only Emergency Break-Glass accounts, disable Legacy Auth, and roll out phishing-resistant MFA for every admin and user.',
    tasks: [
      {
        id: 'id-breakglass',
        title: 'Create 2 cloud-only Emergency Break-Glass Global Admins',
        whyItMatters: 'Prevents complete tenant lockout if Conditional Access or federation breaks.',
        psCommand: 'New-MgUser -DisplayName "BreakGlass Admin 01" -UserPrincipalName "bg01@tenant.onmicrosoft.com" -MailNickname "bg01" -AccountEnabled:$true -PasswordProfile @{ForceChangePasswordNextSignIn=$false; Password="<LongRandomPassphrase>"}',
      },
      {
        id: 'id-block-legacy',
        title: 'Block Legacy Authentication (IMAP/POP/SMTP Basic) tenant-wide',
        whyItMatters: 'Over 97% of credential stuffing & password spray attacks target legacy protocols that bypass MFA.',
        psCommand: 'Get-MgIdentityConditionalAccessPolicy | Select-Object DisplayName, State',
      },
      {
        id: 'id-pim',
        title: 'Enable Privileged Identity Management (PIM) for Global Admins',
        whyItMatters: 'Eliminates standing admin privileges; admins elevate Just-In-Time with MFA + ticket justification.',
        psCommand: 'Get-MgRoleManagementDirectoryRoleEligibilitySchedule -All',
      },
    ],
  },
  {
    id: 'phase-exchange',
    phaseNumber: 3,
    title: 'Exchange Online, Unified Audit Log & Anti-Phish',
    product: 'exchange',
    estimatedMinutes: 25,
    summary:
      'Activate Unified Audit Logging, disable auto-forwarding to external domains, and deploy Defender Safe Links/Attachments.',
    tasks: [
      {
        id: 'exo-audit',
        title: 'Verify Unified Audit Log ingestion is enabled',
        whyItMatters: 'Required for forensic investigation, Microsoft Purview alerts, and Sentinel threat hunting.',
        psCommand: 'Set-AdminAuditLogConfig -UnifiedAuditLogIngestionEnabled $true',
      },
      {
        id: 'exo-autoforward',
        title: 'Block automatic external email forwarding in Remote Domains',
        whyItMatters: 'Stops compromised mailboxes from silently exfiltrating company emails to attacker inboxes.',
        psCommand: 'Set-RemoteDomain Default -AutoForwardEnabled $false',
      },
      {
        id: 'exo-plus-addr',
        title: 'Enable modern SMTP AUTH disablement & Plus Addressing',
        whyItMatters: 'Closes legacy SMTP relay doors while giving users clean inbox filtering.',
        psCommand: 'Set-TransportConfig -SmtpClientAuthenticationDisabled $true -AllowPlusAddressInRecipients $true',
      },
    ],
  },
  {
    id: 'phase-intune',
    phaseNumber: 4,
    title: 'Intune MDM, Windows Autopilot, BitLocker & LAPS',
    product: 'intune',
    estimatedMinutes: 35,
    summary:
      'Prepare zero-touch Surface & Windows 11 onboarding with automated silent BitLocker encryption, Windows LAPS, and update rings.',
    tasks: [
      {
        id: 'intune-mdm',
        title: 'Set MDM User Scope & Windows Autopilot Deployment Profile',
        whyItMatters: 'Auto-enrolls new Surface/Windows devices directly during OOBE setup.',
        psCommand: 'Get-MgDeviceManagementWindowsAutopilotDeploymentProfile | Select-Object DisplayName, OutOfBoxExperienceSettings',
      },
      {
        id: 'intune-laps',
        title: 'Enable Windows LAPS password rotation into Entra ID',
        whyItMatters: 'Ensures every endpoint has a unique local admin password rotated automatically every 30 days.',
        psCommand: 'Get-MgDirectorySetting | Where-Object {$_.DisplayName -eq "DeviceLocalCredentialPolicy"}',
      },
      {
        id: 'intune-defender',
        title: 'Deploy BitLocker XTS-AES-256 & Attack Surface Reduction (ASR) baseline',
        whyItMatters: 'Protects lost laptops and blocks ransomware macro/script execution chains.',
        psCommand: 'Get-MgDeviceManagementDeviceCompliancePolicy | Select-Object DisplayName, LastModifiedDateTime',
      },
    ],
  },
  {
    id: 'phase-collab',
    phaseNumber: 5,
    title: 'Teams, SharePoint & Copilot Oversharing Guardrails',
    product: 'copilot',
    estimatedMinutes: 25,
    summary:
      'Prevent accidental external oversharing, apply Microsoft Purview Sensitivity Labels, and audit SharePoint permissions before enabling Copilot.',
    tasks: [
      {
        id: 'spo-sharing',
        title: 'Restrict SharePoint "Anyone" anonymous links & require expiration',
        whyItMatters: 'Prevents forgotten anonymous public links from exposing internal data or surfacing in Copilot.',
        psCommand: 'Set-SPOTenant -SharingCapability ExistingExternalUserSharingOnly -DefaultSharingLinkType Direct',
      },
      {
        id: 'teams-external',
        title: 'Configure Teams external access allowlist & disable unmanaged consumer chat',
        whyItMatters: 'Reduces social-engineering phishing inside Teams chat.',
        psCommand: 'Set-CsTenantFederationConfiguration -AllowTeamsConsumer $false',
      },
      {
        id: 'purview-labels',
        title: 'Publish Purview Sensitivity Labels (Public, Internal, Confidential)',
        whyItMatters: 'Enforces encryption & watermarking automatically across Office files and Copilot responses.',
        psCommand: 'Connect-IPPSSession; Get-Label | Select-Object DisplayName, Priority',
      },
    ],
  },
];

export interface MsErrorEntry {
  code: string;
  product: string;
  title: string;
  plainMeaning: string;
  fixSteps: string[];
}

export const MS_ERROR_CODES: MsErrorEntry[] = [
  {
    code: 'AADSTS50076',
    product: 'Entra ID / MFA',
    title: 'Multi-Factor Authentication (MFA) challenge required',
    plainMeaning: 'A Conditional Access policy requires MFA for this user/app, and the session does not yet include an MFA claim.',
    fixSteps: [
      'Use interactive sign-in (MSAL / Connect-MgGraph) instead of non-interactive ROPC password scripts.',
      'For automated scripts, migrate from user passwords to App Registration Certificate or Managed Identity.',
    ],
  },
  {
    code: 'AADSTS700016',
    product: 'Entra ID / App Auth',
    title: 'Application identifier not found in tenant directory',
    plainMeaning: 'The app ClientId does not exist or has no Service Principal provisioned inside the target Microsoft 365 tenant.',
    fixSteps: [
      'Verify Tenant ID & Application (Client) ID match in Entra App Registrations.',
      'Grant admin consent if it is a multi-tenant Enterprise Application.',
    ],
  },
  {
    code: 'AADSTS53003',
    product: 'Conditional Access',
    title: 'Access blocked by Conditional Access policy',
    plainMeaning: 'Sign-in succeeded authentication, then a Conditional Access rule blocked access (unsupported location, unmanaged device, or legacy protocol).',
    fixSteps: [
      'Open Entra Admin Center > Monitoring > Sign-in logs and inspect the "Conditional Access" tab to see the exact blocking policy.',
      'Verify device compliance in Intune Company Portal or sign in from an approved network.',
    ],
  },
  {
    code: '0x80180014',
    product: 'Intune / Windows MDM',
    title: 'Windows MDM enrollment blocked by tenant restriction',
    plainMeaning: 'Windows tried to enroll into Intune, but MDM Enrollment Restrictions block Personal Devices or the user lacks an Intune license.',
    fixSteps: [
      'Check user has an active Microsoft Intune Plan 1 / Business Premium / E3 / E5 license assigned.',
      'In Intune > Devices > Enrollment > Device platform restrictions, confirm Windows (MDM) is Allowed or upload Autopilot Hardware Hash for Corporate classification.',
    ],
  },
  {
    code: '550 5.7.1',
    product: 'Exchange Online',
    title: 'Message rejected by recipient policy, SPF/DKIM/DMARC, or IP block',
    plainMeaning: 'Recipient mail server or Exchange Online Transport rejected delivery due to authentication mismatch or blocked sender reputation.',
    fixSteps: [
      'Verify SPF record includes include:spf.protection.outlook.com and DKIM CNAME selectors are active.',
      'Run Exchange Message Trace and inspect the Microsoft 365 Defender Anti-Spam / Restricted Entities list.',
    ],
  },
  {
    code: '0x80070005',
    product: 'Windows / Update / Store',
    title: 'Access Denied (E_ACCESSDENIED) during policy, driver, or update apply',
    plainMeaning: 'A Windows service, Intune script, or update lacks permissions to modify a protected registry key or system folder.',
    fixSteps: [
      'Ensure Intune remediation/Win32 app runs in System context rather than User context.',
      'Check Defender Controlled Folder Access or third-party AV locks blocking the binary.',
    ],
  },
  {
    code: 'AADSTS65001',
    product: 'Entra ID / OAuth Consent',
    title: 'User or administrator has not consented to use the application',
    plainMeaning: 'An app or PowerShell script requested Microsoft Graph scopes (e.g. User.Read.All) without tenant Admin Consent.',
    fixSteps: [
      'Open Entra Admin Center > Enterprise Apps > Permissions > Grant admin consent for your tenant.',
      'Verify least-privilege Graph scopes in Connect-MgGraph match approved scopes.',
    ],
  },
  {
    code: 'AADSTS50126',
    product: 'Entra ID / Auth',
    title: 'Error validating credentials due to invalid username or password',
    plainMeaning: 'Incorrect password, expired on-prem AD password during Pass-Through Auth, or wrong UPN suffix.',
    fixSteps: [
      'Verify UPN matches verified custom domain (not local .internal domain).',
      'Check Entra Connect Health if using Pass-Through Authentication or ADFS.',
    ],
  },
  {
    code: 'AADSTS90002',
    product: 'Entra ID / Tenant',
    title: 'Tenant ID or domain was not found in Microsoft Entra directory',
    plainMeaning: 'The specified Tenant GUID or domain does not exist or has zero active subscriptions in this cloud instance.',
    fixSteps: [
      'Confirm Tenant ID using our WhatIsMyTenantID tool before configuring scripts.',
      'Check whether the tenant is in Commercial vs Azure US Government (GCC High / .us).',
    ],
  },
  {
    code: '550 5.7.708',
    product: 'Exchange Online',
    title: 'Service unavailable; Client host blocked using Spamhaus / Trial IP block',
    plainMeaning: 'A brand-new trial tenant or low-reputation relay IP hit outbound anti-spam throttling.',
    fixSteps: [
      'Move from Trial to Paid Microsoft 365 licenses and open an Exchange Support delist request.',
      'Never send bulk marketing newsletters through Exchange Online (use Azure Communication Services or SendGrid).',
    ],
  },
  {
    code: '451 4.7.500',
    product: 'Exchange Online',
    title: 'Server busy / AS451 temporary SMTP rate-limiting from source IP',
    plainMeaning: 'Too many simultaneous SMTP connections or messages per minute from an on-prem relay connector.',
    fixSteps: [
      'Throttle legacy scanner/application relay bursts or configure certificate-based inbound Exchange connector.',
    ],
  },
  {
    code: '0x80072ee7',
    product: 'Windows / Intune',
    title: 'ERROR_INTERNET_NAME_NOT_RESOLVED during Autopilot or Store install',
    plainMeaning: 'Device could not resolve Microsoft cloud DNS endpoints due to captive portal Wi-Fi, proxy PAC, or firewall block.',
    fixSteps: [
      'Verify DNS resolves *.manage.microsoft.com and login.microsoftonline.com cleanly using Network Test.',
      'Bypass proxy/SSL inspection for Windows Autopilot & Delivery Optimization endpoints.',
    ],
  },
  {
    code: '0x800f081f',
    product: 'Windows Update / DISM',
    title: 'CBS_E_SOURCE_MISSING — Windows feature or .NET 3.5 source files missing',
    plainMeaning: 'Windows Update or WSUS could not download optional feature payloads.',
    fixSteps: [
      'Enable "Specify settings for optional component installation" policy to contact Windows Update directly.',
      'Run DISM /Online /Cleanup-Image /RestoreHealth.',
    ],
  },
  {
    code: '429 Too Many Requests',
    product: 'Microsoft Graph / ARM',
    title: 'API Rate Limit / Throttling exceeded in script or app',
    plainMeaning: 'A script polled Graph API or Azure Resource Manager too aggressively without reading Retry-After.',
    fixSteps: [
      'Honor the HTTP Retry-After header with exponential backoff.',
      'Use Microsoft Graph $batch requests (up to 20 calls per HTTP request) and $select to shrink payloads.',
    ],
  },
  {
    code: 'DisallowedByPolicy',
    product: 'Azure Resource Manager',
    title: 'Deployment blocked by Azure Policy assignment (Region or SKU)',
    plainMeaning: 'Your Bicep/Terraform/Portal deployment violated an Allowed Locations, Allowed VM SKUs, or Required Tag policy.',
    fixSteps: [
      'Inspect Activity Log > Policy details to see exact Policy Definition & required parameter/tag.',
    ],
  },
];
