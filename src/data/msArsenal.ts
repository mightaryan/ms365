export interface AutomationRecipe {
  id: string;
  category:
    | 'Entra & Graph SDK'
    | 'Exchange & Mail'
    | 'Intune & Autopilot'
    | 'Teams & SharePoint'
    | 'Azure CLI & FinOps'
    | 'Sentinel & Defender KQL'
    | 'Copilot Prompts';
  title: string;
  purpose: string;
  language: 'PowerShell' | 'Azure CLI' | 'KQL' | 'Copilot Prompt';
  code: string;
  safetyNote: string;
}

export interface RbacRoleGuide {
  id: string;
  task: string;
  domain: 'Microsoft Entra ID' | 'Azure RBAC' | 'Exchange / M365';
  leastPrivilegeRole: string;
  avoidRole: string;
  reason: string;
}

export interface TriageFlow {
  id: string;
  symptom: string;
  product: string;
  severity: 'High' | 'Medium';
  steps: {
    check: string;
    expected: string;
    command?: string;
  }[];
}

export interface LicenseMatrixRow {
  feature: string;
  category: 'Productivity' | 'Identity & MDM' | 'Security & Compliance';
  basic: string;
  standard: string;
  premium: string;
  e3: string;
  e5: string;
}

export const AUTOMATION_VAULT: AutomationRecipe[] = [
  {
    id: 'rec-inactive-90d',
    category: 'Entra & Graph SDK',
    title: 'Find Inactive Licensed Users (No Sign-In for 90+ Days)',
    purpose: 'Reclaim unused M365 E3/E5 & Copilot licenses immediately to save 15–25% on tenant spend.',
    language: 'PowerShell',
    code: 'Connect-MgGraph -Scopes "User.Read.All","AuditLog.Read.All"\n$cutoff = (Get-Date).AddDays(-90).ToString("yyyy-MM-ddTHH:mm:ssZ")\nGet-MgUser -All -Property DisplayName,UserPrincipalName,AssignedLicenses,SignInActivity | Where-Object { $_.AssignedLicenses.Count -gt 0 -and $_.SignInActivity.LastSignInDateTime -lt $cutoff } | Select-Object DisplayName,UserPrincipalName',
    safetyNote: 'Read-only audit query; requires Entra ID P1/P2 for SignInActivity telemetry.',
  },
  {
    id: 'rec-ca-export',
    category: 'Entra & Graph SDK',
    title: 'Export All Conditional Access Policies to JSON Backup',
    purpose: 'Back up tenant Conditional Access rules before rolling out new Zero Trust policies.',
    language: 'PowerShell',
    code: 'Connect-MgGraph -Scopes "Policy.Read.All"\nGet-MgIdentityConditionalAccessPolicy -All | ConvertTo-Json -Depth 8 | Out-File "ca-backup-$(Get-Date -Format yyyyMMdd).json"',
    safetyNote: 'Run weekly in an automated CI/CD or Azure Automation runbook.',
  },
  {
    id: 'rec-pim-audit',
    category: 'Entra & Graph SDK',
    title: 'List Standing Global Administrators (Zero Trust Check)',
    purpose: 'Verify only 2 Break-Glass emergency accounts hold permanent Global Admin; everyone else uses PIM.',
    language: 'PowerShell',
    code: '$role = Get-MgDirectoryRole -Filter "displayName eq \'Global Administrator\'"\nGet-MgDirectoryRoleMember -DirectoryRoleId $role.Id | Select-Object Id, @{N="UPN";E={$_.AdditionalProperties.userPrincipalName}}',
    safetyNote: 'Target: <= 5 Global Admins total, with PIM Just-In-Time activation.',
  },
  {
    id: 'rec-exo-forwarding',
    category: 'Exchange & Mail',
    title: 'Audit All Mailboxes Forwarding Externally',
    purpose: 'Detect compromised accounts exfiltrating emails via Inbox Rules or ForwardingSmtpAddress.',
    language: 'PowerShell',
    code: 'Connect-ExchangeOnline -ShowBanner:$false\nGet-EXOMailbox -ResultSize Unlimited -Properties ForwardingSmtpAddress,DeliverToMailboxAndForward | Where-Object { $_.ForwardingSmtpAddress -ne $null } | Select-Object UserPrincipalName,ForwardingSmtpAddress,DeliverToMailboxAndForward',
    safetyNote: 'Also inspect Get-InboxRule per flagged user for hidden "Delete + Redirect" rules.',
  },
  {
    id: 'rec-exo-shared-sizes',
    category: 'Exchange & Mail',
    title: 'Top 20 Largest Mailboxes & Archive Quota Check',
    purpose: 'Prevent executive mailboxes hitting 50GB/100GB send-receive lockouts.',
    language: 'PowerShell',
    code: 'Get-EXOMailbox -ResultSize Unlimited | Get-EXOMailboxStatistics | Sort-Object TotalItemSize -Descending | Select-Object -First 20 DisplayName,ItemCount,TotalItemSize',
    safetyNote: 'Enable Auto-Expanding Archive on E3/E5 mailboxes above 85% quota.',
  },
  {
    id: 'rec-exo-dkim-all',
    category: 'Exchange & Mail',
    title: 'Verify DKIM Signing Status Across All Custom Domains',
    purpose: 'Ensure every accepted domain signs outbound mail with 2048-bit cryptographic DKIM keys.',
    language: 'PowerShell',
    code: 'Get-DkimSigningConfig | Select-Object Domain, Enabled, Status, Selector1CNAME, Selector2CNAME | Format-Table -AutoSize',
    safetyNote: 'Status should report Valid and Enabled = True.',
  },
  {
    id: 'rec-intune-bitlocker',
    category: 'Intune & Autopilot',
    title: 'Retrieve Intune BitLocker Recovery Keys via Graph',
    purpose: 'Helpdesk emergency lookup when a user hits a TPM BitLocker recovery screen after BIOS update.',
    language: 'PowerShell',
    code: 'Connect-MgGraph -Scopes "BitlockerKey.Read.All"\nGet-MgInformationProtectionBitlockerRecoveryKey -All | Select-Object Id, DeviceId, CreatedDateTime, VolumeType',
    safetyNote: 'Reading actual recovery key text triggers an Entra audit log entry automatically.',
  },
  {
    id: 'rec-intune-stale',
    category: 'Intune & Autopilot',
    title: 'Find Stale Intune Devices (Not Checked In for 60+ Days)',
    purpose: 'Keep compliance reporting accurate and remove lost/decommissioned laptops.',
    language: 'PowerShell',
    code: 'Connect-MgGraph -Scopes "DeviceManagementManagedDevices.Read.All"\n$cut = (Get-Date).AddDays(-60)\nGet-MgDeviceManagementManagedDevice -All | Where-Object { $_.LastSyncDateTime -lt $cut } | Select-Object DeviceName,OperatingSystem,UserPrincipalName,LastSyncDateTime',
    safetyNote: 'Verify against HR offboarding records before issuing remote Retire/Wipe.',
  },
  {
    id: 'rec-spo-anyone-links',
    category: 'Teams & SharePoint',
    title: 'List SharePoint Sites Allowing Anonymous "Anyone" Links',
    purpose: 'Lock down overshared sites before rolling out Microsoft 365 Copilot.',
    language: 'PowerShell',
    code: 'Connect-SPOService -Url "https://contoso-admin.sharepoint.com"\nGet-SPOSite -Limit All | Where-Object { $_.SharingCapability -eq "ExternalUserAndGuestSharing" } | Select-Object Url, Title, SharingCapability, SensitivityLabel',
    safetyNote: 'Switch confidential sites to ExistingExternalUserSharingOnly or Disabled.',
  },
  {
    id: 'rec-teams-orphaned',
    category: 'Teams & SharePoint',
    title: 'Detect Ownerless Microsoft Teams / M365 Groups',
    purpose: 'Find abandoned Teams missing an active owner so governance policies assign new sponsors.',
    language: 'PowerShell',
    code: 'Connect-MgGraph -Scopes "Group.Read.All"\nGet-MgGroup -Filter "resourceProvisioningOptions/Any(x:x eq \'Team\')" -All -ConsistencyLevel eventual -CountVariable c | ForEach-Object { $owners = Get-MgGroupOwner -GroupId $_.Id; if($owners.Count -eq 0){ $_.DisplayName } }',
    safetyNote: 'Pair with Entra Access Reviews to auto-archive inactive Teams.',
  },
  {
    id: 'rec-az-unattached-disks',
    category: 'Azure CLI & FinOps',
    title: 'Find Unattached Managed Disks Wasting Azure Spend',
    purpose: 'Deleted VMs leave behind Premium SSD disks billing every month — spot & clean them fast.',
    language: 'Azure CLI',
    code: 'az disk list --query "[?diskState==\'Unattached\'].{Name:name,RG:resourceGroup,SizeGB:diskSizeGb,SKU:sku.name}" -o table',
    safetyNote: 'Take a Snapshot or verify zero backup lock before deleting orphaned disks.',
  },
  {
    id: 'rec-az-unused-pips',
    category: 'Azure CLI & FinOps',
    title: 'Find Unassociated Public IP Addresses & Idle NICs',
    purpose: 'Eliminate monthly idle Standard Public IP charges and shrink attack surface.',
    language: 'Azure CLI',
    code: 'az network public-ip list --query "[?ipConfiguration==null].{Name:name,RG:resourceGroup,IP:ipAddress,SKU:sku.name}" -o table',
    safetyNote: 'Confirm IP is not whitelisted by an external partner before release.',
  },
  {
    id: 'rec-kql-impossible-travel',
    category: 'Sentinel & Defender KQL',
    title: 'Detect Impossible Travel / Multi-Country Sign-Ins',
    purpose: 'Catch stolen session cookies or VPN anomalies in Entra Sign-In Logs.',
    language: 'KQL',
    code: 'SigninLogs\n| where TimeGenerated > ago(24h) and ResultType == 0\n| summarize Countries=make_set(LocationDetails.countryOrRegion), IPs=make_set(IPAddress), Count=dcount(LocationDetails.countryOrRegion) by UserPrincipalName\n| where Count > 1',
    safetyNote: 'Exclude known corporate Zscaler/Prisma egress gateways.',
  },
  {
    id: 'rec-kql-mfa-fatigue',
    category: 'Sentinel & Defender KQL',
    title: 'Hunt MFA Fatigue / Prompt Bombing Attacks',
    purpose: 'Alert SOC immediately when a user rejects multiple MFA push prompts rapidly.',
    language: 'KQL',
    code: 'SigninLogs\n| where TimeGenerated > ago(4h) and ResultType in ("500121", "50074")\n| summarize FailedMFA=count(), IPs=make_set(IPAddress) by UserPrincipalName\n| where FailedMFA >= 5\n| sort by FailedMFA desc',
    safetyNote: 'Mitigation: Enforce Number Matching + Passwordless FIDO2.',
  },
  {
    id: 'rec-kql-oauth-consent',
    category: 'Sentinel & Defender KQL',
    title: 'Flag High-Risk OAuth App Consent Grants (Illicit Consent)',
    purpose: 'Spot attackers tricking users into approving Mail.Read or Files.ReadWrite.All enterprise apps.',
    language: 'KQL',
    code: 'AuditLogs\n| where TimeGenerated > ago(7d) and OperationName == "Consent to application"\n| extend AppName = tostring(TargetResources[0].displayName)\n| project TimeGenerated, InitiatedBy.user.userPrincipalName, AppName, Result',
    safetyNote: 'Set Entra User Consent Settings to "Require Admin Approval for all apps".',
  },
  {
    id: 'rec-cop-postmortem',
    category: 'Copilot Prompts',
    title: 'Copilot IT Incident Post-Mortem & Executive Summary',
    purpose: 'Turn messy Teams outage war-room chat into a crisp board-ready RCA document.',
    language: 'Copilot Prompt',
    code: 'Summarize this incident thread into: (1) Plain-English Customer Impact, (2) Root Cause Timeline in UTC, (3) Immediate Mitigation Taken, and (4) 3 Actionable Prevention Owners with Deadlines. Keep tone calm and executive-ready.',
    safetyNote: 'Use inside Microsoft Teams Copilot or Word with M365 Copilot Enterprise Data Protection.',
  },
  {
    id: 'rec-cop-finops',
    category: 'Copilot Prompts',
    title: 'Copilot Excel FinOps & License Optimization Prompt',
    purpose: 'Analyze exported Azure Cost Management or M365 license CSVs inside Excel in seconds.',
    language: 'Copilot Prompt',
    code: 'Identify the top 5 departments with unused M365 E5 or Copilot seats over 90 days, calculate annualized savings if reclaimed or downgraded to E3/Business Premium, and build a pivot summary table sorted by monthly savings.',
    safetyNote: 'Verify inactive status against shared/service mailbox exemptions.',
  },
];

