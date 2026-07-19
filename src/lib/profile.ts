import type { DistrictId } from "./districts";

/**
 * THE single source of truth for Majid's professional content: identity,
 * links, skills, the Data City narrative and the featured project. Every
 * component and page reads from here — never hardcode biography, contact
 * details or project facts elsewhere.
 *
 * Content rules (binding):
 * - Only approved facts. No invented metrics, clients, outcomes or history.
 * - External links must be the approved public URLs. The UI must never render
 *   an authenticated filter URL, placeholder URL or unverified profile.
 */

export interface ProfileLinks {
  github: string;
  linkedin: string;
  kaggle: string;
}

export interface EducationEntry {
  degree: string;
  field: string;
  institution: string;
}

export const PROFILE = {
  name: "Majid Chemali",
  title: "Data Science & Business Intelligence",
  /** Approved professional introduction — do not alter its factual meaning. */
  intro:
    "Majid Chemali is a Data Science and Business Intelligence master's student with a background in Business and Management. He builds clear, evidence-based analytics workflows, dashboards and data products that transform complex information into useful business decisions.",
  /** Shortened variant for tight displays; same facts, fewer words. */
  introShort:
    "Data Science & Business Intelligence master's student with a background in Business and Management.",
  email: "majidcamille1698@gmail.com",
  links: {
    github: "https://github.com/chain1698",
    linkedin: "https://www.linkedin.com/in/majid-chemali-375305257/",
    kaggle: "https://www.kaggle.com/majidchemali",
  } as ProfileLinks,
  education: [
    {
      degree: "Master's",
      field: "Data Science & Business Intelligence",
      institution: "EDC Paris Business School",
    },
    {
      degree: "Bachelor's",
      field: "Business and Management",
      institution: "University of Portsmouth",
    },
  ] as EducationEntry[],
  coreSkills: [
    "Python",
    "Data Analysis",
    "Business Intelligence",
    "Dashboards & Reporting",
    "Machine Learning",
    "Natural Language Processing",
    "Continuous Learning",
  ],
  hobbies: ["creating", "developing", "chess", "reading", "skiing"],
} as const;

/** The city premise — concise and professional; atmosphere never hides it. */
export const CITY_NARRATIVE = {
  premise:
    "Data City is a visual representation of Majid's professional workflow. Each district represents a stage in transforming raw information into reliable analysis, clear insights and useful business decisions.",
  howToExplore:
    "Walk between the districts to inspect the real projects, skills and methods behind the work — or use the Quick Portfolio page for the fast lane.",
  /** One-line workflow stage per district, shown in the five-district overview. */
  districtStages: {
    "python-labs": "Collect & prepare — raw data is gathered, cleaned and shaped.",
    "insights-tower": "Model & forecast — analysis and machine learning turn data into insight.",
    "dashboard-district": "Visualise & report — insights become dashboards people can act on.",
    "knowledge-library": "Learn & document — study, curiosity and continuous learning keep the system sharp.",
    "command-hub": "Decide & deliver — where finished work ships and everything is coordinated.",
  } as Record<DistrictId, string>,
  /** Captions for the skippable entry introduction (≈6–8 s total). */
  introCaptions: [
    "DATA CITY — a visual representation of Majid Chemali's professional workflow.",
    "Five districts — five stages of turning raw information into reliable analysis and useful decisions.",
    "You are arriving at the Command Hub. Step inside to meet the operator.",
  ],
};

export interface ProjectStat {
  label: string;
  value: string;
}

/**
 * Featured project — approved facts only (see the milestone brief).
 * Not a commercial client project; described strictly as what it is.
 */
export const FEATURED_PROJECT = {
  title: "TrustTorch",
  subtitle: "Ethical AI Discussion Data Pipeline",
  summary:
    "A conservative data collection, cleaning and validation pipeline created to prepare public discussions about AI ethics and trust for analysis.",
  stats: [
    { label: "Posts collected", value: "2,904" },
    { label: "Duplicates removed", value: "64" },
    { label: "Records excluded", value: "280" },
    { label: "Posts retained", value: "2,560" },
  ] as ProjectStat[],
  exclusionDetail:
    "Of the 280 excluded records, 261 were sensitive-content exclusions and 19 were technical off-topic exclusions.",
  sources:
    "Hacker News and Stack Exchange (AI, Data Science and Stack Overflow sites).",
  validation:
    "A manual validation sample of 10 labelled records showed 9/10 pure relevance agreement and 10/10 policy-adjusted agreement.",
  methods: [
    "Python data processing",
    "API-based data collection",
    "Data cleaning & deduplication",
    "Conservative relevance filtering",
    "Sensitive-content handling",
    "Manual validation",
    "Audit logging",
    "Reproducible CSV outputs",
  ],
  outcome:
    "A documented and validated dataset of 2,560 retained posts, with exclusion records, manual overrides and cleaning summaries preserved for auditability.",
  note: "Independent research project — not a commercial engagement.",
};

