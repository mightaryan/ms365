import { FUNDAMENTAL_AND_ASSOCIATE_3D_LESSONS } from './academy3dExtended';
import {
  CERT_STUDY_TRACKS,
  EXTRA_CERT_BLUEPRINTS,
  MORE_3D_LESSONS,
  TECH_PRACTICE_DRILLS,
  type StudyRoadmapTrack,
  type TechPracticeDrill,
} from './academy3dMore';

export { CERT_STUDY_TRACKS, TECH_PRACTICE_DRILLS };
export type { StudyRoadmapTrack, TechPracticeDrill };

export interface CertBlueprint {
  code: string;
  title: string;
  level: 'Fundamentals' | 'Associate' | 'Expert';
  roleFocus: string;
  whatToGet: string;
  howToGet: string[];
  whatToStudy: { domain: string; weight: string; topics: string }[];
  examDetails: {
    duration: string;
    passingScore: string;
    cost: string;
    renewal: string;
  };
  officialUrl: string;
}

export interface LessonNode3D {
  id: string;
  label: string;
  subtitle: string;
  position: [number, number, number];
  color: string;
  shape: 'box' | 'octahedron' | 'cylinder' | 'torus' | 'sphere';
  layer?: number;
  explanation: string;
  whenToUse?: string;
  cliTip?: string;
}

export interface LessonEdge3D {
  from: string;
  to: string;
  color: string;
  failover?: boolean;
}

export interface LessonStep3D {
  stepNumber: number;
  title: string;
  crispSummary: string;
  meaningPlain: string;
  examTip: string;
  highlightNodes: string[];
}