export const RBAC_LEAST_PRIVILEGE_MAP: RbacRoleGuide[] = [
  {
    id: 'rbac-lic',
    task: 'Assign or remove Microsoft 365 user licenses & manage groups',
    domain: 'Microsoft Entra ID',
    leastPrivilegeRole: 'License Administrator + User Administrator',
    avoidRole: 'Global Administrator',
    reason: 'Grants zero access to security policies, billing cards, or mailboxes.',
  },
  {
    id: 'rbac-helpdesk',
    task: 'Reset employee passwords & view Sign-In health logs',
    domain: 'Microsoft Entra ID',
    leastPrivilegeRole: 'Helpdesk Administrator',
    avoidRole: 'Global Administrator / Privileged Auth Admin',
    reason: 'Cannot reset passwords of Global Admins or modify Conditional Access.',
  },
  {
    id: 'rbac-kv',
    task: 'App Service / AKS reads secrets from Azure Key Vault',
    domain: 'Azure RBAC',
    leastPrivilegeRole: 'Key Vault Secrets User',
    avoidRole: 'Contributor / Key Vault Administrator',
    reason: 'Read-only data plane access; cannot delete Key Vault or overwrite certificates.',
  },
  {
    id: 'rbac-blob',
    task: 'Application uploads/reads files in Azure Blob Storage via Entra ID',
    domain: 'Azure RBAC',
    leastPrivilegeRole: 'Storage Blob Data Contributor',
    avoidRole: 'Storage Account Owner / Access Keys',
    reason: 'Allows blob read/write via OAuth2 without giving control-plane delete rights.',
  },
  {
    id: 'rbac-intune',
    task: 'Enroll laptops, push Intune apps & retrieve BitLocker keys',
    domain: 'Microsoft Entra ID',
    leastPrivilegeRole: 'Intune Administrator',
    avoidRole: 'Global Administrator',
    reason: 'Scoped exclusively to endpoint management and Autopilot profiles.',
  },
  {
    id: 'rbac-exo',
    task: 'Run Exchange Message Trace, manage Shared Mailboxes & DKIM',
    domain: 'Exchange / M365',
    leastPrivilegeRole: 'Exchange Administrator',
    avoidRole: 'Global Administrator',
    reason: 'Full Exchange control plane without touching Entra Identity or Azure billing.',
  },
  {
    id: 'rbac-sec',
    task: 'Investigate Defender XDR alerts & Sentinel incidents (Read + Triage)',
    domain: 'Microsoft Entra ID',
    leastPrivilegeRole: 'Security Operator / Microsoft Sentinel Responder',
    avoidRole: 'Security Administrator / Global Admin',
    reason: 'Can triage & isolate alerts without weakening global tenant security settings.',
  },
  {
    id: 'rbac-finops',
    task: 'View Azure monthly bills, budgets & Azure Advisor cost savings',
    domain: 'Azure RBAC',
    leastPrivilegeRole: 'Cost Management Reader',
    avoidRole: 'Subscription Owner / Contributor',
    reason: 'Complete visibility into spending and reservations with zero resource write permission.',
  },
];