/* ---------------------------------------------------------------------- */
/* Command Hub interior stations                                           */
/* ---------------------------------------------------------------------- */

export type HubStationId =
  | "identity"
  | "city-system"
  | "trusttorch"
  | "capabilities"
  | "gateway";

export type HubPanelBlock =
  | { type: "paragraph"; text: string }
  | { type: "stats"; items: ProjectStat[] }
  | { type: "chips"; items: readonly string[] }
  | {
      type: "links";
      items: { label: string; href: string; kind: "internal" | "email" | "external" }[];
    }
  | { type: "note"; text: string };

export interface HubStation {
  id: HubStationId;
  /** Short spatial label rendered in WebGL — details live in the HTML panel. */
  spatialTag: string;
  spatialTitle: string;
  panel: {
    kicker: string;
    title: string;
    blocks: HubPanelBlock[];
  };
}

/**
 * Reading content for the Command Hub stations, in the visitor's priority
 * order: identity → city meaning → featured project → districts → skills →
 * actions. Placement (angles/geometry) is a visual concern and lives in the
 * CommandHubInterior component, not here.
 */
export const HUB_STATIONS: Record<HubStationId, HubStation> = {
  identity: {
    id: "identity",
    spatialTag: "OPERATOR",
    spatialTitle: PROFILE.name,
    panel: {
      kicker: "OPERATOR PROFILE",
      title: PROFILE.name,
      blocks: [
        { type: "paragraph", text: PROFILE.title },
        { type: "paragraph", text: PROFILE.intro },
        {
          type: "links",
          items: [{ label: `EMAIL — ${PROFILE.email}`, href: `mailto:${PROFILE.email}`, kind: "email" }],
        },
      ],
    },
  },
  "city-system": {
    id: "city-system",
    spatialTag: "THE SYSTEM",
    spatialTitle: "What is Data City?",
    panel: {
      kicker: "DATA CITY — THE SYSTEM",
      title: "A workflow you can walk through",
      blocks: [
        { type: "paragraph", text: CITY_NARRATIVE.premise },
        { type: "paragraph", text: CITY_NARRATIVE.howToExplore },
      ],
    },
  },
  trusttorch: {
    id: "trusttorch",
    spatialTag: "FEATURED PROJECT",
    spatialTitle: FEATURED_PROJECT.title,
    panel: {
      kicker: "FEATURED PROJECT — REAL WORK",
      title: `${FEATURED_PROJECT.title} — ${FEATURED_PROJECT.subtitle}`,
      blocks: [
        { type: "paragraph", text: FEATURED_PROJECT.summary },
        { type: "stats", items: FEATURED_PROJECT.stats },
        { type: "paragraph", text: FEATURED_PROJECT.exclusionDetail },
        { type: "paragraph", text: `Sources: ${FEATURED_PROJECT.sources}` },
        { type: "paragraph", text: FEATURED_PROJECT.validation },
        { type: "chips", items: FEATURED_PROJECT.methods },
        { type: "paragraph", text: FEATURED_PROJECT.outcome },
        { type: "note", text: FEATURED_PROJECT.note },
      ],
    },
  },
  capabilities: {
    id: "capabilities",
    spatialTag: "CAPABILITIES",
    spatialTitle: "Core skills",
    panel: {
      kicker: "CORE CAPABILITIES",
      title: "What the operator works with",
      blocks: [
        { type: "chips", items: PROFILE.coreSkills },
        {
          type: "paragraph",
          text: "Each capability is demonstrated by real work across the districts — starting with the featured TrustTorch pipeline in this hall.",
        },
      ],
    },
  },
  gateway: {
    id: "gateway",
    spatialTag: "ACTIONS",
    spatialTitle: "Gateway",
    panel: {
      kicker: "ACTION GATEWAY",
      title: "Where to go next",
      blocks: [
        {
          type: "paragraph",
          text: "Everything essential is reachable from here — and the four other districts each expand one stage of the workflow.",
        },
        {
          type: "links",
          items: [
            { label: "PROJECT REGISTRY — /projects", href: "/projects", kind: "internal" },
            { label: "RESUME — /resume", href: "/resume", kind: "internal" },
            { label: "QUICK PORTFOLIO — /portfolio", href: "/portfolio", kind: "internal" },
            { label: `EMAIL — ${PROFILE.email}`, href: `mailto:${PROFILE.email}`, kind: "email" },
            ...availableExternalLinks().map((l) => ({
              label: `${l.label} ↗`,
              href: l.href,
              kind: "external",
            }) as const),
          ],
        },
      ],
    },
  },
};

/** External links that actually exist (approved public URLs only). */
export function availableExternalLinks(): { label: string; href: string }[] {
  return [
    { label: "GITHUB", href: PROFILE.links.github },
    { label: "LINKEDIN", href: PROFILE.links.linkedin },
    { label: "KAGGLE", href: PROFILE.links.kaggle },
  ];
}

/** Non-interactive status line for links that don't exist yet, or null. */
export function pendingExternalLinkNote(): string | null {
  return null;
}
