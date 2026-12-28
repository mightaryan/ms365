import type { LanguageCode } from '../types';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'es', label: 'Spanish', nativeName: 'Español', dir: 'ltr' },
  { code: 'fr', label: 'French', nativeName: 'Français', dir: 'ltr' },
  { code: 'de', label: 'German', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'ja', label: 'Japanese', nativeName: '日本語', dir: 'ltr' },
  { code: 'zh', label: 'Chinese', nativeName: '中文', dir: 'ltr' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'ar', label: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  { code: 'pt', label: 'Portuguese', nativeName: 'Português', dir: 'ltr' },
  { code: 'ko', label: 'Korean', nativeName: '한국어', dir: 'ltr' },
];

export interface UIStrings {
  brandSubtitle: string;
  navOverview: string;
  navTenant: string;
  navNews: string;
  navHealth: string;
  navAcademy: string;
  navRoadmap: string;
  navTools: string;
  navStore: string;
  navJobs: string;
  searchPlaceholder: string;
  autopilotLabel: string;
  syncNow: string;
  syncing: string;
  lightMode: string;
  darkMode: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaAcademy: string;
  heroCtaHealth: string;
  heroCtaTenant: string;
  kpiIncidents: string;
  kpiRoadmaps: string;
  kpiDeprecations: string;
  kpiJobs24h: string;
  healthTitle: string;
  healthSubtitle: string;
  filterAll: string;
  filterIncidents: string;
  filterAdvisories: string;
  filterDegradations: string;
  simpleExplanationLabel: string;
  adminActionLabel: string;
  etaLabel: string;
  academyTitle: string;
  academySubtitle: string;
  certWhatToGet: string;
  certHowToGet: string;
  certWhatToStudy: string;
  simulateTraffic: string;
  simulateFailover: string;
  roadmapTitle: string;
  roadmapSubtitle: string;
  tabRoadmaps: string;
  tabDeprecations: string;
  tabGuidelines: string;
  copyCommand: string;
  copied: string;
  storeTitle: string;
  storeSubtitle: string;
  tabLaptops: string;
  tabSoftware: string;
  seatCalculator: string;
  addToQuote: string;
  jobsTitle: string;
  jobsSubtitle: string;
  last24Hours: string;
  allRecent: string;
  applyMicrosoft: string;
  learnArticlesHeading: string;
  quoteCart: string;
  tenantTitle: string;
  tenantSubtitle: string;
  newsTitle: string;
  newsSubtitle: string;
}

