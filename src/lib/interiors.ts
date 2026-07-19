import type { DistrictId } from "./districts";
import { PROFILE } from "./profile";

/**
 * Interior content for every district. Exhibits are honest by design: they
 * describe capabilities, status and policy — never fabricated case studies.
 * Real project write-ups replace STATUS exhibits milestone by milestone
 * (the site-wide "no filler" pledge).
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
      "Projects headquarters. Case studies deploy to these bays as they are documented — nothing ships as filler.",
    route: "/projects",
    routeLabel: "OPEN PROJECT REGISTRY",
    exhibits: [
      {
        title: "Deployment Bays",
        tag: "STATUS — RESERVED",
        body: "Three bays stand ready for shipped project case studies — each with its context, data work and outcome. Every bay deploys with its own milestone.",
      },
      {
        title: "Documentation Pipeline",
        tag: "IN PROGRESS",
        body: "Real work is being written up right now. When a case study clears review it moves straight from this pipeline to a deployment bay, data story intact.",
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
    hall: "Broadcast Floor",
    intro:
      "Control room of the BI tower. Dashboards, reporting systems and visual analytics are broadcast from here.",
    route: "/portfolio",
    routeLabel: "OPEN QUICK PORTFOLIO",
    exhibits: [
      {
        title: "Business Intelligence",
        tag: "CAPABILITY",
        body: "Dashboards and reporting systems that turn raw tables into decisions — KPI design, drill-down paths and refresh pipelines that people actually use.",
      },
      {
        title: "Visual Analytics",
        tag: "CAPABILITY",
        body: "Charts built to answer questions, not decorate slides. Layout, visual hierarchy and honest scales come before ornament.",
      },
      {
        title: "Screens Warming Up",
        tag: "STATUS",
        body: "The tower's live screens light up when real dashboards ship. Until then it broadcasts intent — never placeholder charts.",
      },
      {
        title: "The Fast Lane",
        tag: "SHORTCUT",
        body: "Short on time? The Quick Portfolio page carries the essentials of this whole city on a single flat page — no 3D required.",
      },
    ],
  },
  "insights-tower": {
    id: "insights-tower",
    hall: "Modelling Deck",
    intro:
      "The tallest structure in the city computes statistical analysis, forecasting and machine-learning models.",
    route: "/resume",
    routeLabel: "OPEN CREDENTIALS ARCHIVE",
    exhibits: [
      {
        title: "Statistical Analysis",
        tag: "CAPABILITY",
        body: "From exploratory analysis to hypothesis testing — conclusions sized to the evidence, with uncertainty stated rather than hidden.",
      },
      {
        title: "Machine Learning",
        tag: "CAPABILITY",
        body: "Predictive models built end to end: features, training, validation and the honest question of whether a simpler baseline already wins.",
      },
      {
        title: "Forecasting",
        tag: "CAPABILITY",
        body: "Time-series work that separates signal from seasonality — the orbital ring above the tower marks models currently in training.",
      },
      {
        title: "Credentials Archive",
        tag: "STATUS",
        body: "The full resume — experience, education, certifications and a downloadable PDF — publishes with an upcoming milestone. Until then, request it by email.",
      },
    ],
  },
  "python-labs": {
    id: "python-labs",
    hall: "Research Reactor",
    intro:
      "Experiments, notebooks, automation tools and libraries are prototyped inside the containment rings.",
    exhibits: [
      {
        title: "Notebooks & Experiments",
        tag: "CAPABILITY",
        body: "Exploratory work happens in notebooks first — quick hypotheses, honest dead ends and the occasional result worth graduating to production.",
      },
      {
        title: "Automation Tools",
        tag: "CAPABILITY",
        body: "Python scripts and small tools that remove manual steps from data workflows — the boring work that keeps pipelines trustworthy.",
      },
      {
        title: "Containment Protocol",
        tag: "POLICY",
        body: "Experiments graduate to production — and to the Command Hub registry — only after they survive review. Failed experiments stay in the lab.",
      },
      {
        title: "Lab Journal",
        tag: "STATUS",
        body: "Published experiments and library write-ups will be logged on this wall as they clear containment, one milestone at a time.",
      },
    ],
  },
  "knowledge-library": {
    id: "knowledge-library",
    hall: "Reading Rotunda",
    intro:
      "The city's memory. Certifications, study notes and learning paths are archived on these data shelves.",
    exhibits: [
      {
        title: "Continuous Learning",
        tag: "METHOD",
        body: "Data work changes fast; the rotunda exists because keeping up is part of the job, not an afterthought.",
      },
      {
        title: "Certifications Shelf",
        tag: "STATUS",
        body: "Earned certifications are being catalogued and will be shelved here with dates and issuers — real records only.",
      },
      {
        title: "Study Notes",
        tag: "STATUS",
        body: "Condensed notes from courses and books join the archive as they are cleaned up for public reading.",
      },
      {
        title: "Learning Path",
        tag: "METHOD",
        body: "Fundamentals before frameworks: statistics and SQL underneath, Python throughout, and tools chosen for the problem — not the trend.",
      },
    ],
  },
};