export const TRIAGE_FLOWS: TriageFlow[] = [
  {
    id: 'triage-signin',
    symptom: 'User Blocked Signing In (MFA / Conditional Access Error)',
    product: 'Microsoft Entra ID',
    severity: 'High',
    steps: [
      {
        check: '1. Inspect Entra Sign-in Logs for the exact AADSTS error code & Conditional Access tab.',
        expected: 'Identifies whether block came from Unmanaged Device, Legacy Auth, or Risky Sign-In.',
        command: 'Get-MgAuditLogSignIn -Filter "userPrincipalName eq \'user@domain.com\'" -Top 5 | Select-Object CreatedDateTime, AppDisplayName, Status',
      },
      {
        check: '2. Verify Intune Device Compliance state if policy requires Compliant Device.',
        expected: 'Device shows Compliant = True and BitLocker/OS versions meet policy.',
      },
      {
        check: '3. Check if MFA registration is stuck or user got a new phone.',
        expected: 'Require Re-register Multifactor Authentication in Entra > User > Authentication methods.',
      },
    ],
  },
  {
    id: 'triage-mail-bounce',
    symptom: 'Outbound Emails Bouncing with 550 5.7.1 or Landing in Spam',
    product: 'Exchange Online',
    severity: 'High',
    steps: [
      {
        check: '1. Run Live DNS Audit on our IT Tools Hub for MX, SPF, DKIM & DMARC.',
        expected: 'SPF contains include:spf.protection.outlook.com and DKIM selector1/2 CNAMEs resolve.',
        command: 'Get-DkimSigningConfig -Identity domain.com | Format-List Enabled, Status',
      },
      {
        check: '2. Check Microsoft 365 Defender > Restricted Entities for compromised user block.',
        expected: 'User is not blocked for bulk spam burst (reset password + revoke sessions if listed).',
      },
      {
        check: '3. Inspect Exchange Message Trace for transport rule or connector drops.',
        expected: 'Delivery status shows Delivered or specific remote SMTP rejection code.',
      },
    ],
  },
  {
    id: 'triage-autopilot',
    symptom: 'Windows Autopilot Laptop Stuck on Enrollment Status Page (ESP)',
    product: 'Microsoft Intune',
    severity: 'Medium',
    steps: [
      {
        check: '1. Press Shift + F10 during OOBE to open Command Prompt / Diagnostics.',
        expected: 'Capture logs without wiping device prematurely.',
        command: 'mdmdiagnosticstool.exe -area Autopilot;TPM -cab C:\\AutopilotLogs.cab',
      },
      {
        check: '2. Verify Hybrid AD Join vs Cloud-Native Entra ID Join line-of-sight.',
        expected: 'Never mix MSI LOB apps and Win32 apps inside the same blocking ESP phase!',
      },
      {
        check: '3. Confirm TPM 2.0 is enabled in BIOS and system clock is accurate.',
        expected: 'Hardware attestation passes cleanly within 15 minutes.',
      },
    ],
  },
  {
    id: 'triage-copilot-missing',
    symptom: 'Microsoft 365 Copilot Missing in Word / Excel / Teams or Not Citing Files',
    product: 'Microsoft 365 Copilot',
    severity: 'Medium',
    steps: [
      {
        check: '1. Verify user has BOTH an eligible base plan (E3/E5/BusPrem) AND Copilot add-on license.',
        expected: 'License sync propagates within 1–4 hours; click File > Account > Update License in Word.',
      },
      {
        check: '2. Ensure Microsoft 365 Apps are on Current Channel or Monthly Enterprise Channel.',
        expected: 'Semi-Annual Enterprise Channel does not ship latest Copilot ribbon experiences.',
      },
      {
        check: '3. Confirm Connected Experiences & SharePoint site indexing are enabled.',
        expected: 'Newly migrated libraries finish semantic indexing within 4 hours.',
      },
    ],
  },
];