const EN: UIStrings = {
  brandSubtitle: 'All-in-One Microsoft 365, AI & Azure Portal',
  navOverview: 'Hub',
  navTenant: 'Tenant',
  navNews: 'News',
  navHealth: 'Health',
  navAcademy: '3D Academy',
  navRoadmap: 'Roadmap',
  navTools: 'IT Tools',
  navStore: 'Store',
  navJobs: 'Jobs',
  searchPlaceholder: 'Search tenant guides, AI news, AZ-305, cmdlets...',
  autopilotLabel: 'Hourly Autopilot',
  syncNow: 'Sync Live Feeds',
  syncing: 'Syncing...',
  lightMode: 'Mint Light',
  darkMode: 'Mint Dark',
  heroBadge: 'ms365.help • HOURLY AUTOPILOT MICROSOFT SUITE',
  heroTitle: 'The One-Stop Microsoft Hub for IT Admins, Architects & Everyday Builders',
  heroSubtitle:
    'Set up and harden Microsoft 365 tenants with DNS/PowerShell builders & 500+ crawled guides, track Microsoft AI & product news, inspect live service incidents with ETAs, train in our 3D Certification Academy, migrate deprecated cmdlets, compare Microsoft 365 & Copilot licenses, and catch Microsoft jobs opened in the last 24h.',
  heroCtaAcademy: '3D Solutions Academy',
  heroCtaHealth: 'Service Health',
  heroCtaTenant: 'Setup M365 Tenant',
  kpiIncidents: 'Active Health Watch',
  kpiRoadmaps: 'Live Roadmap Updates',
  kpiDeprecations: 'Deprecated Cmdlets',
  kpiJobs24h: 'Jobs Opened (24h)',
  healthTitle: 'Microsoft Service Health, Incidents & Error Decoder',
  healthSubtitle: 'Real-time Azure Status RSS + M365 tenant health watch with diagrams, plain explanations, ETAs, diagnostic PowerShell, and AADSTS/Intune error code lookup.',
  filterAll: 'All Services',
  filterIncidents: 'Incidents',
  filterAdvisories: 'Service Advisories',
  filterDegradations: 'Degradations',
  simpleExplanationLabel: 'Simple Explanation',
  adminActionLabel: 'IT Admin Action',
  etaLabel: 'Next Update / ETA',
  academyTitle: '3D Microsoft Solutions Architect & Learn Academy',
  academySubtitle: 'Interactive WebGL 3D architectures with crisp mini-lessons, Azure SLA calculator, certification roadmaps, and live Microsoft Learn articles.',
  certWhatToGet: 'What to Get',
  certHowToGet: 'How to Get It',
  certWhatToStudy: 'What Exactly to Study',
  simulateTraffic: 'Simulate Live Flow',
  simulateFailover: 'Simulate Failover',
  roadmapTitle: 'Roadmaps, IT Guidelines & Deprecated Commands',
  roadmapSubtitle: 'Live Microsoft 365 & Azure roadmaps, tenant security baselines, and retired command replacements updated hourly.',
  tabRoadmaps: 'Live Roadmaps',
  tabDeprecations: 'Deprecated Commands',
  tabGuidelines: 'IT Admin Guidelines',
  copyCommand: 'Copy Command',
  copied: 'Copied!',
  storeTitle: 'Microsoft 365, Copilot & Azure Licensing Hub',
  storeSubtitle: 'Compare Microsoft 365 Business Premium, E3, E5, Copilot, Intune Suite & Azure Savings licenses, calculate tenant seats, and build your quote.',
  tabLaptops: 'M365 & Copilot',
  tabSoftware: 'Software & Cloud',
  seatCalculator: 'Tenant Seat Budget Estimator',
  addToQuote: 'Add to Quote',
  jobsTitle: 'Microsoft 24-Hour Live Job Portal',
  jobsSubtitle: 'Fresh engineering, cloud architect, SRE, and support openings crawled directly from Microsoft Careers.',
  last24Hours: 'Opened Last 24h',
  allRecent: 'All Crawled Openings',
  applyMicrosoft: 'Open on Microsoft Careers',
  learnArticlesHeading: 'Fresh Microsoft Learn Modules & Articles',
  quoteCart: 'IT Quote Cart',
  tenantTitle: 'IT Admin Tenant Setup Studio & 500+ Guides',
  tenantSubtitle: 'Interactive M365 tenant deployment wizard, custom domain DNS (SPF/DKIM/DMARC) generator, PowerShell script builder, and 500+ crawled Microsoft technical articles.',
  newsTitle: 'Microsoft Official News, Copilot AI & Product Launches',
  newsSubtitle: 'Real-time dispatches crawled hourly across Microsoft Official Blog, Windows & Surface Blog, Security Blog, M365 Blog, Graph Changelog & PowerShell Engineering.',
};

