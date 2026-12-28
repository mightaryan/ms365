# ms365.help

**All-in-One Microsoft 365, Azure, Copilot AI, IT Admin Tenant Setup & 3D Certification Academy Portal**

Built with React 19, TypeScript, Tailwind CSS v4 (Minty-White & Dark Matte Claymorphism), Three.js WebGL 3D Studios, and an Express 5 hourly Autopilot crawler indexing live Microsoft feeds.

## Core Modules

- **IT Admin Tenant Setup Studio (`/tenant-setup`)**: 5-phase M365 deployment checklist, live `SPF`/`MX`/`DKIM`/`DMARC`/`Intune` DNS record generator, dynamic `.ps1` hardening script builder, and **500** crawled Microsoft Learn tenant & admin guides.
- **Microsoft Official News & AI Hub (`/news`)**: Hourly dispatches across Microsoft Official Blog, Windows & Surface Blog, Security Blog, M365 Blog, Graph Changelog, TechCommunity, and PowerShell Engineering.
- **Service Health & Troubleshooting (`/health`)**: Ongoing incidents, advisories, degradations with SVG architecture diagrams, plain-English explanations, ETAs, guided ticket triage playbooks, and 15 decoded `AADSTS` / `0x8018*` / `550` error codes.
- **Interactive 3D Certification Academy (`/3d-academy`)**: **18** WebGL 3D architectural labs spanning `AZ-900`, `MS-900`, `SC-900`, `AI-900`, `AZ-104`, `SC-300`, `MD-102`, `AI-102`, `AZ-305`, `MS-102`, `SC-100`, and `AZ-400` with projected floating 3D labels, X-Ray & Exploded layer toggles, Composite SLA Simulator, and Certification Exam Simulator.
- **Roadmaps & Deprecated CLI (`/roadmaps`)**: **450+** live M365 & Azure roadmap updates plus retired `MSOnline` / `AzureAD` / `ExchangeOnline` / `AzureRM` replacement commands.
- **Microsoft IT Tools Hub (`/tools`)**: Live `WhatIsMyTenantID` (OpenID & UserRealm), `MyIP & Named Location CIDR`, `M365 Network Test`, `Live MX/SPF/DKIM/DMARC Inspector`, local `Entra JWT Decoder`, `Script/KQL/Copilot Vault`, `Least-Privilege RBAC Finder`, `Azure Subnet CIDR`, `GUID/Passphrase Generator`, and `Admin Portals`.
- **Surface & Enterprise Licensing Store (`/store`)**: Unique 3D clay renders for Surface hardware & Microsoft 365 SKUs, Seat Budget Estimator, 13-row SKU Feature Matrix, and Quote Cart drawer.
- **24-Hour Microsoft Job Portal (`/jobs`)**: Live openings crawled from Microsoft Careers with age indicators and matching certification badges.

## Local Development

```bash
npm install
npm run autopilot   # Crawl all 14 live Microsoft feeds into data/autopilot-cache.json
npm run dev         # Start Express API (:3001) + Vite dev server (:5173)
npm run build       # Build production bundle into dist/
npm run start       # Serve production build + hourly background autopilot
```
