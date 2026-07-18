export type DistrictId =
  | "python-labs"
  | "dashboard-district"
  | "insights-tower"
  | "knowledge-library"
  | "command-hub";

export interface District {
  id: DistrictId;
  name: string;
  role: string;
  description: string;
  accent: string;
  /** Angle around the plaza in radians (0 = toward the default camera). */
  angle: number;
  /** World position of the district site. */
  position: [number, number, number];
  /** Camera pose used when the visitor focuses this district. */
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  /** Height of the holographic label above the site. */
  labelHeight: number;
}

export const CITY_RADIUS = 34;

const DEG = Math.PI / 180;

function polar(angle: number, radius: number, y = 0): [number, number, number] {
  return [Math.sin(angle) * radius, y, Math.cos(angle) * radius];
}

function makeDistrict(
  base: Omit<District, "position" | "cameraPosition" | "cameraTarget" | "angle"> & {
    angleDeg: number;
    focusHeight: number;
  },
): District {
  const angle = base.angleDeg * DEG;
  const camAngle = angle - 16 * DEG;
  return {
    id: base.id,
    name: base.name,
    role: base.role,
    description: base.description,
    accent: base.accent,
    labelHeight: base.labelHeight,
    angle,
    position: polar(angle, CITY_RADIUS),
    cameraPosition: polar(camAngle, 11, 6),
    cameraTarget: polar(angle, CITY_RADIUS, base.focusHeight),
  };
}

export const DISTRICTS: District[] = [
  makeDistrict({
    id: "command-hub",
    name: "Command Hub",
    role: "Projects & deployment headquarters",
    description:
      "The operational core of Data City. Every shipped project, pipeline and deployment is coordinated from this hexagonal control complex. Interior access opens in a later milestone.",
    accent: "#ff6a5f",
    angleDeg: 36,
    focusHeight: 7,
    labelHeight: 15,
  }),
  makeDistrict({
    id: "dashboard-district",
    name: "Dashboard District",
    role: "Data visualisation & BI tower",
    description:
      "A tower of live data screens. Business intelligence work — dashboards, reporting systems and visual analytics — is broadcast from its illuminated facades.",
    accent: "#37e0ff",
    angleDeg: 108,
    focusHeight: 9,
    labelHeight: 20,
  }),
  makeDistrict({
    id: "insights-tower",
    name: "Insights Tower",
    role: "Analytics & modelling centre",
    description:
      "The tallest structure in the city. Statistical analysis, forecasting and machine-learning models are computed here — the orbital ring marks models in training.",
    accent: "#a78bff",
    angleDeg: 180,
    focusHeight: 11,
    labelHeight: 26,
  }),
  makeDistrict({
    id: "python-labs",
    name: "Python Labs",
    role: "Experimental research facility",
    description:
      "A research reactor for Python. Experiments, notebooks, automation tools and libraries are prototyped inside its containment rings before graduating to production.",
    accent: "#3ef2a9",
    angleDeg: 252,
    focusHeight: 6,
    labelHeight: 14,
  }),
  makeDistrict({
    id: "knowledge-library",
    name: "Knowledge Library",
    role: "Futuristic archive & learning space",
    description:
      "The city's memory. Certifications, study notes and learning paths are archived in the rotunda's data shelves — a record of continuous professional growth.",
    accent: "#ffb45c",
    angleDeg: 324,
    focusHeight: 7,
    labelHeight: 16,
  }),
];

export const DISTRICT_MAP: Record<DistrictId, District> = Object.fromEntries(
  DISTRICTS.map((d) => [d.id, d]),
) as Record<DistrictId, District>;

export const OVERVIEW_POSE = {
  position: [0, 11, 44] as [number, number, number],
  target: [0, 4.5, 0] as [number, number, number],
};

export const INTRO_POSE = {
  position: [0, 74, 132] as [number, number, number],
  target: [0, 10, 0] as [number, number, number],
};