const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  en: EN,
  es: {
    ...EN,
    brandSubtitle: 'Portal Integral Microsoft 365, IA y Azure',
    navOverview: 'Inicio',
    navTenant: 'Config. Tenant',
    navNews: 'IA y Noticias',
    navHealth: 'Estado',
    navAcademy: 'Academia 3D',
    navRoadmap: 'Hojas de Ruta',
    navTools: 'Herramientas',
    navStore: 'Tienda',
    navJobs: 'Empleos 24h',
    searchPlaceholder: 'Buscar guías de tenant, noticias IA, AZ-305...',
    autopilotLabel: 'Piloto Auto (1h)',
    syncNow: 'Sincronizar',
    syncing: 'Sincronizando...',
    lightMode: 'Claro Menta',
    darkMode: 'Oscuro Menta',
    heroTitle: 'El Portal Único de Microsoft para Admins TI, Arquitectos y Usuarios',
    heroCtaAcademy: 'Academia 3D',
    heroCtaHealth: 'Estado del Servicio',
    heroCtaTenant: 'Configurar Tenant M365',
    tenantTitle: 'Estudio de Configuración de Tenant y +200 Artículos',
    newsTitle: 'Noticias Oficiales de Microsoft, IA Copilot y Productos',
  },
  fr: {
    ...EN,
    brandSubtitle: 'Portail Tout-en-Un Microsoft 365, IA & Azure',
    navOverview: 'Accueil',
    navTenant: 'Config. Tenant',
    navNews: 'IA & Actus',
    navHealth: 'Santé',
    navAcademy: 'Académie 3D',
    navRoadmap: 'Feuilles de Route',
    navTools: 'Outils IT',
    navStore: 'Boutique',
    navJobs: 'Emplois 24h',
    heroTitle: 'Le Portail Microsoft Unifié pour Admins IT, Architectes & Utilisateurs',
    heroCtaTenant: 'Configurer Tenant M365',
    tenantTitle: 'Studio de Configuration Tenant & +200 Guides',
    newsTitle: 'Actualités Microsoft, IA Copilot et Lancements Produits',
  },
  de: {
    ...EN,
    brandSubtitle: 'All-in-One Microsoft 365, KI & Azure Portal',
    navOverview: 'Hub',
    navTenant: 'Tenant-Setup',
    navNews: 'KI & News',
    navHealth: 'Dienststatus',
    navAcademy: '3D Akademie',
    navRoadmap: 'Roadmaps & CLI',
    navTools: 'IT-Tools',
    navStore: 'Store',
    navJobs: '24h Jobs',
    heroTitle: 'Das zentrale Microsoft-Portal für IT-Admins, Architekten & Profis',
    heroCtaTenant: 'M365 Tenant einrichten',
    tenantTitle: 'IT-Admin Tenant Setup Studio & 200+ Artikel',
    newsTitle: 'Microsoft KI-News, Produkt-Updates & Sicherheitsmeldungen',
  },
  ja: {
    ...EN,
    brandSubtitle: 'Microsoft 365・AI・Azure 統合ポータル',
    navOverview: 'ハブ',
    navTenant: 'テナント構築',
    navNews: 'AI・ニュース',
    navHealth: '稼働状況',
    navAcademy: '3D アカデミー',
    navRoadmap: 'ロードマップ',
    navTools: 'ITツール',
    navStore: 'ストア',
    navJobs: '24h 求人',
    heroTitle: 'IT管理者・アーキテクト・開発者のためのMicrosoft統合ポータル',
    heroCtaAcademy: '3D アカデミー',
    heroCtaHealth: 'サービス稼働状況',
    heroCtaTenant: 'M365 テナント構築',
    tenantTitle: 'IT管理者テナント構築スタジオ & 200+記事ライブラリ',
    newsTitle: 'Microsoft 公式ニュース・Copilot AI・製品最新情報',
  },
  zh: {
    ...EN,
    brandSubtitle: 'Microsoft 365、AI 与 Azure 一站式门户',
    navOverview: '主页',
    navTenant: '租户搭建',
    navNews: 'AI 与资讯',
    navHealth: '服务状态',
    navAcademy: '3D 学院',
    navRoadmap: '路线图与命令',
    navTools: 'IT 工具',
    navStore: '商店',
    navJobs: '24h 招聘',
    heroTitle: '面向 Microsoft IT 管理员与架构师的一站式全景门户',
    heroCtaTenant: '搭建 M365 租户',
    tenantTitle: 'IT 管理员租户配置工作室与 200+ 技术文章',
    newsTitle: 'Microsoft 官方资讯、Copilot AI 与产品动态',
  },
  hi: {
    ...EN,
    brandSubtitle: 'Microsoft 365, AI और Azure वन-स्टॉप पोर्टल',
    navOverview: 'हब',
    navTenant: 'टेनेंट सेटअप',
    navNews: 'AI और न्यूज़',
    navHealth: 'सर्विस हेल्थ',
    navAcademy: '3D अकादमी',
    navRoadmap: 'रोडमैप/CLI',
    navTools: 'IT टूल्स',
    navStore: 'स्टोर',
    navJobs: '24h नौकरियां',
    heroTitle: 'IT एडमिन्स और आर्किटेक्ट्स के लिए वन-स्टॉप Microsoft पोर्टल',
    heroCtaTenant: 'M365 टेनेंट सेटअप करें',
    tenantTitle: 'IT एडमिन टेनेंट सेटअप स्टूडियो और 200+ गाइड्स',
    newsTitle: 'Microsoft AI, Copilot और प्रोडक्ट की ताज़ा खबरें',
  },
  ar: {
    ...EN,
    brandSubtitle: 'بوابة مايكروسوفت 365 والذكاء الاصطناعي وأزور الشاملة',
    navOverview: 'الرئيسية',
    navTenant: 'إعداد المستأجر',
    navNews: 'الأخبار والذكاء',
    navHealth: 'صحة الخدمة',
    navAcademy: 'الأكاديمية 3D',
    navRoadmap: 'خارطة الطريق',
    navTools: 'أدوات IT',
    navStore: 'المتجر',
    navJobs: 'وظائف 24س',
    heroTitle: 'البوابة الموحدة الشاملة لمديري تقنية المعلومات ومهندسي مايكروسوفت',
    heroCtaTenant: 'إعداد مستأجر M365',
    tenantTitle: 'استوديو إعداد مستأجر M365 وأكثر من 200 مقال تقني',
    newsTitle: 'أخبار مايكروسوفت الرسمية والذكاء الاصطناعي Copilot',
  },
  pt: {
    ...EN,
    brandSubtitle: 'Portal Completo Microsoft 365, IA e Azure',
    navOverview: 'Hub',
    navTenant: 'Config. Tenant',
    navNews: 'IA e Notícias',
    navHealth: 'Saúde',
    navAcademy: 'Academia 3D',
    navRoadmap: 'Roadmaps',
    navTools: 'Ferramentas',
    navStore: 'Loja',
    navJobs: 'Vagas 24h',
    heroTitle: 'O Portal Único da Microsoft para Admins de TI e Arquitetos',
    heroCtaTenant: 'Configurar Tenant M365',
    tenantTitle: 'Estúdio de Configuração de Tenant e +200 Artigos',
    newsTitle: 'Notícias Oficiais da Microsoft, IA Copilot e Lançamentos',
  },
  ko: {
    ...EN,
    brandSubtitle: 'Microsoft 365, AI 및 Azure 올인원 포털',
    navOverview: '허브',
    navTenant: '테넌트 설정',
    navNews: 'AI 및 뉴스',
    navHealth: '서비스 상태',
    navAcademy: '3D 아카데미',
    navRoadmap: '로드맵/CLI',
    navTools: 'IT 도구',
    navStore: '스토어',
    navJobs: '24시간 채용',
    heroTitle: 'IT 관리자와 아키텍트를 위한 Microsoft 원스톱 포털',
    heroCtaTenant: 'M365 테넌트 설정',
    tenantTitle: 'IT 관리자 테넌트 구축 스튜디오 및 200+ 아티클',
    newsTitle: 'Microsoft 공식 뉴스, Copilot AI 및 제품 출시 소식',
  },
};

export function getStrings(lang: LanguageCode): UIStrings {
  return TRANSLATIONS[lang] || EN;
}

export function getLangMeta(lang: LanguageCode): LanguageOption {
  return LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
}