export interface Academy3DLesson {
  id: string;
  certTag: string;
  certCode: string;
  trackLevel: 'Fundamentals' | 'Associate' | 'Expert';
  title: string;
  duration: string;
  difficulty: string;
  tldr: string;
  nodes: LessonNode3D[];
  edges: LessonEdge3D[];
  steps: LessonStep3D[];
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const CERT_BLUEPRINTS: CertBlueprint[] = [
  {
    code: 'AZ-900',
    title: 'Microsoft Certified: Azure Fundamentals',
    level: 'Fundamentals',
    roleFocus: 'Cloud Concepts, Shared Responsibility, Core Azure Services & Governance',
    whatToGet: 'No prerequisites required — pass Exam AZ-900 (ideal starting point for everyone entering Azure).',
    howToGet: [
      'Step 1: Learn Cloud Models (Public, Private, Hybrid) and IaaS vs PaaS vs SaaS in the 3D Labs.',
      'Step 2: Understand Regions, Availability Zones, and Azure Cost/Policy tools.',
      'Step 3: Pass AZ-900 (45 minutes, ~40–60 questions, never expires!).',
    ],
    whatToStudy: [
      { domain: 'Describe Cloud Concepts', weight: '25–30%', topics: 'Shared Responsibility, CapEx vs OpEx, Consumption model, IaaS/PaaS/SaaS' },
      { domain: 'Describe Azure Architecture & Services', weight: '35–40%', topics: 'Regions, Availability Zones, VMs, Containers, VNets, Storage, Entra ID' },
      { domain: 'Describe Azure Management & Governance', weight: '30–35%', topics: 'Pricing Calculator, TCO, Azure Policy, Resource Locks, Azure Advisor' },
    ],
    examDetails: { duration: '45 minutes', passingScore: '700 / 1000', cost: '$99 USD', renewal: 'Never expires' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/',
  },
  {
    code: 'MS-900',
    title: 'Microsoft 365 Certified: Fundamentals',
    level: 'Fundamentals',
    roleFocus: 'Microsoft 365 SaaS Apps, Copilot, Security, Compliance & Licensing',
    whatToGet: 'No prerequisites required — pass Exam MS-900.',
    howToGet: [
      'Step 1: Understand Cloud Adoption & Microsoft 365 Productivity (Teams, Exchange, SharePoint, Copilot).',
      'Step 2: Learn Zero Trust basics, Microsoft Purview compliance, and M365 license tiers.',
      'Step 3: Pass MS-900 (never expires).',
    ],
    whatToStudy: [
      { domain: 'Describe Cloud Concepts & M365 Solutions', weight: '35–40%', topics: 'Teams, Viva, Copilot, Windows 365 Cloud PC, Exchange & SharePoint' },
      { domain: 'Describe Security & Compliance in M365', weight: '30–35%', topics: 'Zero Trust, Defender XDR, Entra ID, Purview Sensitivity Labels & DLP' },
      { domain: 'Describe Microsoft 365 Pricing, Licensing & Support', weight: '25–30%', topics: 'Business Basic/Standard/Premium vs Enterprise E3/E5, SLA & Billing' },
    ],
    examDetails: { duration: '45 minutes', passingScore: '700 / 1000', cost: '$99 USD', renewal: 'Never expires' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/microsoft-365-fundamentals/',
  },
  {
    code: 'SC-900',
    title: 'Microsoft Security, Compliance, and Identity Fundamentals',
    level: 'Fundamentals',
    roleFocus: 'Zero Trust, Entra ID, Defender XDR & Microsoft Purview Foundations',
    whatToGet: 'No prerequisites — pass Exam SC-900.',
    howToGet: [
      'Step 1: Master Zero Trust 3 principles & Defense-in-Depth layers in our 3D Security Ring lab.',
      'Step 2: Learn Microsoft Entra ID auth, Defender XDR, Sentinel SIEM, and Purview basics.',
      'Step 3: Pass SC-900.',
    ],
    whatToStudy: [
      { domain: 'Security, Compliance & Identity Concepts', weight: '10–15%', topics: 'Zero Trust, Shared Responsibility, Defense-in-Depth, Encryption' },
      { domain: 'Microsoft Entra Capabilities', weight: '25–30%', topics: 'Authentication, MFA, Conditional Access, RBAC, Identity Protection' },
      { domain: 'Microsoft Security & Compliance Solutions', weight: '55–65%', topics: 'Defender for Cloud, Sentinel SIEM/SOAR, Purview Insider Risk & eDiscovery' },
    ],
    examDetails: { duration: '45 minutes', passingScore: '700 / 1000', cost: '$99 USD', renewal: 'Never expires' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/security-compliance-and-identity-fundamentals/',
  },
  {
    code: 'AI-900',
    title: 'Microsoft Certified: Azure AI Fundamentals',
    level: 'Fundamentals',
    roleFocus: 'Generative AI, Azure OpenAI, Machine Learning, Vision & NLP',
    whatToGet: 'No prerequisites — pass Exam AI-900.',
    howToGet: [
      'Step 1: Learn how Prompts, Embeddings, Vector Search & RAG work in our 3D AI Pipeline Lab.',
      'Step 2: Review Responsible AI principles (Fairness, Privacy, Transparency, Accountability).',
      'Step 3: Pass AI-900.',
    ],
    whatToStudy: [
      { domain: 'AI Workloads & Responsible AI', weight: '15–20%', topics: '6 Responsible AI Principles, Anomaly Detection, Predictive Analytics' },
      { domain: 'Machine Learning & Computer Vision', weight: '30–40%', topics: 'Regression/Classification/Clustering, OCR, Face & Object Detection' },
      { domain: 'NLP & Generative AI on Azure', weight: '35–45%', topics: 'Azure OpenAI, LLMs, Prompt Engineering, Grounding & Content Safety' },
    ],
    examDetails: { duration: '45 minutes', passingScore: '700 / 1000', cost: '$99 USD', renewal: 'Never expires' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-fundamentals/',
  },
  {
    code: 'AZ-104',
    title: 'Microsoft Certified: Azure Administrator Associate',
    level: 'Associate',
    roleFocus: 'Hands-on Azure Identity, Storage, Compute, Networking & Monitoring (Required for AZ-305)',
    whatToGet: 'No prerequisite exam — pass AZ-104 directly. Mandatory prerequisite for AZ-305 Expert!',
    howToGet: [
      'Step 1: Practice creating Subnets, NSGs, Load Balancers, Storage accounts & RBAC roles in 3D.',
      'Step 2: Run Azure CLI (`az`) & Az PowerShell labs for VMs, App Service, and AKS.',
      'Step 3: Pass AZ-104 (100 minutes, open-book Microsoft Learn reference available).',
    ],
    whatToStudy: [
      { domain: 'Manage Azure Identities & Governance', weight: '20–25%', topics: 'Entra users/groups, RBAC custom roles, Azure Policy, Subscriptions' },
      { domain: 'Implement & Manage Storage', weight: '15–20%', topics: 'SAS tokens, Azure Files, AzCopy, LRS/ZRS/GRS, Lifecycle rules' },
      { domain: 'Deploy & Manage Compute & Virtual Networking', weight: '40–50%', topics: 'VMs, VMSS, App Service, Containers, VNet Peering, NSGs, Load Balancer' },
      { domain: 'Monitor & Maintain Azure Resources', weight: '10–15%', topics: 'Azure Monitor Alerts, Log Analytics KQL, Azure Backup' },
    ],
    examDetails: { duration: '100 minutes', passingScore: '700 / 1000', cost: '$165 USD', renewal: 'Free annual renewal' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/',
  },
  {
    code: 'MD-102',
    title: 'Microsoft 365 Certified: Endpoint Administrator Associate',
    level: 'Associate',
    roleFocus: 'Microsoft Intune MDM, Windows Autopilot, Defender for Endpoint & App Deployment',
    whatToGet: 'No prerequisites — pass Exam MD-102 (qualifies toward MS-102 Expert).',
    howToGet: [
      'Step 1: Master Windows Autopilot enrollment profiles & ESP in our 3D Endpoint Lab.',
      'Step 2: Practice Intune Compliance Policies, BitLocker, Windows LAPS & Win32 packaging.',
      'Step 3: Pass MD-102.',
    ],
    whatToStudy: [
      { domain: 'Prepare & Deploy Devices (Autopilot)', weight: '25–30%', topics: 'Hardware hash, OOBE profiles, Entra Join vs Hybrid Join, Autopatch' },
      { domain: 'Manage Devices & Compliance', weight: '35–40%', topics: 'Configuration profiles, Compliance policies, Conditional Access, LAPS' },
      { domain: 'Manage Endpoint Security & Apps', weight: '30–35%', topics: 'Defender for Endpoint, ASR rules, BitLocker, Win32 & M365 Apps' },
    ],
    examDetails: { duration: '100 minutes', passingScore: '700 / 1000', cost: '$165 USD', renewal: 'Free annual renewal' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/modern-desktop/',
  },
  {
    code: 'SC-300',
    title: 'Microsoft Certified: Identity and Access Administrator Associate',
    level: 'Associate',
    roleFocus: 'Entra ID, OAuth2/OIDC/SAML SSO, Conditional Access, PIM & Identity Governance',
    whatToGet: 'No prerequisites — pass Exam SC-300 (qualifies toward MS-102 & SC-100 Expert).',
    howToGet: [
      'Step 1: Master OAuth2/OIDC token flows & MFA in the 3D Identity Lab.',
      'Step 2: Configure App Registrations, B2B/B2C, Entitlement Management, and PIM.',
      'Step 3: Pass SC-300.',
    ],
    whatToStudy: [
      { domain: 'Implement Identity Management Solution', weight: '25–30%', topics: 'Entra Connect Cloud Sync, Custom domains, B2B guest lifecycle' },
      { domain: 'Authentication & Access Management', weight: '30–35%', topics: 'FIDO2, WHfB, Conditional Access, Global Secure Access' },
      { domain: 'Access Management for Apps & Governance', weight: '35–40%', topics: 'Enterprise Apps SSO, App Registrations, Access Reviews, PIM' },
    ],
    examDetails: { duration: '100 minutes', passingScore: '700 / 1000', cost: '$165 USD', renewal: 'Free annual renewal' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/identity-and-access-administrator/',
  },
  {
    code: 'AZ-305',
    title: 'Microsoft Certified: Azure Solutions Architect Expert',
    level: 'Expert',
    roleFocus: 'Designing Cloud & Hybrid Infrastructure, Identity, Data & Business Continuity',
    whatToGet:
      'Requires active AZ-104 (Azure Administrator Associate) certification AND passing Exam AZ-305.',
    howToGet: [
      'Step 1: Hold active AZ-104 Associate certification.',
      'Step 2: Master all Expert + Associate 3D Architecture Labs (Hub-Spoke, Multi-Region HA, AKS, Storage, Hybrid Arc).',
      'Step 3: Practice SLA math in our Composite SLA Simulator & pass AZ-305.',
    ],
    whatToStudy: [
      { domain: 'Design Identity, Governance & Monitoring', weight: '25–30%', topics: 'Management Groups, Azure Policy, Entra Conditional Access, Log Analytics' },
      { domain: 'Design Data Storage Solutions', weight: '20–25%', topics: 'Azure SQL vs Cosmos DB, Blob Tiers, LRS/ZRS/GRS/RA-GRS, Data Factory' },
      { domain: 'Design Business Continuity Solutions', weight: '15–20%', topics: 'Backup vs Azure Site Recovery, Multi-region Active-Active, Front Door' },
      { domain: 'Design Infrastructure Solutions', weight: '30–35%', topics: 'AKS vs Container Apps, Hub-Spoke VNet, ExpressRoute, Private Link' },
    ],
    examDetails: { duration: '120 minutes', passingScore: '700 / 1000', cost: '$165 USD', renewal: 'Free annual renewal' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-solutions-architect/',
  },
  {
    code: 'MS-102',
    title: 'Microsoft 365 Certified: Administrator Expert',
    level: 'Expert',
    roleFocus: 'M365 Tenant Management, Entra Identity, Defender XDR & Purview Compliance',
    whatToGet:
      'Requires one Associate prerequisite (MD-102, SC-300, MS-700, or SC-400) PLUS Exam MS-102.',
    howToGet: [
      'Step 1: Pass MD-102 or SC-300 associate certification.',
      'Step 2: Complete our Tenant Setup Studio + MS-102 3D Governance Lab.',
      'Step 3: Master Microsoft Graph PowerShell migrations and pass MS-102.',
    ],
    whatToStudy: [
      { domain: 'Deploy & Manage a Microsoft 365 Tenant', weight: '25–30%', topics: 'DNS/Domains, Tenant Health, M365 Lighthouse, Microsoft Graph PowerShell' },
      { domain: 'Implement Identity & Access Management', weight: '25–30%', topics: 'Entra Connect cloud sync, SSPR, Conditional Access, PIM, Guest B2B' },
      { domain: 'Manage Security & Compliance (Defender & Purview)', weight: '40–50%', topics: 'Defender for Office 365, Sensitivity Labels, Purview DLP, eDiscovery' },
    ],
    examDetails: { duration: '120 minutes', passingScore: '700 / 1000', cost: '$165 USD', renewal: 'Free annual renewal' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/m365-administrator-expert/',
  },
  {
    code: 'SC-100',
    title: 'Microsoft Certified: Cybersecurity Architect Expert',
    level: 'Expert',
    roleFocus: 'End-to-End Zero Trust, Cloud Security Posture, Sentinel SIEM & Hybrid SecOps',
    whatToGet: 'Requires AZ-500, SC-200, SC-300, or MS-500 prerequisite PLUS Exam SC-100.',
    howToGet: [
      'Step 1: Complete SC-200 / SC-300 / AZ-500 associate cert.',
      'Step 2: Master Ransomware Attack Disruption, Sentinel SOAR & MCRA in our 3D SecOps Labs.',
      'Step 3: Pass SC-100 case studies.',
    ],
    whatToStudy: [
      { domain: 'Design Zero Trust Strategy & Architecture', weight: '30–35%', topics: 'Verify explicitly, least privilege, assume breach, micro-segmentation' },
      { domain: 'Evaluate GRC & Security Operations', weight: '20–25%', topics: 'Microsoft Sentinel, Defender XDR, compliance benchmarks' },
      { domain: 'Design Security for Infrastructure & Data', weight: '40–45%', topics: 'Private Link, Key Vault HSM, Defender for Cloud CSPM, Purview' },
    ],
    examDetails: { duration: '120 minutes', passingScore: '700 / 1000', cost: '$165 USD', renewal: 'Free annual renewal' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/cybersecurity-architect-expert/',
  },
  {
    code: 'AI-102',
    title: 'Microsoft Certified: Azure AI Engineer Associate',
    level: 'Associate',
    roleFocus: 'Azure AI Foundry, Azure OpenAI RAG Architectures, Vision & Speech',
    whatToGet: 'No prerequisite exam — pass Exam AI-102 directly.',
    howToGet: [
      'Step 1: Learn Python/C# SDKs & Private Endpoint RAG pipelines in our 3D AI Foundry Lab.',
      'Step 2: Practice Content Safety filters, AI Search semantic ranking & Document Intelligence.',
      'Step 3: Pass AI-102.',
    ],
    whatToStudy: [
      { domain: 'Plan & Manage Azure AI Solutions', weight: '15–20%', topics: 'Responsible AI, Content Safety, Private Link & Managed Identity auth' },
      { domain: 'Implement Generative AI & RAG', weight: '25–30%', topics: 'Azure OpenAI, prompt engineering, Azure AI Search semantic ranker' },
      { domain: 'Vision, NLP & Document Intelligence', weight: '50–55%', topics: 'OCR Form Recognizer, Vision Studio, Translator, Speech' },
    ],
    examDetails: { duration: '100 minutes', passingScore: '700 / 1000', cost: '$165 USD', renewal: 'Free annual renewal' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-engineer/',
  },
  {
    code: 'AZ-400',
    title: 'Microsoft Certified: DevOps Engineer Expert',
    level: 'Expert',
    roleFocus: 'GitHub Actions, Azure DevOps, Bicep/Terraform IaC & Zero-Secret OIDC CI/CD',
    whatToGet: 'Requires AZ-104 (Azure Admin) OR AZ-204 (Azure Developer) PLUS Exam AZ-400.',
    howToGet: [
      'Step 1: Hold AZ-104 or AZ-204.',
      'Step 2: Master OIDC Federated Credentials, Blue-Green/Canary rollouts & GitHub Advanced Security in 3D.',
      'Step 3: Pass AZ-400.',
    ],
    whatToStudy: [
      { domain: 'Configure Processes, Source Control & CI/CD', weight: '45–55%', topics: 'GitHub Actions, Azure Pipelines, OIDC Federated Auth, Container Builds' },
      { domain: 'Design Security & Compliance (DevSecOps)', weight: '20–25%', topics: 'Secret scanning, Dependabot, Key Vault integration, SBOM' },
      { domain: 'Implement Instrumentation & SRE Feedback', weight: '15–20%', topics: 'Application Insights, OpenTelemetry, Feature Flags, DORA metrics' },
    ],
    examDetails: { duration: '120 minutes', passingScore: '700 / 1000', cost: '$165 USD', renewal: 'Free annual renewal' },
    officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/',
  },
  ...EXTRA_CERT_BLUEPRINTS,
];

const EXPERT_AND_CORE_3D_LESSONS: Academy3DLesson[] = [
  {
    id: 'hub-spoke',
    certTag: 'AZ-305 • Networking',
    certCode: 'AZ-305',
    trackLevel: 'Expert',
    title: 'Hub-and-Spoke VNet & ExpressRoute',
    duration: '4 min 3D Lab',
    difficulty: 'Architect Core',
    tldr: 'Centralize firewalls, DNS, and on-premises ExpressRoute links inside one Hub VNet while isolating workloads in peered Spoke VNets.',
    nodes: [
      {
        id: 'onprem',
        label: 'On-Premises DC',
        subtitle: 'Corporate Router & AD',
        position: [-4.6, 0, 0],
        color: '#64748b',
        shape: 'box',
        layer: 0,
        explanation: 'Your corporate headquarters or private data center connecting privately into Azure without traversing the public internet.',
        whenToUse: 'Hybrid workloads requiring AD DS line-of-sight or gradual cloud migration.',
        cliTip: 'az network local-gateway create -g HybridRG -n OnPremGW --gateway-ip-address 203.0.113.10',
      },
      {
        id: 'exproute',
        label: 'ExpressRoute',
        subtitle: 'Dedicated Private Fiber',
        position: [-2.2, 0.7, 0.8],
        color: '#0284c7',
        shape: 'cylinder',
        layer: 1,
        explanation: 'ExpressRoute provides predictable low-latency, SLA-backed Layer 3 private connectivity (up to 100 Gbps) via a connectivity provider.',
        whenToUse: 'High throughput (>1.25 Gbps), low jitter, or regulated private traffic.',
        cliTip: 'az network express-route list -o table',
      },
      {
        id: 'hub',
        label: 'Hub VNet + Firewall',
        subtitle: 'Central Security Inspection',
        position: [0.2, 0.2, 0],
        color: '#10b981',
        shape: 'octahedron',
        layer: 2,
        explanation: 'The single shared Hub hosts Azure Firewall, Bastion, VPN/ExpressRoute Gateways, and Azure DNS Private Resolver.',
        whenToUse: 'Centralized egress inspection & shared services across 2–50 spokes.',
        cliTip: 'az network firewall list -o table',
      },
      {
        id: 'spoke-prod',
        label: 'Spoke 1: Production',
        subtitle: 'App Tier & SQL Private Link',
        position: [3.6, 1.5, -1.2],
        color: '#059669',
        shape: 'box',
        layer: 1,
        explanation: 'Production workloads live in an isolated VNet peered to the Hub. User-Defined Routes (UDR) force 0.0.0.0/0 traffic through Hub Firewall.',
        whenToUse: 'Isolating critical production tiers from dev/test.',
        cliTip: 'az network vnet peering create --name Spoke1ToHub --allow-forwarded-traffic --use-remote-gateways',
      },
      {
        id: 'spoke-dev',
        label: 'Spoke 2: Dev / AI',
        subtitle: 'Non-Prod & Sandbox',
        position: [3.6, -1.4, 1.2],
        color: '#14b8a6',
        shape: 'box',
        layer: 0,
        explanation: 'Spokes cannot talk directly to each other unless routed via Hub Firewall — enforcing micro-segmentation & clean blast-radius isolation.',
        whenToUse: 'Sandboxes, Dev/Test, and isolated AI experiments.',
      },
    ],
    edges: [
      { from: 'onprem', to: 'exproute', color: '#38bdf8' },
      { from: 'exproute', to: 'hub', color: '#0284c7' },
      { from: 'hub', to: 'spoke-prod', color: '#10b981' },
      { from: 'hub', to: 'spoke-dev', color: '#2dd4bf' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Private Hybrid Entry via ExpressRoute',
        crispSummary: 'On-premises traffic enters Azure over a private ExpressRoute circuit rather than the public internet.',
        meaningPlain: 'Think of ExpressRoute as a private underground highway directly linking your office network to Microsoft’s nearest edge peering location.',
        examTip: 'AZ-305 Tip: Choose ExpressRoute over Site-to-Site VPN when the question mentions predictable low latency, high throughput (>1.25 Gbps), or strict regulatory traffic isolation.',
        highlightNodes: ['onprem', 'exproute'],
      },
      {
        stepNumber: 2,
        title: 'Centralized Inspection in the Hub VNet',
        crispSummary: 'Every packet lands in the Hub GatewaySubnet and routes through Azure Firewall.',
        meaningPlain: 'Instead of paying for 10 firewalls across 10 subscriptions, you place ONE enterprise Azure Firewall in the Hub to inspect all north-south and east-west traffic.',
        examTip: 'AZ-305 Tip: Enable "Use remote gateways" on Spokes and "Allow gateway transit" on the Hub so Spokes share the Hub ExpressRoute Gateway.',
        highlightNodes: ['exproute', 'hub'],
      },
      {
        stepNumber: 3,
        title: 'Zero-Cost Cross-Traffic Prevention',
        crispSummary: 'VNet Peering is non-transitive: Spoke 1 cannot bypass the Hub to hit Spoke 2.',
        meaningPlain: 'Spokes only talk to the Hub by default. If Prod needs Dev, a User-Defined Route (0.0.0.0/0 -> Firewall Private IP) forces inspection first.',
        examTip: 'AZ-305 Tip: If you have 50+ spokes across multiple global regions, recommend Azure Virtual WAN instead of manual Hub-Spoke peering.',
        highlightNodes: ['hub', 'spoke-prod', 'spoke-dev'],
      },
      {
        stepNumber: 4,
        title: 'Private Endpoints Inside Spokes',
        crispSummary: 'PaaS databases (Azure SQL, Storage, Key Vault) expose a private IP directly inside the Spoke.',
        meaningPlain: 'Even Microsoft PaaS services never touch public internet IPs when paired with Azure Private Link and Private DNS Zones.',
        examTip: 'AZ-305 Tip: Always pair Private Endpoints with Hub-centralized Azure DNS Private Resolver for hybrid name resolution.',
        highlightNodes: ['spoke-prod', 'hub'],
      },
    ],
    quiz: {
      question: 'In an AZ-305 Hub-and-Spoke design, how do Spoke VNets share a single ExpressRoute Gateway deployed in the Hub?',
      options: [
        'Deploy a separate ExpressRoute Gateway in every Spoke VNet',
        'Enable "Allow gateway transit" on the Hub peering and "Use remote gateway" on each Spoke peering',
        'Turn on Public IP NAT Gateway on every Spoke subnet',
      ],
      correctIndex: 1,
      explanation: 'VNet peering gateway transit lets all peered Spokes reuse the central Hub ExpressRoute/VPN Gateway, cutting cost and complexity.',
    },
  },
  {
    id: 'multi-region',
    certTag: 'AZ-305 • Continuity',
    certCode: 'AZ-305',
    trackLevel: 'Expert',
    title: 'Multi-Region Active-Active & Traffic Manager',
    duration: '4 min 3D Lab',
    difficulty: '99.99% SLA',
    tldr: 'Achieve 99.99%+ SLA and survive an entire regional Azure outage using Azure Front Door global anycast + Geo-Replicated databases.',
    nodes: [
      {
        id: 'clients',
        label: 'Global Users',
        subtitle: 'Americas, EU & APAC',
        position: [0, 2.2, 0],
        color: '#38bdf8',
        shape: 'sphere',
        layer: 2,
        explanation: 'Users hit Microsoft’s nearest global edge POP via Anycast IP within milliseconds.',
      },
      {
        id: 'frontdoor',
        label: 'Azure Front Door',
        subtitle: 'L7 Global Routing & WAF',
        position: [0, 0.5, 0],
        color: '#10b981',
        shape: 'octahedron',
        layer: 1,
        explanation: 'Monitors health probes every few seconds, blocks OWASP threats at the edge, and routes around unhealthy regions.',
        cliTip: 'az afd profile create -g GlobalRG -n FrontDoorProd --sku Premium_AzureFrontDoor',
      },
      {
        id: 'eastus',
        label: 'Region A: East US',
        subtitle: 'Primary App + SQL RW',
        position: [-3.4, -1.2, 0.4],
        color: '#059669',
        shape: 'box',
        layer: 0,
        explanation: 'Handles local Americas traffic with Availability Zones (99.99% compute SLA) and Primary Read-Write Database.',
      },
      {
        id: 'westeu',
        label: 'Region B: West Europe',
        subtitle: 'Active App + Geo-Replica',
        position: [3.4, -1.2, -0.4],
        color: '#14b8a6',
        shape: 'box',
        layer: 0,
        explanation: 'Serves European users at low latency and automatically promotes its Geo-Replicated database if Region A fails.',
      },
    ],
    edges: [
      { from: 'clients', to: 'frontdoor', color: '#38bdf8' },
      { from: 'frontdoor', to: 'eastus', color: '#10b981' },
      { from: 'frontdoor', to: 'westeu', color: '#2dd4bf', failover: true },
      { from: 'eastus', to: 'westeu', color: '#f59e0b', failover: true },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Azure Front Door vs Traffic Manager',
        crispSummary: 'Front Door proxies HTTP/HTTPS at Layer 7 with instant failover; Traffic Manager uses DNS (subject to DNS TTL caching).',
        meaningPlain: 'For web apps & APIs, Front Door switches broken regions in seconds and gives you a global WAF. Traffic Manager works for non-HTTP TCP/UDP too.',
        examTip: 'AZ-305 Tip: Need HTTP path routing + SSL offload + WAF + instant failover? Pick Azure Front Door. Need non-HTTP DNS routing? Pick Traffic Manager.',
        highlightNodes: ['clients', 'frontdoor'],
      },
      {
        stepNumber: 2,
        title: 'Calculating Composite SLA',
        crispSummary: 'Multiplying dependencies lowers SLA; running redundant regions increases SLA dramatically.',
        meaningPlain: 'Two 99.9% components in series = 99.8%. Two independent 99.9% regions in parallel Active-Active = 99.9999%!',
        examTip: 'AZ-305 Formula: Parallel redundancy failure = (1 - SLA1) × (1 - SLA2). Always check single points of failure!',
        highlightNodes: ['frontdoor', 'eastus'],
      },
      {
        stepNumber: 3,
        title: 'RPO vs RTO & Database Failover Groups',
        crispSummary: 'RPO = how much data loss is tolerable; RTO = how fast service must come back online.',
        meaningPlain: 'Azure SQL Auto-Failover Groups and Cosmos DB Multi-Region Writes keep your connection string identical even during regional failover.',
        examTip: 'AZ-305 Tip: Need near-zero RPO globally across continents? Choose Azure Cosmos DB with multi-region writes.',
        highlightNodes: ['eastus', 'westeu'],
      },
      {
        stepNumber: 4,
        title: 'Try the Failover Toggle!',
        crispSummary: 'Click "Simulate Failover" above to watch Region A drop and traffic automatically reroute to Region B.',
        meaningPlain: 'Health probes detect HTTP 500/timeouts in seconds and drain 100% of users seamlessly to the healthy European region.',
        examTip: 'AZ-305 Tip: Always run regular chaos / Azure Site Recovery test failovers in an isolated test VNet without impacting production.',
        highlightNodes: ['frontdoor', 'westeu'],
      },
    ],
    quiz: {
      question: 'You need global Layer-7 HTTP load balancing with instant failover, SSL termination, and WAF protection for an e-commerce app across East US and West Europe. Which service fits best?',
      options: ['Azure Internal Load Balancer', 'Azure Front Door', 'Azure Bastion'],
      correctIndex: 1,
      explanation: 'Azure Front Door is Microsoft’s global L7 anycast load balancer with built-in WAF, TLS termination, and sub-minute health failover.',
    },
  },
  {
    id: 'aks-microservices',
    certTag: 'AZ-305 • Compute',
    certCode: 'AZ-305',
    trackLevel: 'Expert',
    title: 'AKS Kubernetes & Microservices Mesh',
    duration: '4 min 3D Lab',
    difficulty: 'Cloud Native',
    tldr: 'Pick the right Azure compute tier (AKS vs Container Apps vs Functions) and secure container ingress, scaling, and private image pulls.',
    nodes: [
      {
        id: 'appgw',
        label: 'App Gateway WAF',
        subtitle: 'Ingress L7 Firewall',
        position: [-4.2, 0.4, 0],
        color: '#0284c7',
        shape: 'cylinder',
        layer: 1,
        explanation: 'Terminates TLS and inspects incoming HTTPS requests with OWASP WAF before routing into the AKS cluster.',
      },
      {
        id: 'control',
        label: 'AKS Control Plane',
        subtitle: 'Managed API & KEDA',
        position: [-1.1, 1.4, -0.5],
        color: '#10b981',
        shape: 'octahedron',
        layer: 2,
        explanation: 'Microsoft manages Kubernetes API server, etcd, and scheduler at zero base cost (Standard tier adds 99.95% uptime SLA).',
        cliTip: 'az aks create -g ProdRG -n aks-prod --tier standard --enable-managed-identity',
      },
      {
        id: 'pods',
        label: 'Worker Node Pool',
        subtitle: 'Auto-Scaling Microservices',
        position: [1.4, 0, 0.5],
        color: '#059669',
        shape: 'box',
        layer: 1,
        explanation: 'Horizontal Pod Autoscaler + Cluster Autoscaler spin up pods in seconds during spikes across Availability Zones.',
      },
      {
        id: 'acr',
        label: 'Container Registry',
        subtitle: 'Private Signed Images',
        position: [1.4, -1.7, -1.1],
        color: '#14b8a6',
        shape: 'torus',
        layer: 0,
        explanation: 'Stores scanned Docker/OCI images pulled securely over Private Link using AKS Kubelet Managed Identity.',
      },
      {
        id: 'cosmos',
        label: 'Cosmos DB + Redis',
        subtitle: 'Stateless State Store',
        position: [4.2, 0.3, 0],
        color: '#0d9488',
        shape: 'sphere',
        layer: 0,
        explanation: 'Containers stay 100% ephemeral; state lives externally in managed low-latency databases.',
      },
    ],
    edges: [
      { from: 'appgw', to: 'control', color: '#38bdf8' },
      { from: 'control', to: 'pods', color: '#10b981' },
      { from: 'acr', to: 'pods', color: '#2dd4bf' },
      { from: 'pods', to: 'cosmos', color: '#059669' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Choose the Right Compute Service',
        crispSummary: 'Need full Kubernetes API/Helm control? Use AKS. Want serverless containers without managing nodes? Use Azure Container Apps.',
        meaningPlain: 'Simple REST APIs thrive on App Service; event-driven bursts thrive on Functions or Container Apps; complex multi-team microservices choose AKS.',
        examTip: 'AZ-305 Decision Tree: Full K8s orchestration = AKS; Serverless containers + KEDA/Dapr = Container Apps; Event-driven code snippets = Azure Functions.',
        highlightNodes: ['control', 'pods'],
      },
      {
        stepNumber: 2,
        title: 'Ingress Security with App Gateway WAF',
        crispSummary: 'Never expose worker node IPs directly. Route all HTTP traffic through AGIC / Gateway API + WAF.',
        meaningPlain: 'The WAF filters SQL injection and cross-site scripting before traffic ever reaches your cluster pods.',
        examTip: 'AZ-305 Tip: Use Azure CNI Overlay networking for AKS when IP address exhaustion in corporate VNets is a concern.',
        highlightNodes: ['appgw', 'control'],
      },
      {
        stepNumber: 3,
        title: 'Private Registry & Workload Identity',
        crispSummary: 'AKS pulls verified images from Private ACR and pods read Key Vault secrets using Entra Workload Identity.',
        meaningPlain: 'Every container verifies its signature via Defender for Containers before starting.',
        examTip: 'AZ-305 Tip: Enable AKS Standard Uptime SLA for production clusters and split System vs User node pools.',
        highlightNodes: ['acr', 'pods'],
      },
      {
        stepNumber: 4,
        title: 'Externalized State & Autoscaling',
        crispSummary: 'Combine HPA (Pod count) + KEDA (Queue depth scaling) while keeping databases external.',
        meaningPlain: 'If a node crashes or scales down at midnight, zero customer data is lost because state lives in Cosmos DB / Azure SQL.',
        examTip: 'AZ-305 Tip: Scale down to zero on idle event microservices using Azure Container Apps or Functions Consumption/Flex plans.',
        highlightNodes: ['pods', 'cosmos'],
      },
    ],
    quiz: {
      question: 'A team wants to run event-driven microservices in containers that scale to zero on queue idle, WITHOUT managing Kubernetes nodes or YAML control planes. What should you recommend?',
      options: ['Azure Virtual Machine Scale Sets', 'Azure Container Apps', 'Azure Dedicated Host'],
      correctIndex: 1,
      explanation: 'Azure Container Apps provides serverless Kubernetes/KEDA scaling (including scale-to-zero) with zero cluster infrastructure management.',
    },
  },
  {
    id: 'azure-arc-hybrid',
    certTag: 'AZ-305 • Hybrid & Multicloud',
    certCode: 'AZ-305',
    trackLevel: 'Expert',
    title: 'Hybrid Cloud & Azure Arc Control Plane',
    duration: '4 min 3D Lab',
    difficulty: 'Multi-Cloud Expert',
    tldr: 'Project Azure RBAC, Azure Policy, Defender for Cloud, and Azure Monitor onto on-premises VMware, AWS, and GCP servers using Azure Arc.',
    nodes: [
      {
        id: 'arm',
        label: 'Azure Resource Manager',
        subtitle: 'Single Control Plane',
        position: [0, 1.9, 0],
        color: '#0ea5e9',
        shape: 'octahedron',
        layer: 2,
        explanation: 'Treats on-prem, AWS, and GCP servers as native Azure resources with Tags, RBAC, and Azure Policy.',
        cliTip: 'az connectedmachine list -o table',
      },
      {
        id: 'policy',
        label: 'Policy + Defender + Monitor',
        subtitle: 'Unified Governance',
        position: [0, 0.2, 0],
        color: '#10b981',
        shape: 'torus',
        layer: 1,
        explanation: 'Applies OS patch baselines, Sentinel logs, and Defender EDR across every cloud from one dashboard.',
      },
      {
        id: 'onprem-arc',
        label: 'On-Prem Windows/Linux',
        subtitle: 'Arc Connected Machine',
        position: [-3.6, -1.3, 0.4],
        color: '#059669',
        shape: 'box',
        layer: 0,
        explanation: 'Lightweight Arc agent talks outbound over HTTPS 443 — zero inbound firewall ports needed.',
      },
      {
        id: 'aws-gcp',
        label: 'AWS EKS & GCP GKE',
        subtitle: 'Arc-Enabled Kubernetes',
        position: [3.6, -1.3, -0.4],
        color: '#14b8a6',
        shape: 'cylinder',
        layer: 0,
        explanation: 'Deploys GitOps Flux v2 configs and Azure Container Apps anywhere.',
      },
    ],
    edges: [
      { from: 'arm', to: 'policy', color: '#38bdf8' },
      { from: 'policy', to: 'onprem-arc', color: '#10b981' },
      { from: 'policy', to: 'aws-gcp', color: '#2dd4bf' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Extend Azure Control Plane Anywhere',
        crispSummary: 'Azure Arc projects non-Azure servers and Kubernetes clusters right into Azure Resource Manager.',
        meaningPlain: 'Manage AWS EC2, GCP, and your basement VMware rack from the exact same Azure Portal blade.',
        examTip: 'AZ-305 Tip: Whenever a scenario asks how to enforce Azure Policy or deploy Azure SQL Managed Instance on-premises or in AWS, choose Azure Arc.',
        highlightNodes: ['arm', 'policy'],
      },
      {
        stepNumber: 2,
        title: 'Arc-Enabled Servers (Outbound 443 Only)',
        crispSummary: 'Install the Connected Machine agent; servers gain a Managed Identity to read Key Vault secrets safely.',
        meaningPlain: 'Even on-prem legacy servers get passwordless Azure Managed Identities!',
        examTip: 'AZ-305 Tip: Arc-enabled servers also unlock Extended Security Updates (ESU) on a pay-as-you-go basis.',
        highlightNodes: ['policy', 'onprem-arc'],
      },
      {
        stepNumber: 3,
        title: 'Arc-Enabled Kubernetes & GitOps',
        crispSummary: 'Attach external EKS/GKE/OpenShift clusters to push consistent Flux GitOps deployments.',
        meaningPlain: 'One Git repo keeps all global clusters synchronized automatically.',
        examTip: 'AZ-305 Tip: Combine Azure Arc Kubernetes with Defender for Containers for multi-cloud vulnerability scanning.',
        highlightNodes: ['policy', 'aws-gcp'],
      },
      {
        stepNumber: 4,
        title: 'Azure Arc Data Services',
        crispSummary: 'Run evergreen Azure SQL Managed Instance and PostgreSQL inside your own datacenter.',
        meaningPlain: 'Keeps data strictly on-premises for sovereignty while still automating cloud upgrades.',
        examTip: 'AZ-305 Tip: Use Directly Connected vs Indirectly Connected mode depending on internet air-gap rules.',
        highlightNodes: ['arm', 'onprem-arc', 'aws-gcp'],
      },
    ],
    quiz: {
      question: 'Your enterprise runs servers across Azure, AWS, and an on-premises datacenter and wants ONE unified tool to enforce compliance policies, collect logs, and assign RBAC. Which solution?',
      options: ['Azure Site Recovery', 'Azure Arc', 'Azure Load Balancer'],
      correctIndex: 1,
      explanation: 'Azure Arc extends Azure Resource Manager governance, Policy, Defender, and Monitor to servers and K8s clusters outside Azure.',
    },
  },
  {
    id: 'm365-intune',
    certTag: 'MS-102 • Modern Work',
    certCode: 'MS-102',
    trackLevel: 'Expert',
    title: 'M365 Tenant, Purview & Copilot Governance',
    duration: '4 min 3D Lab',
    difficulty: 'Tenant Admin Expert',
    tldr: 'Unbox a Surface laptop straight to a compliant, BitLocker-encrypted, Copilot-ready workplace using Autopilot, Intune, Purview & Defender.',
    nodes: [
      {
        id: 'surface',
        label: 'Surface Laptop OOBE',
        subtitle: 'Zero-Touch Unboxing',
        position: [-4.3, 0, 0.3],
        color: '#38bdf8',
        shape: 'box',
        layer: 0,
        explanation: 'Employee opens a factory-sealed Surface Laptop anywhere in the world and signs in with corporate Entra ID credentials.',
      },
      {
        id: 'autopilot',
        label: 'Windows Autopilot',
        subtitle: 'Cloud Provisioning Profile',
        position: [-1.5, 1.3, -0.3],
        color: '#10b981',
        shape: 'cylinder',
        layer: 1,
        explanation: 'Recognizes device hardware hash automatically, joins Entra ID, and launches Enrollment Status Page.',
      },
      {
        id: 'intune',
        label: 'Microsoft Intune',
        subtitle: 'BitLocker, LAPS & Apps',
        position: [0.8, -0.5, 0.5],
        color: '#059669',
        shape: 'octahedron',
        layer: 2,
        explanation: 'Silently encrypts disk with BitLocker, configures Windows LAPS, pushes M365 Apps/Teams, and verifies compliance.',
      },
      {
        id: 'purview',
        label: 'Microsoft Purview',
        subtitle: 'Labels & Copilot DLP',
        position: [3.4, 1.2, -0.6],
        color: '#f59e0b',
        shape: 'torus',
        layer: 1,
        explanation: 'Sensitivity labels and DLP ensure Microsoft 365 Copilot never surfaces restricted HR/Finance files to unauthorized staff.',
      },
      {
        id: 'defender',
        label: 'Defender XDR',
        subtitle: 'Endpoint & Email Shield',
        position: [3.7, -1.2, 0.4],
        color: '#14b8a6',
        shape: 'sphere',
        layer: 0,
        explanation: 'Unified EDR, Safe Links, and automated attack disruption keep tenant identities and endpoints protected 24/7.',
      },
    ],
    edges: [
      { from: 'surface', to: 'autopilot', color: '#38bdf8' },
      { from: 'autopilot', to: 'intune', color: '#10b981' },
      { from: 'intune', to: 'purview', color: '#f59e0b' },
      { from: 'intune', to: 'defender', color: '#2dd4bf' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Hardware Hash to Zero-Touch Autopilot',
        crispSummary: 'OEMs upload the hardware ID directly into your tenant so IT never touches or re-images the laptop.',
        meaningPlain: 'Ship a Surface directly from Microsoft Store to a remote hire’s home; 15 minutes after Wi-Fi login, it is fully corporate-ready.',
        examTip: 'MS-102 / MD-102 Tip: Prefer cloud-native Entra ID Join over Hybrid AD Join for remote users unless legacy on-prem Win32 auth requires line-of-sight.',
        highlightNodes: ['surface', 'autopilot'],
      },
      {
        stepNumber: 2,
        title: 'Intune Compliance Gatekeeper',
        crispSummary: 'Conditional Access blocks Outlook and SharePoint until Intune reports BitLocker ON and OS patched.',
        meaningPlain: 'Security and user onboarding happen automatically together.',
        examTip: 'MS-102 Tip: Enable Windows LAPS in Intune so every endpoint gets a unique, auto-rotated local admin password stored in Entra.',
        highlightNodes: ['autopilot', 'intune'],
      },
      {
        stepNumber: 3,
        title: 'Copilot Readiness via Microsoft Purview',
        crispSummary: 'Copilot respects existing SharePoint permissions — clean up overshared sites and label sensitive docs first!',
        meaningPlain: 'Sensitivity labels travel with files everywhere; if Copilot reads a Confidential doc, encryption & access restrictions follow.',
        examTip: 'MS-102 Tip: Run SharePoint Restricted Content Discovery & Purview DSPM for AI before rolling out M365 Copilot broadly.',
        highlightNodes: ['intune', 'purview'],
      },
      {
        stepNumber: 4,
        title: 'Unified Defender XDR Attack Disruption',
        crispSummary: 'Defender correlates compromised email + endpoint behavior + identity risk to auto-isolate threats.',
        meaningPlain: 'Stops phishing and ransomware laterally moving across Teams, Exchange, and laptops automatically.',
        examTip: 'MS-102 Tip: Turn on Automatic Attack Disruption in Microsoft Defender Portal for rapid tenant containment.',
        highlightNodes: ['intune', 'defender'],
      },
    ],
    quiz: {
      question: 'Before enabling Microsoft 365 Copilot across your tenant, what prevents Copilot from surfacing sensitive salary files stored in an overly permissive SharePoint site?',
      options: [
        'Disabling Exchange Online mailboxes',
        'Fixing SharePoint site permissions (Restricted Content Discovery) and enforcing Microsoft Purview Sensitivity Labels',
        'Turning off Windows Autopilot',
      ],
      correctIndex: 1,
      explanation: 'Copilot strictly inherits each user’s existing M365 permissions and honors Purview sensitivity labels/encryption.',
    },
  },
  {
    id: 'sc100-secops',
    certTag: 'SC-100 • Cybersecurity Architect',
    certCode: 'SC-100',
    trackLevel: 'Expert',
    title: 'Sentinel SIEM, Defender XDR & Attack Disruption',
    duration: '4 min 3D Lab',
    difficulty: 'SecOps Expert',
    tldr: 'See how telemetry from Entra ID, Defender XDR, and Azure Firewall feeds into Microsoft Sentinel SOAR to neutralize ransomware in seconds.',
    nodes: [
      {
        id: 'signals',
        label: 'Cloud & Endpoint Signals',
        subtitle: 'Entra, M365, Firewall',
        position: [-4.3, 0, 0],
        color: '#38bdf8',
        shape: 'box',
        layer: 0,
        explanation: 'Collects sign-in logs, suspicious PowerShell processes, and phishing email detonations in real time.',
      },
      {
        id: 'xdr',
        label: 'Defender XDR Engine',
        subtitle: 'Correlated Incidents',
        position: [-1.4, 1.2, 0.4],
        color: '#0ea5e9',
        shape: 'octahedron',
        layer: 1,
        explanation: 'Groups 50 noisy individual alerts into ONE unified attack story and disrupts compromised accounts mid-attack.',
      },
      {
        id: 'sentinel',
        label: 'Microsoft Sentinel',
        subtitle: 'SIEM + KQL + Playbooks',
        position: [1.5, 0.2, -0.3],
        color: '#10b981',
        shape: 'cylinder',
        layer: 2,
        explanation: 'Cloud-native SIEM running KQL threat hunting over Log Analytics plus automated Logic Apps SOAR playbooks.',
        cliTip: 'SecurityIncident | where Severity == "High" | summarize count() by Title',
      },
      {
        id: 'contain',
        label: 'Auto-Containment',
        subtitle: 'Isolate Host & Revoke Token',
        position: [4.2, -0.8, 0.3],
        color: '#f43f5e',
        shape: 'sphere',
        layer: 1,
        explanation: 'Revokes Entra refresh tokens via Graph API and isolates infected laptops via Defender for Endpoint.',
      },
    ],
    edges: [
      { from: 'signals', to: 'xdr', color: '#38bdf8' },
      { from: 'xdr', to: 'sentinel', color: '#10b981' },
      { from: 'sentinel', to: 'contain', color: '#f43f5e' },
      { from: 'xdr', to: 'contain', color: '#f59e0b', failover: true },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Zero-Cost Microsoft 365 & Entra Ingestion',
        crispSummary: 'Connecting Defender XDR incidents and Office 365 audit logs into Sentinel has zero extra ingestion surprises.',
        meaningPlain: 'Combine cloud-native XDR telemetry with third-party firewall/Linux syslog in one unified SOC.',
        examTip: 'SC-100 Tip: Use Sentinel Data Collection Rules (DCR) and Auxiliary/Basic Logs for verbose firewall logs to cut SIEM costs by 70%+.',
        highlightNodes: ['signals', 'xdr'],
      },
      {
        stepNumber: 2,
        title: 'Automated Attack Disruption',
        crispSummary: 'Defender XDR automatically disables compromised AD accounts and isolates infected endpoints before human SOC triage.',
        meaningPlain: 'Stops human-operated ransomware at 3:00 AM before encryption begins.',
        examTip: 'SC-100 Tip: Explain the difference between XDR (deep Microsoft workload prevention) and SIEM/SOAR (Sentinel cross-platform correlation).',
        highlightNodes: ['xdr', 'contain'],
      },
      {
        stepNumber: 3,
        title: 'KQL Threat Hunting & SOAR Playbooks',
        crispSummary: 'Sentinel Automation Rules trigger Logic Apps to open ServiceNow tickets, post Teams alerts, or block IPs.',
        meaningPlain: 'Turns repetitive Tier-1 SOC tasks into sub-second automated playbooks.',
        examTip: 'SC-100 Tip: Enable Microsoft Sentinel Content Hub solutions (Entra, Palo Alto, AWS) for pre-built analytics rules.',
        highlightNodes: ['sentinel', 'contain'],
      },
    ],
    quiz: {
      question: 'You want to keep 7 years of verbose firewall logs searchable for compliance at lowest cost inside Microsoft Sentinel while keeping real-time analytics on security alerts. Which log tier?',
      options: [
        'Store everything in Hot Analytics Tier',
        'Route verbose firewall logs to Auxiliary / Basic Logs + Archive Tier',
        'Delete logs after 7 days',
      ],
      correctIndex: 1,
      explanation: 'Basic / Auxiliary Logs + Sentinel Archive let you retain massive noisy logs cheaply while running Analytics KQL on high-value security tables.',
    },
  },
  {
    id: 'az400-cicd-oidc',
    certTag: 'AZ-400 • DevSecOps',
    certCode: 'AZ-400',
    trackLevel: 'Expert',
    title: 'Zero-Secret OIDC CI/CD & Bicep IaC Pipeline',
    duration: '4 min 3D Lab',
    difficulty: 'DevOps Expert',
    tldr: 'Deploy Bicep/Terraform infrastructure and containers from GitHub Actions to Azure using short-lived OIDC Federated Identity tokens — zero stored secrets!',
    nodes: [
      {
        id: 'repo',
        label: 'GitHub Repo + PR',
        subtitle: 'Secret Scan & CodeQL',
        position: [-4.2, 0.2, 0],
        color: '#64748b',
        shape: 'box',
        layer: 0,
        explanation: 'Developers open a Pull Request with application code and Bicep templates; GitHub Advanced Security scans for leaked tokens.',
      },
      {
        id: 'actions',
        label: 'GitHub Actions Runner',
        subtitle: 'Builds & Requests OIDC JWT',
        position: [-1.4, 1.3, 0.4],
        color: '#0ea5e9',
        shape: 'cylinder',
        layer: 1,
        explanation: 'GitHub mints a cryptographically signed OIDC JWT identifying exact repo, branch, and environment.',
      },
      {
        id: 'entra-fed',
        label: 'Entra Federated App',
        subtitle: 'Exchanges JWT -> Short Token',
        position: [1.3, -0.4, -0.3],
        color: '#10b981',
        shape: 'octahedron',
        layer: 2,
        explanation: 'Entra ID validates the OIDC issuer and grants a 10-minute Azure deployment token — zero client secrets to expire or leak!',
        cliTip: 'az ad app federated-credential create --id <app-id> --parameters fed-cred.json',
      },
      {
        id: 'azure-env',
        label: 'Staging -> Prod Canary',
        subtitle: 'Blue/Green + Approval Gate',
        position: [4.1, 0.5, 0.2],
        color: '#059669',
        shape: 'sphere',
        layer: 1,
        explanation: 'Bicep provisions Azure resources, runs smoke tests on Staging slots, and swaps to Production after manual approval.',
      },
    ],
    edges: [
      { from: 'repo', to: 'actions', color: '#38bdf8' },
      { from: 'actions', to: 'entra-fed', color: '#10b981' },
      { from: 'entra-fed', to: 'azure-env', color: '#059669' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Eliminate Client Secrets via OIDC Federation',
        crispSummary: 'Never use --sdk-auth JSON secrets in CI/CD! Use OpenID Connect Federated Identity Credentials.',
        meaningPlain: 'Passwords never expire or get stolen from GitHub Secrets because no password exists at all.',
        examTip: 'AZ-400 / AZ-305 Tip: Lock federated credentials strictly to `environment:production` so feature branches cannot deploy to Prod.',
        highlightNodes: ['actions', 'entra-fed'],
      },
      {
        stepNumber: 2,
        title: 'Idempotent Bicep / Terraform Infrastructure',
        crispSummary: 'Run `az deployment group what-if` in PRs to preview exact Azure changes before merging.',
        meaningPlain: 'Infrastructure behaves just like version-controlled application code with zero manual portal clicks.',
        examTip: 'AZ-400 Tip: Store Terraform remote state in Azure Storage with Soft Delete and Blob Locking enabled.',
        highlightNodes: ['repo', 'azure-env'],
      },
      {
        stepNumber: 3,
        title: 'Zero-Downtime Slot Swaps & Canary Rings',
        crispSummary: 'Deploy to a staging slot, warm caches, validate health probes, and swap VIP instantaneously.',
        meaningPlain: 'If a bug slips through, swap back in 5 seconds with zero customer downtime.',
        examTip: 'AZ-400 Tip: Combine App Configuration Feature Flags with Deployment Slots for decoupled releases.',
        highlightNodes: ['azure-env'],
      },
    ],
    quiz: {
      question: 'Why does Microsoft recommend OpenID Connect (OIDC) Federated Identity Credentials instead of `az ad sp create-for-rbac --sdk-auth` in GitHub Actions?',
      options: [
        'OIDC allows unlimited anonymous public access to Azure',
        'OIDC exchanges short-lived signed workflow tokens for temporary Azure access with zero long-lived secrets stored in GitHub',
        'OIDC disables Entra ID RBAC',
      ],
      correctIndex: 1,
      explanation: 'OIDC eliminates long-lived service principal secrets, preventing secret rotation outages and credential leaks.',
    },
  },
];

export const ACADEMY_3D_LESSONS: Academy3DLesson[] = [
  ...FUNDAMENTAL_AND_ASSOCIATE_3D_LESSONS,
  ...EXPERT_AND_CORE_3D_LESSONS,
  ...MORE_3D_LESSONS,
];
