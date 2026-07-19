import type { DistrictId } from "./districts";
import { PROFILE } from "./profile";

/**
 * Interior content for every district. Exhibits are honest by design: they
 * describe capabilities, status and policy, never fabricated case studies.
 * Real project write-ups replace reserved exhibits milestone by milestone.
 */

export interface InteriorExhibit {
  title: string;
  /** Short category chip rendered above the title. */
  tag: string;
  body: string;
}

export interface InteriorSpec {
  id: DistrictId;
  /** Name of the room itself, e.g. "Operations Floor". */
  hall: string;
  /** One-line introduction shown above the central console. */
  intro: string;
  exhibits: InteriorExhibit[];
  /** Optional site route this interior links out to. */
  route?: string;
  routeLabel?: string;
}

/** Where the explorer appears inside a district (near the exit gate). */
export const INTERIOR_SPAWN: [number, number, number] = [0, 0.6, 8];
/** Plaza radius the explorer returns to when leaving an interior. */
export const ENTRANCE_RADIUS = 23;
/** Inner radius of the octagonal interior room. */
export const ROOM_RADIUS = 13;
/** World position of the exit gate inside the room. */
export const EXIT_GATE_POSITION: [number, number, number] = [0, 0, 12.3];
/** Distance from the exit gate that shows the leave prompt. */
export const EXIT_NEAR_RADIUS = 2.6;

export const INTERIORS: Record<DistrictId, InteriorSpec> = {
  "command-hub": {
    id: "command-hub",
    hall: "Operations Floor",
    intro:
      "Projects headquarters. Case studies deploy to these bays as they are documented; nothing ships as filler.",
    route: "/projects",
    routeLabel: "OPEN PROJECT REGISTRY",
    exhibits: [
      {
        title: "Deployment Bays",
        tag: "STATUS - RESERVED",
        body: "Three bays stand ready for shipped project case studies, each with its context, data work and outcome. Every bay deploys with its own milestone.",
      },
      {
        title: "Documentation Pipeline",
        tag: "IN PROGRESS",
        body: "Real work is written up only after it clears review. When a case study is verified, it moves from this pipeline to a deployment bay with its data story intact.",
      },
      {
        title: "The No-Filler Pledge",
        tag: "POLICY",
        body: "Nothing is published in Data City just to fill space. An empty bay stays honestly empty until real work is ready to stand in it.",
      },
      {
        title: "Direct Channel",
        tag: "CONTACT",
        body: `Want the details before they deploy? Reach the operator directly at ${PROFILE.email}.`,
      },
    ],
  },
  "dashboard-district": {
    id: "dashboard-district",
    hall: "Dashboard Broadcast Floor",
    intro:
      "Control room of the BI tower. Business Intelligence, dashboards and reporting turn analysis into decisions here.",
    route: "/portfolio",
    routeLabel: "OPEN QUICK PORTFOLIO",
    exhibits: [
      {
        title: "Business Intelligence",
        tag: "CAPABILITY",
        body: "Business questions are translated into measurable views: clear KPIs, useful comparisons and reporting that makes the next decision easier.",
      },
      {
        title: "Dashboards & Reporting",
        tag: "CAPABILITY",
        body: "Dashboards are framed as working instruments, not decoration. Layout, visual hierarchy and honest scales come before ornament.",
      },
      {
        title: "Analytical Thinking",
        tag: "METHOD",
        body: "The district moves from question to evidence to report: define the decision, inspect the data, then choose the simplest display that can carry the truth.",
      },
      {
        title: "Static Route",
        tag: "ROUTE",
        body: "The Quick Portfolio page is the flat panel for this district: identity, education, skills and the city map without entering the 3D experience.",
      },
    ],
  },
  "insights-tower": {
    id: "insights-tower",
    hall: "Analytics Direction Deck",
    intro:
      "The tower connects education, analytical direction and the resume-request route without adding unverified credentials.",
    route: "/resume",
    routeLabel: "OPEN CREDENTIALS ARCHIVE",
    exhibits: [
      {
        title: "Master's Direction",
        tag: "EDUCATION",
        body: "Master's, Data Science & Business Intelligence at EDC Paris Business School. No dates, grades or thesis details are published because none were supplied.",
      },
      {
        title: "Business Foundation",
        tag: "EDUCATION",
        body: "Bachelor's, Business and Management at the University of Portsmouth. The business background frames the analytics work around decisions, not just models.",
      },
      {
        title: "Analytics & Machine Learning",
        tag: "CAPABILITY",
        body: "Machine Learning belongs here as a disciplined capability: features, validation and the honest question of whether a simpler baseline already wins.",
      },
      {
        title: "Resume Route",
        tag: "ROUTE",
        body: "The Credentials Archive lists the verified education and keeps the resume PDF honest: no file is published yet, so the route asks visitors to request it by email.",
      },
    ],
  },
  "python-labs": {
    id: "python-labs",
    hall: "Knowledge Laboratory",
    intro:
      "A focused lab for Python, Data Analysis, Machine Learning and Natural Language Processing as capability exhibits.",
    exhibits: [
      {
        title: "Python",
        tag: "CAPABILITY",
        body: "Python is the working language for collection, cleaning, analysis and repeatable scripts. The lab treats code as a way to make evidence easier to inspect.",
      },
      {
        title: "Data Analysis",
        tag: "CAPABILITY",
        body: "Exploration starts here: inspect the structure, question the outliers, separate signal from noise and keep the method visible.",
      },
      {
        title: "Machine Learning",
        tag: "CAPABILITY",
        body: "Models are framed as tools inside a wider workflow: data preparation, baseline checks, validation and clear limits before any result is trusted.",
      },
      {
        title: "Natural Language Processing",
        tag: "CAPABILITY",
        body: "NLP appears as text-focused analysis: cleaning, filtering, labelling and preparing language data for responsible interpretation.",
      },
    ],
  },
  "knowledge-library": {
    id: "knowledge-library",
    hall: "Reading Rotunda",
    intro:
      "The city's memory: verified education, continuous learning and a light glimpse of the person behind the work.",
    exhibits: [
      {
        title: "Verified Education",
        tag: "EDUCATION",
        body: "Master's in Data Science & Business Intelligence at EDC Paris Business School, and Bachelor's in Business and Management at the University of Portsmouth.",
      },
      {
        title: "Continuous Learning",
        tag: "METHOD",
        body: "Continuous Learning is an approved skill here. The library keeps that orientation practical: read, build, check, revise.",
      },
      {
        title: "Personal Texture",
        tag: "PERSONALITY",
        body: "Creating, developing, chess, reading and skiing sit lightly in the archive. They are personality signals, not a substitute for project proof.",
      },
      {
        title: "Public Profiles",
        tag: "ROUTE",
        body: "LinkedIn and Kaggle are verified public routes for the wider profile. Project claims still publish only after owner verification.",
      },
    ],
  },
};
