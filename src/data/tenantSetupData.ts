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
  {
    code: 'AADSTS50079',
    product: 'Entra ID / MFA',
    title: 'User must enroll in Multi-Factor Authentication before access',
    plainMeaning: 'Conditional Access or Security Defaults requires the user to register Microsoft Authenticator or FIDO2 at mysignins.microsoft.com.',
    fixSteps: [
      'Guide user to https://mysignins.microsoft.com or issue a Temporary Access Pass (TAP) in Entra Admin Center.',
    ],
  },
  {
    code: 'AADSTS50158',
    product: 'Conditional Access',
    title: 'External security challenge (Custom Control / Terms of Use) not satisfied',
    plainMeaning: 'User must accept Terms of Use or pass third-party MFA / Defender Cloud App session control.',
    fixSteps: [
      'Open Entra > Sign-in logs > Conditional Access tab to spot the unmet Grant Control.',
    ],
  },
  {
    code: 'AADSTS7000215',
    product: 'Entra ID / App Auth',
    title: 'Invalid client secret provided (Secret ID pasted instead of Secret Value)',
    plainMeaning: 'The script or app sent the Client Secret GUID identifier instead of the actual secret value, or the secret was copied incorrectly.',
    fixSteps: [
      'Generate a fresh Client Secret in Entra > App Registrations > Certificates & secrets and copy the VALUE column immediately.',
      'Best practice: Switch to Certificate auth or Federated OIDC Identity instead of secrets.',
    ],
  },
  {
    code: 'AADSTS7000222',
    product: 'Entra ID / App Auth',
    title: 'Client secret keys provided are expired',
    plainMeaning: 'An enterprise automation job or connector failed because its App Registration secret reached its expiration date.',
    fixSteps: [
      'Rotate secret in Entra > App Registrations and update Azure Key Vault / GitHub Secrets.',
    ],
  },
  {
    code: 'AADSTS50011',
    product: 'Entra ID / App Auth',
    title: 'Redirect URI specified in request does not match registered reply URLs',
    plainMeaning: 'OAuth callback URL in your web app differs (http vs https, trailing slash, or subdomain) from Entra App Registration Authentication list.',
    fixSteps: [
      'Add the exact https://.../callback URI inside Entra > App Registrations > Authentication.',
    ],
  },
  {
    code: 'AADSTS50020',
    product: 'Entra ID / B2B Guest',
    title: 'User account from external identity provider does not exist in tenant',
    plainMeaning: 'Guest user tried to open a SharePoint/Teams resource using a personal MSA or external work email not invited as a B2B Guest.',
    fixSteps: [
      'Invite user as B2B Guest under Entra > Users > Invite external user, or verify guest access in External Identities.',
    ],
  },
  {
    code: 'AADSTS900144',
    product: 'Entra ID / OAuth',
    title: 'Required request parameter missing in OAuth token request (client_id or scope)',
    plainMeaning: 'Malformed OAuth 2.0 POST body or missing URL-encoding on form parameters.',
    fixSteps: [
      'Verify Content-Type: application/x-www-form-urlencoded and supply client_id, grant_type, and scope.',
    ],
  },
  {
    code: '0x80180026',
    product: 'Intune / Windows MDM',
    title: 'Device already enrolled or stale MDM certificate present on PC',
    plainMeaning: 'A previous work/school MDM account or leftover enrollment registry key blocks re-enrollment.',
    fixSteps: [
      'Check Settings > Accounts > Access work or school and disconnect stale org account.',
      'Run dsregcmd /debug and clear orphaned HKLM\\SOFTWARE\\Microsoft\\Enrollments GUID keys if wiping is not desired.',
    ],
  },
  {
    code: '0x80070774',
    product: 'Intune / Hybrid Join',
    title: 'Domain controller for Offline Domain Join (ODJ) connector unreachable during Autopilot',
    plainMeaning: 'Hybrid Entra Joined Autopilot ESP timed out waiting for ODJ blob or line-of-sight VPN connectivity to Active Directory.',
    fixSteps: [
      'Microsoft Learn recommends migrating new PCs to Cloud-Native Microsoft Entra Join instead of Hybrid Join.',
      'Verify Intune ODJ Connector service health and Skip Connectivity Check toggle.',
    ],
  },
  {
    code: '0x81036502',
    product: 'Intune / Autopilot',
    title: 'Enrollment Status Page (ESP) timed out waiting for blocking apps',
    plainMeaning: 'Required Win32 / LOB app installations exceeded the configured ESP timeout window.',
    fixSteps: [
      'Do NOT mix MSI LOB apps with Win32 apps during Autopilot ESP; package all apps as .intunewin.',
      'Increase ESP timeout from 60 min to 90+ min or move heavy non-essential apps post-ESP.',
    ],
  },
  {
    code: '0x87D101F4',
    product: 'Intune / Win32 Apps',
    title: 'Application was not detected after installation completed cleanly',
    plainMeaning: 'Intune ran the installer and got exit code 0, but your Win32 Detection Rule path/registry version did not match.',
    fixSteps: [
      'Inspect %ProgramData%\\Microsoft\\IntuneManagementExtension\\Logs\\IntuneManagementExtension.log.',
      'Check 64-bit vs WOW6432Node registry path in the Win32 detection rule.',
    ],
  },
  {
    code: '0x80090016',
    product: 'Intune / TPM Security',
    title: 'TPM keyset does not exist (Hardware attestation / BitLocker / WHfB failure)',
    plainMeaning: 'Windows TPM hardware state was cleared or firmware BIOS update reset the TPM storage key.',
    fixSteps: [
      'Confirm TPM 2.0 is active in BIOS and run tpm.msc / Initialize-Tpm.',
    ],
  },
  {
    code: '550 5.7.509',
    product: 'Exchange Online',
    title: 'DMARC p=reject failed — Sending domain has no valid SPF/DKIM alignment',
    plainMeaning: 'Third-party CRM/newsletter tool spoofed your domain without SPF include and DKIM signing.',
    fixSteps: [
      'Configure DKIM for every sender in your custom domain or use a dedicated subdomain (e.g. mail.company.com).',
    ],
  },
  {
    code: '550 5.1.10',
    product: 'Exchange Online',
    title: 'RESOLVER.ADR.RecipientNotFound — Recipient address does not exist',
    plainMeaning: 'Mailbox or alias was deleted, license was removed 30+ days ago, or accepted domain is set Authoritative incorrectly.',
    fixSteps: [
      'Check Get-Recipient user@domain.com in Exchange Online PowerShell.',
    ],
  },
  {
    code: '554 5.2.2',
    product: 'Exchange Online',
    title: 'Mailbox storage quota exceeded (100 GB Primary / Recoverable Items full)',
    plainMeaning: 'Recoverable Items filled to 100 GB under Litigation Hold without Auto-Expanding Archive enabled.',
    fixSteps: [
      'Enable Online Archive and Auto-Expanding Archive: Enable-Mailbox user -AutoExpandingArchive.',
    ],
  },
  {
    code: 'CAA2000B',
    product: 'Teams & OneDrive',
    title: 'Microsoft Teams / WAM Auth Broker token failure on Windows',
    plainMeaning: 'Web Account Manager (WAM) AAD.BrokerPlugin token cache became corrupted on Windows 11.',
    fixSteps: [
      'Clear %LocalAppData%\\Packages\\Microsoft.AAD.BrokerPlugin_* and sign back in.',
      'Exclude AAD Broker folder cleanup from roaming profile conflicts.',
    ],
  },
  {
    code: '0x8004de40',
    product: 'Teams & OneDrive',
    title: 'OneDrive cannot connect to Microsoft cloud (TLS 1.2 or Proxy SSL block)',
    plainMeaning: 'Legacy TLS 1.0/1.1 client stack or inline SSL inspection proxy interrupted OneDrive sync auth.',
    fixSteps: [
      'Enable TLS 1.2 + bypass SSL inspection on *.onedrive.com and *.sharepoint.com.',
    ],
  },
  {
    code: '0xC004F074',
    product: 'Windows & KMS',
    title: 'No Key Management Service (KMS) could be contacted for activation',
    plainMeaning: 'Device cannot reach corporate KMS _vlmcs._tcp SRV DNS record or lacks E3/E5 subscription activation.',
    fixSteps: [
      'Verify Windows Enterprise E3/E5 user license in Entra or check DNS SRV _vlmcs._tcp.',
    ],
  },
  {
    code: '0x8024402C',
    product: 'Windows Update / Intune',
    title: 'WU_E_PT_WINHTTP_NAME_NOT_RESOLVED — Windows Update / WUfB cannot resolve CDN',
    plainMeaning: 'Proxy/firewall blocked *.update.microsoft.com or Delivery Optimization endpoints.',
    fixSteps: [
      'Allow *.delivery.mp.microsoft.com & *.update.microsoft.com bypassing proxy auth.',
    ],
  },
  {
    code: 'AuthorizationFailed',
    product: 'Azure RBAC / ARM',
    title: 'Principal lacks Microsoft.Authorization/*/read or write RBAC assignment',
    plainMeaning: 'User/Managed Identity tried deploying or reading an Azure Resource without RBAC scope permission.',
    fixSteps: [
      'Assign least-privilege built-in RBAC role (e.g. Contributor on specific Resource Group, never Tenant Root Owner).',
    ],
  },
  {
    code: 'SubnetIsFull',
    product: 'Azure Networking',
    title: 'Selected Azure VNet subnet has insufficient available IP addresses',
    plainMeaning: 'Azure reserves 5 IPs per subnet (.0-.3 and broadcast); AKS/App Gateway/Private Endpoints exhausted remaining CIDR IPs.',
    fixSteps: [
      'Add a secondary address space or carve a /24 or /23 subnet using our CIDR Subnet Calculator.',
    ],
  },
];