export const LICENSE_MATRIX: LicenseMatrixRow[] = [
  { feature: 'Max Users Allowed', category: 'Productivity', basic: '300', standard: '300', premium: '300', e3: 'Unlimited', e5: 'Unlimited' },
  { feature: 'Desktop Office Apps (Word, Excel, PPT)', category: 'Productivity', basic: 'Web/Mobile Only', standard: 'Included', premium: 'Included', e3: 'Included', e5: 'Included' },
  { feature: 'Exchange Online Mailbox Quota', category: 'Productivity', basic: '50 GB', standard: '50 GB', premium: '50 GB', e3: '100 GB', e5: '100 GB + Archive' },
  { feature: 'OneDrive Storage per User', category: 'Productivity', basic: '1 TB', standard: '1 TB', premium: '1 TB', e3: '1–5 TB+', e5: '1–5 TB+' },
  { feature: 'Entra ID Conditional Access (P1)', category: 'Identity & MDM', basic: 'No', standard: 'No', premium: 'Included', e3: 'Included', e5: 'Included (P2)' },
  { feature: 'Entra ID P2 (Risk-Based Auth & PIM)', category: 'Identity & MDM', basic: 'No', standard: 'No', premium: 'Add-on', e3: 'Add-on', e5: 'Included' },
  { feature: 'Microsoft Intune MDM & Autopilot', category: 'Identity & MDM', basic: 'No', standard: 'No', premium: 'Included', e3: 'Included', e5: 'Included' },
  { feature: 'Windows 11 Enterprise Rights', category: 'Identity & MDM', basic: 'No', standard: 'No', premium: 'Win 11 Business', e3: 'Win 11 E3', e5: 'Win 11 E5' },
  { feature: 'Defender for Office 365 (Safe Links)', category: 'Security & Compliance', basic: 'No', standard: 'No', premium: 'Plan 1', e3: 'Add-on', e5: 'Plan 2' },
  { feature: 'Defender for Endpoint EDR', category: 'Security & Compliance', basic: 'No', standard: 'No', premium: 'Defender Business', e3: 'Plan 1', e5: 'Plan 2 (Full XDR)' },
  { feature: 'Microsoft Purview DLP & Auto-Labeling', category: 'Security & Compliance', basic: 'Manual', standard: 'Manual', premium: 'Basic DLP', e3: 'Endpoint/M365 DLP', e5: 'Auto-Label + Insider Risk' },
  { feature: 'Power BI Pro Analytics', category: 'Productivity', basic: 'Free', standard: 'Free', premium: 'Free', e3: 'Add-on', e5: 'Included' },
  { feature: 'Teams Phone & Audio Conferencing', category: 'Productivity', basic: 'Add-on', standard: 'Add-on', premium: 'Add-on', e3: 'Audio Conf', e5: 'Full Teams Phone' },
  { feature: 'M365 Copilot Add-On Eligibility', category: 'Productivity', basic: 'No', standard: 'Eligible', premium: 'Eligible', e3: 'Eligible', e5: 'Eligible' },
  { feature: 'Windows LAPS & BitLocker Escrow', category: 'Identity & MDM', basic: 'No', standard: 'No', premium: 'Included', e3: 'Included', e5: 'Included' },
  { feature: 'Intune Remote Help & Cloud PKI', category: 'Identity & MDM', basic: 'No', standard: 'No', premium: 'Suite Add-on', e3: 'Suite Add-on', e5: 'Suite Add-on' },
  { feature: 'Defender for Identity & Cloud Apps', category: 'Security & Compliance', basic: 'No', standard: 'No', premium: 'Add-on', e3: 'E5 Sec Add-on', e5: 'Included' },
  { feature: 'Customer Lockbox & eDiscovery Prem.', category: 'Security & Compliance', basic: 'No', standard: 'No', premium: 'No', e3: 'E5 Comp Add-on', e5: 'Included' },
  { feature: 'Standard Unified Audit Log Retention', category: 'Security & Compliance', basic: '180 Days', standard: '180 Days', premium: '180 Days', e3: '180 Days', e5: '365 Days' },
  { feature: 'DSPM for AI Prompt Auditing', category: 'Security & Compliance', basic: 'No', standard: 'Basic', premium: 'Included', e3: 'Included', e5: 'Full Adaptive' },
  { feature: 'Azure Virtual Desktop (AVD) Rights', category: 'Identity & MDM', basic: 'No', standard: 'No', premium: 'Included', e3: 'Included', e5: 'Included' },
];
