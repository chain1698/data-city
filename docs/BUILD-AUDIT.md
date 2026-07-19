# Data City — Complete Build Knowledge Base & Session Audit

> **Audience:** coding agents and developers joining this project.
> **Scope:** the ENTIRE build to date — Milestone 1 (foundation), the entry-flow
> bug forensics, Milestone 2 (playable character), Milestone 3 (district
> interiors, commit `71f76e2`) and Milestone 4 (Command Hub narrative vertical
> slice, commit `1fba93c`) — plus every architectural invariant, content rule,
> environment gotcha and verification recipe those sessions established.
> **Rule of precedence:** if code and this document disagree, the code is truth —
> then update this file.

---

# PART A — ORIENTATION

## A1. Project snapshot

| Item | Value |
|---|---|
| Project | **Data City** — Majid Chemali's interactive 3D portfolio (Data Science / BI) |
| Location | `C:\Users\X\Desktop\DataCity\data-city` |
| Framework | Next.js **16.2.10** (App Router, **Turbopack default**), React **19.2.4**, TypeScript 5 |
| Styling | Tailwind CSS **4** (CSS-first config via `@theme inline` in `globals.css`) |
| 3D | three **0.185**, @react-three/fiber **9.6**, drei **10.7**, @react-three/rapier **2.2** (WASM rapier3d-compat 0.12), @react-three/postprocessing **3.0** |
| State | zustand **5** (`src/lib/store.ts`) + module-level frame-data singletons |
| Animation | GSAP **3.15** — landing/loading overlays ONLY (see §H4); newer overlays use plain CSS + timeouts |
| Fonts | Geist + Geist Mono via `next/font/google` (only external asset in the project) |
| Assets | **Zero** downloaded models/textures/audio — everything procedural (primitives + canvas-generated textures) |
| Scripts | `npm run dev` / `build` / `start` / `lint` (bare `eslint`); typecheck: `npx tsc --noEmit` |
| Routes | `/` (3D experience), `/portfolio`, `/projects`, `/resume` — all prerendered static |
| Repo rule | `AGENTS.md` (via `CLAUDE.md`): this Next.js version has breaking changes — consult `node_modules/next/dist/docs/` before writing Next-specific code |

### Dependency rationale (why each package exists)

| Package | Why |
|---|---|
| three / fiber / drei | The world. drei used for: `MeshReflectorMaterial`, `Html`, `useCursor`, `Sparkles`, `Stars`, `PerformanceMonitor`. |
| @react-three/rapier | Character physics (M2+). **Deliberately not installed until M2** — M1 had no physics, keeping the bundle lean was a stated principle. |
| @react-three/postprocessing | Bloom only — the single cheapest "premium neon" lever. Quality-gated; off on the low tier. |
| zustand | One store for all UI/game state that React renders from. |
| gsap | Landing entrance + loading overlay timelines. |

## A2. Build timeline

| Phase | Git | What shipped |
|---|---|---|
| **M1 — Foundation** | (pre-git, later folded into `218d023`) | Landing experience, lazy 3D city (plaza + 5 districts + skyline + fog + HUD), quality tiers, WebGL/mobile fallbacks, `/portfolio` `/projects` `/resume` routes |
| **Bugfix — entry flow** | (same) | Root-caused & fixed the vanishing ENTER DATA CITY button (GSAP `.from()` stranding, §H1); robust device/WebGL detection; dev status strip; loading watchdog |
| **M2 — Playable character** | `218d023` | rapier physics, procedural explorer, third-person camera, world colliders, nav markers, E-inspect, controls guide, `__DC_DEBUG` automation handle |
| **M3 — District interiors** | `71f76e2` | Interior room shell + fade transitions, F-to-enter / E-to-exit, per-district exhibit content, canvas-remount self-heal |
| **M4 — Narrative slice** | `1fba93c` | `profile.ts` content layer, skippable intro captions, Command Hub flagship interior (5 stations + reading panels), TrustTorch project content, spawn moved to Command Hub entrance |

Working tree after `1fba93c`: clean (this `docs/` folder is the only untracked addition).

## A3. How to run and verify

```bash
npm run dev            # http://localhost:3000  (dev strip visible bottom-left)
npm run lint           # bare eslint (Next 16 removed `next lint`)
npx tsc --noEmit       # typecheck — the authority over stale IDE diagnostics
npm run build          # Turbopack production build; 5 static routes expected
```

Manual smoke path: landing → ENTER DATA CITY → loading → intro captions (first
visit) → spawn at Command Hub entrance → WASD/Shift/Space/mouse → F to enter the
hub → walk to stations, E to read, Esc to close → E at exit gate → EXIT
EXPLORATION → back to landing. Automated equivalent: §I.

---

# PART B — PRODUCT & CONTENT (BINDING RULES)

## B1. The experience flow

```
Landing (/)                     LandingScreen (GSAP entrance + watchdog)
  └─ ENTER DATA CITY
       └─ mode "entering"       CityCanvas mounts behind LoadingOverlay (~2.7s)
            └─ mode "city"      Hud mounts
                 ├─ FIRST VISIT: IntroOverlay — 3 captions ≈7s, skippable
                 │    (Enter / Space / Escape / SKIP button)
                 │    completeIntro() → localStorage "data-city-intro-seen"
                 ├─ RETURNING:   plain 4.5s cinematic descent (CityScene timer)
                 └─ handoff → controlMode "player"
                      Player spawns at the COMMAND HUB ENTRANCE, facing the hub
                      ├─ E  = inspect nearby district (info panel)
                      ├─ F  = enter nearby district (fade → interior)
                      └─ inside Command Hub: 5 stations, E = open reading panel
                           movement PAUSES while a reading panel is open
                           E at exit gate / Esc = leave interior
Non-WebGL / mobile → mode "index" (DistrictIndex, no 3D)
```

**Escape priority (strict, binding):**
1. Skip the intro (if playing)
2. Close the reading panel (`hubPanel`)
3. Close the district panel / end cinematic focus (`closePanel`)
4. Exit the interior (`requestInterior(null)`)
5. Escape NEVER exits exploration; only the EXIT EXPLORATION button does.

## B2. Design direction (from the owner's brief — still binding)

Premium futuristic city, cinematic scale, neon architecture, wet reflective
streets done cheaply, deep fog, strong silhouettes, holographic UI, custom
DataWithMajid identity. **Every visual element must represent data, analytics,
BI, Python, projects or professional growth.** No combat, no weapons, no
meaningless sci-fi clutter, no generic gaming template. Performance philosophy:
*the illusion of a huge city from a small optimised world.*

**Prohibited features (project direction):** vehicles/traffic (unbuilt, was
"premature"), NPCs, sound system, multiplayer, marketplaces, ads,
subscriptions, paid buildings, social features, complicated lore that hides the
portfolio, ray tracing, huge textures, hundreds of dynamic lights.

## B3. Content rules (user-mandated, permanent — DO NOT VIOLATE)

1. **No filler, ever.** The site publicly pledges it. Empty bays stay honestly
   empty. Exhibits describe capabilities/status/policy — never invented case
   studies.
2. **Never invent:** metrics, accuracy scores, revenue/business impact, client
   names, employment history, user counts, deployment claims, extra data
   sources, extra validation results, achievements, URLs.
3. **All professional content lives in `src/lib/profile.ts`.** Components and
   pages render content; they never own it. Never hardcode biography, contact,
   skills, narrative or project facts elsewhere.
4. **External links:** `PROFILE.links.github` / `.linkedin` are `null` until
   real URLs are supplied. Null links must never render as anything clickable.
   The gateway panel shows one muted non-interactive note via
   `pendingExternalLinkNote()`. Adding a real URL is a one-line change — the UI
   adapts automatically (marked `↗ EXTERNAL`, `rel="noopener"`).
5. **Email (approved):** `majidcamille1698@gmail.com` — exists exactly once in
   src, in `profile.ts`.
6. **Approved identity text** (shortenable, meaning immutable): "Majid Chemali
   is a Data Science and Business Intelligence master's student with a
   background in Business and Management. He builds clear, evidence-based
   analytics workflows, dashboards and data products that transform complex
   information into useful business decisions."
7. **Approved city premise:** "Data City is a visual representation of Majid's
   professional workflow. Each district represents a stage in transforming raw
   information into reliable analysis, clear insights and useful business
   decisions." Sci-fi flavour supports atmosphere but never obscures portfolio
   content.

### TrustTorch — the ONLY approved project facts

| Fact | Value |
|---|---|
| Title | TrustTorch — Ethical AI Discussion Data Pipeline |
| Nature | Independent research project — **explicitly NOT a commercial engagement** |
| Posts collected | 2,904 |
| Duplicates removed | 64 |
| Records excluded | 280 (= 261 sensitive-content + 19 technical off-topic) |
| Posts retained | 2,560 (2,904 − 64 − 280 ✓) |
| Sources | Hacker News + Stack Exchange (AI, Data Science, Stack Overflow sites) |
| Validation | 10 labelled records: 9/10 pure relevance, 10/10 policy-adjusted |
| Methods | Python processing; API collection; cleaning & dedup; conservative relevance filtering; sensitive-content handling; manual validation; audit logging; reproducible CSV outputs |
| Outcome | Documented, validated dataset of 2,560 posts with exclusion records, manual overrides and cleaning summaries preserved for auditability |

District workflow stages (M4 narrative): Python Labs = *Collect & prepare* ·
Insights Tower = *Model & forecast* · Dashboard District = *Visualise & report* ·
Knowledge Library = *Learn & document* · Command Hub = *Decide & deliver*.

---

# PART C — ARCHITECTURE

## C1. Mode routing & lazy loading

- `src/app/page.tsx` stays a **Server Component** shell rendering
  `HomeExperience` (client). Landing ships **zero WebGL code**.
- `HomeExperience` is the mode router. The whole Three.js world loads via
  `dynamic(() => import("…/CityCanvas"), { ssr: false })` — legal only inside a
  Client Component in Next 16 (a Server Component with `ssr:false` is a build
  error; this is documented in the bundled Next docs).
- Capability detection is a **`useSyncExternalStore`** with a module-level
  cached snapshot (server snapshot `null` → hydration-safe; invalidated on
  `resize`; re-checked at click time). Mobile = *touch-only device*
  (`pointer: coarse` **and no** `any-pointer: fine` — touchscreen desktops stay
  3D) **or** width < 640px. WebGL probe = `canvas.getContext("webgl2") ??
  getContext("webgl")` in try/catch.
- No WebGL → landing swaps the primary CTA for an amber explanation + "USE
  LIGHTWEIGHT MODE" button (never a silent dead end). Mobile/no-WebGL both land
  in mode `"index"` → `DistrictIndex` (scrollable HTML district cards).
- Z-layers: canvas container `fixed inset-0 z-0` (creates a stacking context so
  drei `Html` labels can never overlay the HUD) · HUD `z-20` · landing/index
  `z-30` · loading overlay `z-40` · dev strip `z-50`.

## C2. The zustand store (`src/lib/store.ts`) — complete shape

```ts
mode:            "landing" | "entering" | "city" | "index"
controlMode:     "cinematic" | "player"
activeDistrict:  DistrictId | null   // cinematic focus target
panelDistrict:   DistrictId | null   // district info panel open
nearbyDistrict:  DistrictId | null   // player within 12.5 of a district
navTarget:       DistrictId | null   // chip-set navigation objective
interior:        DistrictId | null   // committed interior
interiorTransition: { target: DistrictId | null } | null  // fade in flight
nearExit:        boolean             // at the interior exit gate
introActive:     boolean             // captions playing
hubNearby:       HubStationId | null // within 3.4 of a hub station
hubPanel:        HubStationId | null // reading panel open (PAUSES MOVEMENT)
controlsHelpVisible: boolean
quality:         "auto" | "high" | "medium" | "low"   // user setting, persisted
autoTier:        "high" | "medium" | "low"            // used when quality=auto
reducedMotion:   boolean
canvasReady:     boolean             // WebGL context created (dev strip)
```

Action semantics that matter:

- `setMode()` resets the ENTIRE exploration session (control mode, panels,
  interior, intro flag, hub state) — re-entry always replays the cinematic
  reveal (the intro itself is persisted separately and does not replay).
- `requestInterior(target)` — player mode only; ignored while a transition is
  in flight or `target === interior`; clears panel + navTarget.
  `commitInterior()` applies the world swap mid-blackout;
  `endInteriorTransition()` after fade-in.
- `focusDistrict()` (cinematic flight + panel) is a no-op inside an interior,
  during a transition, or during the intro.
- `resumeExploration()` / `closePanel()` — closing a cinematic-focus panel also
  resumes player control (single mental model: X/Esc always "goes back").
- `startIntro()` / `completeIntro()` — completeIntro persists the seen flag,
  clears `introActive` and performs the player handoff itself (if still
  cinematic with no focus flight).
- localStorage keys: `data-city-quality`, `data-city-intro-seen` — all access
  wrapped in try/catch (private-mode safe).

## C3. The frame-data layer — deliberately NOT React state

`src/lib/playerState.ts` and `src/lib/useMovementInput.ts` export **module-level
mutable singletons** (`playerState`, `movementInput`). They change every frame
and must never trigger renders:

- `playerState`: `position` (Vector3, feet), `cameraPosition` (Vector3),
  `grounded`, `body` (raw rapier handle for raycast exclusion), `snapYaw`
  (one-shot teleport→camera contract), `lastDelta` (diagnostics).
- `PLAYER_SPAWN` = Command Hub entrance `polar(36°, ENTRANCE_RADIUS 23)` ≈
  `(13.52, 0.4, 18.61)`, `PLAYER_SPAWN_HEADING` = the hub angle (facing it).
  Interior exits, respawns and quality-tier canvas remounts all reuse this one
  verified-safe position.
- `movementInput`: forward/back/left/right/sprint booleans + `jumpQueued`
  (set on Space keydown, consumed+cleared every physics frame).

Rules: consumers read these inside `useFrame` or poll at low rate (DevStatus
polls `grounded` at 250ms). Store writes from `useFrame` happen **only on
change** (nearbyDistrict, nearExit, hubNearby, help-fade) — never per frame.

`snapYaw` contract: after any teleport, PlayerCharacter sets
`snapYaw = heading + π`; CameraRig consumes it once — re-aims the orbit yaw,
resets pitch, and **copies** (not lerps) the damped pos/target for one frame so
a fade never reveals a camera flying across the world.

Why singletons and not hook-returned refs: the React-Compiler lint rules
(§H5) forbid mutating hook-returned values inside `useFrame`. Module singletons
are the sanctioned pattern here (exactly one player exists).

## C4. File inventory (every source file, what it owns)

### `src/lib/`

| File | Responsibility |
|---|---|
| `profile.ts` | **Single source of truth for ALL professional/narrative content** (§B3): `PROFILE` (identity, approved intro, email, nullable links, core skills), `CITY_NARRATIVE` (premise, how-to, district stages, intro captions), `FEATURED_PROJECT` (TrustTorch), `HUB_STATIONS` (typed reading-panel content), `availableExternalLinks()`, `pendingExternalLinkNote()`. |
| `districts.ts` | The five districts: id/name/role/description/accent + polar layout around `CITY_RADIUS = 34` + cinematic camera poses (`camAngle = angle − 16°`, radius 11, height 6) + `OVERVIEW_POSE` (0,11,44 → 0,4.5,0) + `INTRO_POSE` (0,74,132 → 0,10,0) + `labelHeight` per district. |
| `interiors.ts` | Generic interior specs per district (hall name, intro line, 4 exhibits, optional route link) + room constants: `INTERIOR_SPAWN [0,0.6,8]`, `ENTRANCE_RADIUS 23`, `ROOM_RADIUS 13`, `EXIT_GATE_POSITION [0,0,12.3]`, `EXIT_NEAR_RADIUS 2.6`. |
| `store.ts` | The zustand store (§C2) + `readStoredQuality()`, `readIntroSeen()`, `resolveTier()`. |
| `playerState.ts` | Frame-data singletons + spawn constants (§C3). |
| `useMovementInput.ts` | `movementInput` singleton + `useMovementInput()` hook that attaches window key listeners (WASD/arrows, Shift, Space). preventDefault on handled keys (stops page scroll); ignores typing targets (`INPUT`/`TEXTAREA`/`SELECT`/contentEditable); Space on a focused button/link keeps native activation; resets all flags on window blur and unmount. |
| `quality.ts` | `QUALITY_PRESETS` per tier (§G1) + labels + cycle order. |
| `textures.ts` | Procedural canvas textures (client-only, call inside useMemo): `createWindowTexture(seed)` (128×256 lit-window grid, deterministic LCG, used as map+emissiveMap), `createSkylineCardTexture()` (1024×256 silhouette skyline with lit specks), `createPlazaTexture(accent)` (512² circuit-board grid). All sRGB. |

### `src/components/home/`

| File | Responsibility |
|---|---|
| `HomeExperience.tsx` | Mode router + capability detection (§C1). Renders DevStatus behind `process.env.NODE_ENV === "development"`. |
| `LandingScreen.tsx` | GSAP entrance timeline **with the 4.5s watchdog `ctx.revert()`** (§H1/H4). Reads `prefers-reduced-motion` directly from matchMedia (deps `[]` — never recreate mid-flight). Primary ENTER DATA CITY button above the three secondary links; no-WebGL variant swaps in the lightweight CTA. Title letters are per-char spans in `overflow-hidden` wrappers (space char = ` `). |
| `LoadingOverlay.tsx` | GSAP progress bar (~2s) + status lines + fade; `onDone` → mode "city". Watchdog `setTimeout` force-completes if the timeline ever stalls — the visitor can never be trapped. |
| `DistrictIndex.tsx` | Non-3D fallback: reason banner (mobile vs no-webgl), five district cards, route links, back button. |
| `DevStatus.tsx` | Dev-only strip: device / webgl / mode / canvas / control / grounded (250ms poll) / near / target / interior / tier. Dead-code-eliminated in prod. |

### `src/components/city/`

| File | Responsibility |
|---|---|
| `CityCanvas.tsx` | R3F `<Canvas>`: dpr from preset, `powerPreference: "high-performance"`, `stencil: false`, fov 55, far 420, start at `INTRO_POSE`. **Remounts via React `key` when the antialias flag flips between tiers** (context-creation flag, §G2). Hosts `PerformanceMonitor` (auto-tier degradation, `flipflops={2}`, only when quality="auto") and `EffectComposer`+`Bloom` (`mipmapBlur`, intensity 0.7, `luminanceThreshold 1.05`, radius 0.75, multisampling 0) when the preset allows. `onCreated` → `canvasReady`; `onPointerMissed` → clear activeDistrict. |
| `CityScene.tsx` | Scene root: background/fogExp2 `#060a13` density 0.0085, hemisphere `#39557e/#0a0f1c` 0.55 + directional `#9db8e8` 0.7 from (36,54,20) — the entire "baked-looking" light rig. `<Physics gravity={[0,-22,0]} colliders={false}>`. Cinematic→player handoff timer (4.5s, **suppressed while `introActive`** — IntroOverlay owns that handoff). Swaps plaza ⇄ `InteriorScene` on `store.interior`; Skyline/Stars are plaza-only. |
| `CameraRig.tsx` | One rig, two behaviours (§E2). |
| `Ground.tsx` | 560² dark base plane; plaza disc r 16 (`MeshReflectorMaterial` at preset resolution, or plain glossy on low); emissive rim rings; five roads (plane + two accent-coloured edge light strips per district). |
| `Skyline.tsx` | ONE `InstancedMesh` (70–150 towers by tier, seeded LCG, ring r 58–114, window texture, `frustumCulled=false` — one permanent draw call) + 4 silhouette card planes at r 132 fading into fog. Full dispose on unmount. |
| `DataCore.tsx` | Plaza centrepiece: pedestal, rotating wireframe icosahedron + pulsing emissive core, additive light beam cylinder, cyan point light, tier-gated `Sparkles`. |
| `WorldColliders.tsx` | Entire plaza as ONE fixed body of primitive colliders (§E3). |
| `player/PlayerCharacter.tsx` | The explorer (§E1) + `window.__DC_DEBUG` (dev-only, §I4). |
| `districts/DistrictSite.tsx` | Shared district shell: platform cylinder + emissive rim, accent point light, hover cursor, click (player→panel, cinematic→focus), bobbing nav-marker cone when `navTarget`, drei `Html` label (`distanceFactor 38`, `zIndexRange [10,0]`, status line FOCUSED/OBJECTIVE/DISTRICT). |
| `districts/{PythonLabs,DashboardDistrict,InsightsTower,KnowledgeLibrary,CommandHub}.tsx` | The five buildings (§D2). |

### `src/components/city/interiors/`

| File | Responsibility |
|---|---|
| `InteriorRoom.tsx` | **Shared shell for every interior**: octagonal walls + colliders, floor/ceiling + inlays, corner pillars, wall light strips, exit gate (visual + pulse + proximity → `store.nearExit`), room lighting (ambient fill + 3 point lights — interiors need their own light; the plaza rig barely reaches and low tier has no bloom). Exports `polar()`, `SHELL`, `TRIM`, wall constants. Content renders as children and brings its own colliders (multiple fixed RigidBodies are fine). |
| `InteriorScene.tsx` | Chooses content per district: `CommandHubInterior` for `command-hub`, `GenericInteriorContent` (central console + spinning wireframe core + 4 `ExhibitStand`s) for the other four. **The four non-hub interiors were intentionally NOT redesigned in M4.** |
| `CommandHubInterior.tsx` | Flagship hall. Five stations placed by `STATION_LAYOUT` (placement = visual concern here; content = `HUB_STATIONS` in profile.ts). Per-frame nearest-station check (r 3.4) → `store.hubNearby`; click or E opens `store.hubPanel`. |

### `src/components/hud/` (HTML layer, mounted only in mode "city")

| File | Responsibility |
|---|---|
| `Hud.tsx` | Top bar (brand, ? CONTROLS, GFX cycle, QUICK PORTFOLIO, EXIT EXPLORATION), **all keyboard handling** (E/F/Escape + intro skip — §B1 priority), proximity prompts (district E/F, hub stations, exit gate), district info panel (FOCUS DISTRICT ⇄ RESUME EXPLORATION buttons), interior banner with route link, district chip nav (plaza only, hidden during intro; player mode = nav markers, cinematic = focus), controls guide card (fades on first movement, help button restores), hints. Mounts ReadingPanel, IntroOverlay, InteriorTransition. Starts the intro on mount if unseen and still cinematic. |
| `ReadingPanel.tsx` | Accessible reading dialog for `hubPanel`: `role="dialog"`, focused on open, typed content blocks (paragraph / stats grid / chips / links / note). Internal links = `next/link`; email = `mailto:`; external = `target="_blank" rel="noopener"` visibly marked; notes muted, non-interactive. ESC-CLOSE hint. |
| `IntroOverlay.tsx` | 3 captions × 2.2s ≈ 7s. DOM-imperative text updates (lint-safe, §H5), CSS opacity transitions, `completeIntro()` as the terminal timeout — cannot strand the visitor. SKIP button + "n / 3" progress. A Space-skip clears `movementInput.jumpQueued` so the player doesn't hop on handoff. |
| `InteriorTransition.tsx` | Interior enter/exit fade. Store records the request; this component owns timing: fade to black (380ms) → `commitInterior()` (world swap + teleport unseen) → fade back (total 820ms). Plain CSS, deliberately not GSAP. Label written imperatively so it survives the fade. |

### `src/app/`

`layout.tsx` (metadata "Data City — DataWithMajid", `viewport.themeColor`, Geist
fonts) · `page.tsx` → HomeExperience · `portfolio|projects|resume/page.tsx`
(static, consume `profile.ts`; TrustTorch fills BAY 01 on /projects, bays 2–3
honestly "reserved") · `globals.css` (§C5) · shared `site/SiteNav.tsx`.

## C5. Styling system (`globals.css`)

Tailwind 4 CSS-first: design tokens as CSS vars on `:root`
(`--background #04060c`, `--surface`, `--foreground #dce7f7`, `--muted`,
`--line`, accents `--cyan #37e0ff`, `--violet #a78bff`, `--emerald #3ef2a9`,
`--amber #ffb45c`, `--coral #ff6a5f`) mapped through `@theme inline` so
utilities like `text-cyan`, `border-line`, `bg-surface` exist. Dark-only site
(`color-scheme: dark`).

Shared primitives: `.holo-panel` (blurred gradient card), `.holo-chip`
(interactive chip; `data-active` + `--chip-accent` var), `.exhibit-panel`,
`.district-label` (3D label styling + drop line, `--label-accent`),
`.text-glow-cyan`, `.scanlines` (::after overlay), `.landing-grid`
(perspective-transformed grid floor), `.animate-pulse-soft`, `.animate-drift-up`
— all with `prefers-reduced-motion` overrides.

District accents: python-labs `#3ef2a9` · dashboard-district `#37e0ff` ·
insights-tower `#a78bff` · knowledge-library `#ffb45c` · command-hub `#ff6a5f`.

---

# PART D — THE 3D WORLD (M1 SPEC)

## D1. World geometry

- Coordinate convention: `polar(angle, r)` = `[sin(a)·r, y, cos(a)·r]`; angle 0
  faces the default camera (+z). Pentagon of districts at `CITY_RADIUS 34`,
  angles 36° (command-hub), 108° (dashboard), 180° (insights), 252°
  (python-labs), 324° (library).
- Plaza disc r 16 (the one reflective surface — `MeshReflectorMaterial`
  blur [240,80], mixBlur 0.9, mixStrength 2.4, mirror 0.55, over a circuit
  texture). Emissive rim ring + inner core ring.
- Roads: per district a 4.4-wide plane from plaza edge to platform, dark glossy
  (roughness 0.32/metalness 0.55 = wet sheen from the key light), flanked by two
  thin emissive strips in the district accent (wayfinding by colour).
- District platform: cylinder r 8→8.7, h 0.5, emissive rim ring; buildings sit
  on top with local +z facing the plaza (`rotation-y = angle + π`).
- Skyline illusion: instanced window-lit towers (r 58–114) + 4 silhouette cards
  (r 132) + `fogExp2` 0.0085 + tier-gated drei `Stars`. Fog math at this
  density: ~88% visibility at plaza range, ~60% at the instanced ring, ~20% at
  the cards — the boundary is invisible.
- Emissive discipline: neon uses `emissiveIntensity` 1.1–3 with
  `toneMapped={false}`; Bloom's threshold 1.05 means ONLY these pop. Structural
  materials: `#101a2c` / `#0c1322` / `#18233a`, roughness ~0.5, metalness ~0.35.

## D2. The five district buildings (all primitives, meaning-first)

| District | Silhouette & data meaning |
|---|---|
| **Python Labs** | Research reactor: cylinder vessel + emissive observation band + dome, three rotating containment torus rings (slow, tilting), two lab wings with light strips, feed pipes. |
| **Dashboard District** | BI tower: podium + 12.5-tall shaft wearing a 3×4 grid of emissive "data screens" on two faces (per-screen sine flicker via material refs; a few amber among cyan), broadcast antenna with blinking beacon. |
| **Insights Tower** | Tallest (~26): three tapered segments, corner light strips, tilted orbital torus with a satellite sphere ("models in training"), pulsing spire beacon, 5-bar emissive bar-chart forecourt facing the plaza. |
| **Knowledge Library** | Rotunda: 14 glowing "data shelf" spines around the drum, three stacked roof discs + lantern sphere, 6 orbiting "knowledge cards" (slow ring, bobbing), entrance colonnade with emissive lintel. |
| **Command Hub** | Hex HQ: two flat-shaded hexagonal prisms, 6 status-light planes on the faces, floating rotating command halo (torus), comms mast with cross-arms + hard-blink beacon, deployment pad with pulsing ring. |

Animation style: tiny `useFrame` mutations on refs (rotation, sine pulses) —
zero React state, zero allocations per frame (module-scope scratch vectors).

## D3. DataCore (plaza centrepiece)

Pedestal (has a collider) + rotating wireframe icosahedron + inner pulsing
emissive sphere + additive transparent beam cylinder into the sky + cyan point
light + `Sparkles` (high tier). Represents "the data heart" — also the visual
anchor of the overview shot and an obstacle the autopilot must route around
(§I3.4).

---

# PART E — PLAYER SYSTEMS (M2 SPEC)

## E1. Character

**Visual** (`ExplorerMesh`): ~11 primitive meshes, 3 material recipes — dark
suit `#141d30`, trim `#0c1322`, cyan emissives. Head sphere + emissive visor
bar, capsule torso + chest light, capsule arms/legs pivoted at
shoulders/hips, data-pack box with status strip. ~1.8 units tall, origin at the
feet. Procedural animation in `useFrame`: heading damped toward velocity
direction (shortest-path angle wrap), limb swing `sin(phase)` scaled by
speed-ratio, air pose (legs split), run bob + idle breathing — refs only.

**Physics body**: dynamic RigidBody, `colliders={false}` +
`CapsuleCollider args=[0.55, 0.33]` offset y 0.9, `lockRotations`, friction
0.15. Visual group rotates freely inside the locked body.

**Movement model** (all frame-rate independent):

| Constant | Value |
|---|---|
| Gravity | (0, −22, 0) — snappier than earth for a "small controlled jump" |
| Walk / sprint | 4.2 / 7.6 m/s |
| Acceleration | velocity lerp `1 − e^(−12·Δt)` toward target |
| Jump | vy 7.4, grounded-only, edge-triggered (`jumpQueued` consumed every frame) |
| Grounded | one rapier ray, origin capsule-centre +0.3, length 0.55, `solid`, excludes own body |
| Respawn | y < −10 → `PLAYER_SPAWN`, zero velocity |
| District proximity | nearest within 12.5 → `nearbyDistrict` (store write on change only) |
| Movement gate | `controlMode === "player" && !hubPanel && !introActive`, else decelerate to rest |

Movement is **camera-relative**: forward = camera world direction flattened to
XZ; right = forward × up. Input never moves the camera; the camera never moves
the player.

**Teleport effect** (M3): an effect watching `store.interior` teleports the body
(setTranslation + zero linvel), sets the visual heading, and sets
`playerState.snapYaw`. Because effects also run on MOUNT, this doubles as the
**canvas-remount self-heal**: a freshly mounted player inside an interior
re-teleports to `INTERIOR_SPAWN` instead of spawning on the unmounted plaza.

## E2. Camera rig (one component, two behaviours)

- **Cinematic**: starts at `INTRO_POSE` (0,74,132) → damps to the overview
  orbit (r 44, h 11, 0.03 rad/s; static under reduced motion) → district focus
  poses from `districts.ts`. Mouse-parallax offset (pointer × 2.4/1.5).
  Damping `k = 1 − e^(−1.6·Δt)`.
- **Player**: spherical orbit around the head (+1.55): drag = yaw/pitch
  (clamped −0.12..1.15), wheel = distance (3.5..11, `preventDefault`), follow
  damping pos k 9 / target k 12, floor clamp y ≥ 0.55, and **one rapier ray**
  from head toward the desired position (excluding the player) pulling the
  camera to `max(1.6, toi·0.92)` on obstruction. Raycast hit property guarded as
  `timeOfImpact ?? toi` (rapier version drift).
- Both write the same damped pos/target state → mode switches are always a
  smooth swoop, never a cut. `snapYaw` consumption (teleports) is the one
  intentional exception.
- Drag/wheel listeners live on `gl.domElement`; drag refuses to start while a
  panel/hubPanel is open or in cinematic mode (release-controls contract, §F3).
- Rapier `Ray` objects are lazily created inside refs (never `useMemo` — §H5).

## E3. Collision inventory (primitives only, one fixed body for the plaza)

| Collider | Shape / placement |
|---|---|
| Ground | cuboid half-extents (70,1,70) at y −1 |
| Boundary | 10 cuboid wall segments, ring r 46, height 16 — inside the decorative skyline (r 58+), which is never simulated |
| Per district (×5) | platform cylinder (0.26, r 8.7) + building core cylinder (h/2 4, r 3.8) |
| DataCore | pedestal cylinder (0.36, r 2.9) |
| Interiors | octagon wall cuboids from `InteriorRoom` + per-content stand colliders (separate fixed bodies — fine) |

No mesh colliders anywhere. Skyline/roads/rings/labels are decoration-only.

## E4. Input & keybinds

| Key | Context | Action |
|---|---|---|
| WASD / arrows | player | Camera-relative movement |
| Shift | player | Sprint |
| Space | player grounded | Jump (also intro skip) |
| Mouse drag / wheel | player | Orbit / zoom (released when panels open) |
| E | plaza near district | Inspect (info panel) |
| E | hub near station | Open reading panel |
| E | interior near gate | Exit to plaza |
| F | plaza near district | Enter interior |
| Enter / Space / Esc | intro | Skip |
| Esc | anywhere | Unwind one layer (§B1 priority; never exits exploration) |

All handlers ignore typing targets; Space preserves native activation on
focused buttons/links; handled keys `preventDefault` (no page scroll); all
movement flags reset on window blur.

---

# PART F — INTERIORS & NARRATIVE (M3/M4 SPEC)

## F1. Interior enter/exit pipeline (exact sequence)

1. `requestInterior(id)` (F key, panel button, station click) →
   `interiorTransition` set.
2. `InteriorTransition` fades to black; at **380ms** calls `commitInterior()`:
   - `interior` set → CityScene unmounts the ENTIRE plaza (Ground/reflections,
     Skyline, Stars, districts, WorldColliders) and mounts `InteriorScene` at
     the world origin inside the same `<Physics>`.
   - PlayerCharacter's effect teleports the body, sets heading + `snapYaw`.
   - nearby/nearExit/hub state cleared.
3. At **820ms** `endInteriorTransition()` → fade back (scene had ~440ms to
   mount/compile behind black).
4. Exit is symmetric: return position = `polar(district.angle, 23)`, facing the
   Data Core.

## F2. Intro system contract (M4)

- Plays once per browser (`data-city-intro-seen`); returning visitors get the
  plain 4.5s descent. No auto-replay; an intentional "replay intro" control is
  allowed later.
- ≤ ~7s, pure text (3 captions × 2200ms + 400ms tail), understandable without
  sound. Skippable immediately (Enter/Space/Escape/SKIP).
- Ownership split: while `introActive`, IntroOverlay owns the handoff
  (`completeIntro()`); CityScene's 4500ms timer is guarded by `!introActive`
  and covers the no-intro path. **This guard was the one real bug found in M4
  verification — the timer originally fired mid-captions** (§H3).
- During the intro the HUD hides chips/prompts/hints (the proximity prompt
  would collide with the caption card — spawn is already within hub range).
- Survives canvas remounts (state in store; overlay lives outside the canvas).

## F3. Reading panels / movement-pause contract

- Movement pauses ONLY for cursor-demanding overlays: `hubPanel` and the intro.
  Passive proximity prompts and the district info panel do NOT freeze movement
  (binding decision).
- Camera drag is released while any panel is open; wheel zoom is harmless.
- Panels take keyboard focus on open (`role="dialog"`, verified via
  `document.activeElement`); Esc closes and movement resumes.
- Spatial 3D labels stay short ("tag / title / E — OPEN"); prose lives in HTML
  panels — readability + accessibility rule.

## F4. Command Hub station map (interior coords, 0 rad = exit gate at +z)

| Station | Angle / radius | Content (from `HUB_STATIONS`) |
|---|---|---|
| identity | 180° / 10.2 (back wall, large, portal frame) | Name, title, approved intro, email action |
| city-system | centre (console + rotating mini district ring) | Premise, how-to-explore, five-stage list |
| trusttorch | 120° / 9.6 | Full approved project: summary, 4 stat tiles, exclusions, sources, validation, 8 method chips, outcome, non-commercial note |
| capabilities | 240° / 9.6 | Core-skills chips + pointer to TrustTorch |
| gateway | 42° / 9.2 (near exit) | Internal actions (/projects, /resume, /portfolio, mailto) + pending-links note |
| exit gate | 0° / 12.3 | E — EXIT TO PLAZA (near radius 2.6) |

Station near-radius 3.4, nearest-wins; the gate beats stations in the E
handler. Interior spawn (0, 0.6, 8) faces the centre.

---

# PART G — QUALITY & PERFORMANCE

## G1. Quality presets (`quality.ts`)

| Tier | dpr | Reflection RT | Bloom | AA | Skyline count | Sparkles | Stars |
|---|---|---|---|---|---|---|---|
| high | [1, 1.5] | 512 | ✔ | ✔ | 150 | ✔ | ✔ |
| medium ("Balanced") | [1, 1.25] | 256 | ✔ | ✔ | 110 | ✖ | ✔ |
| low ("Eco") | [0.85, 1] | 0 (plain glossy) | ✖ | ✖ | 70 | ✖ | ✖ |

User setting `auto|high|medium|low` persists; `autoTier` starts high and is
only ever degraded (never upgraded) by `PerformanceMonitor` when quality=auto.
Eco keeps full character movement — only visual effects drop.

## G2. The canvas-remount hazard (CRITICAL)

Antialias is a WebGL **context-creation flag**, so `CityCanvas` remounts via
React `key` when it flips (high/medium=true ⇄ low=false). Consequences:

- Every scene object recreates; the player RigidBody remounts at
  `PLAYER_SPAWN`; `movementInput` resets (unmount cleanup runs).
- Anything with mount-time position must self-heal (the interior teleport
  effect, §E1, is the pattern).
- The zustand store survives (it lives outside the canvas) — which is WHY
  intro/interior/panel state must live in the store, never in canvas-local
  component state.
- **Headless consequence:** SwiftShader ~17fps → auto tier degrades twice →
  remount mid-test teleports the player and silently releases held keys.
  ALWAYS pin `localStorage["data-city-quality"]="low"` before driving the app
  headless (§I3.1).

## G3. Performance budget & heaviest parts

1. Plaza `MeshReflectorMaterial` (extra scene render) — resolution-gated, off
   on Eco.
2. Bloom pass — off on Eco, multisampling 0.
3. Dashboard's ~24 animated screen materials — fine; first merge candidate.
4. three.js baseline (~150KB gz) + rapier WASM (~1.5MB) — both inside the lazy
   city chunk; the landing page bundle is untouched (verified across
   milestones).

Standing rules: no per-frame React state or allocations (module-scope scratch
vectors), store writes on change only, one instanced draw call for the skyline,
5 point lights total on the plaza (one per district) + DataCore, no shadows
anywhere, `Html` labels are DOM (crisp, no font loading).

---

# PART H — BUG FORENSICS & HARD-WON PATTERNS

## H1. The vanishing ENTER DATA CITY button (user-reported, root-caused)

**Symptom:** landing showed only the three secondary links; no primary CTA.
**Evidence:** headless DOM dump showed the header frozen mid-tween
(`opacity: 0.3726`) and every downstream element stranded at GSAP's `.from()`
start state (`opacity:0; visibility:hidden`).
**Root cause:** the entrance was built entirely from GSAP `.from()` tweens,
which hide every target the moment the timeline is created and only reveal them
if it plays to completion. Anything that starves or interrupts the ticker
(throttled/background tab, dev-mode effect re-runs, the `reducedMotion` store
flag flipping mid-animation — it was a dependency of the effect and was set by
a *parent* effect after the timeline started) stranded the CTAs invisible with
no recovery path.
**Fix (all three still binding):**
1. Watchdog: `setTimeout(() => ctx.revert(), 4500)` strips all GSAP inline
   styles after the natural runtime — a visual no-op on the happy path, a
   guaranteed reveal on every failure path.
2. Read `prefers-reduced-motion` directly in the animation effect (deps `[]`)
   — never from the store, never recreate a timeline mid-flight.
3. LoadingOverlay got the same treatment (watchdog force-calls `onDone`).

## H2. Desktop misclassification (fixed alongside H1)

Original detection (`pointer: coarse || width < 820`) downgraded touchscreen
desktops and half-snapped windows to the non-3D index. Current rule: mobile =
(`pointer: coarse` AND NOT `any-pointer: fine`) OR width < 640; re-detected at
click time; no-WebGL gets a visible explanation + lightweight CTA (never
silent).

## H3. The intro-timer race (M4's one real bug)

CityScene's 4.5s cinematic→player timer originally fired while the intro
captions were still playing, handing control mid-narration. Fix: the timer is
guarded by `!introActive`; while the intro plays, `completeIntro()` owns the
handoff. Lesson: when two systems can perform the same transition, make one of
them the explicit owner and guard the other.

## H4. GSAP watchdog rule (binding for all future animated overlays)

Every GSAP entrance timeline MUST keep a
`setTimeout(() => ctx.revert(), runtime+margin)` watchdog (LandingScreen 4500ms;
LoadingOverlay forces `onDone`). Overlays built after this lesson
(InteriorTransition, IntroOverlay) deliberately use plain CSS + timeouts with a
terminal store call instead — **prefer that pattern** for new overlays: the
"animation" can fail, the state transition cannot.

## H5. React-Compiler lint constraints (eslint-config-next 16) that shaped the code

The new `react-hooks` rules reject patterns common in R3F codebases:

| Rule | Rejected | Pattern used instead |
|---|---|---|
| `set-state-in-effect` | `setState()` sync in an effect body | Lazy `useState` initializer; `useSyncExternalStore` for env detection; DOM-imperative text updates via element refs (IntroOverlay/LoadingOverlay) |
| `refs` | reading/writing `ref.current` during render; refs bundled in plain objects passed as props | assign refs in effects; pass each `useRef` individually to children |
| `immutability` | mutating `useMemo`/hook-returned values inside `useFrame` (rapier `Ray`, input objects) | lazily-created objects inside `useRef` (`if (!ref.current) ref.current = new rapier.Ray(...)`), or module-level singletons (`movementInput`, `playerState`) |
| `jsx-no-comment-textnodes` | literal `//` in JSX text (the DATA//CITY brand) | `{"//"}` |

Also: `next lint` no longer exists (script is bare `eslint`); build does not
lint; IDE diagnostics arrive stale mid-edit-sequence — `npx tsc --noEmit` is
the authority.

## H6. Next.js 16 specifics that matter here

- Turbopack is the default for dev AND build; `turbopack.root` is a top-level
  config key (see §J1 for why it's pinned).
- `dynamic(..., { ssr:false })` only inside Client Components.
- Async request APIs are mandatory (`params`/`searchParams` are Promises) —
  not currently used (all routes static) but binding for future routes.
- `next dev` outputs to `.next/dev` (separate from build output); a lockfile
  prevents concurrent dev servers — a stale orphaned server blocks new ones
  (§I3.6).

---

# PART I — VERIFICATION INFRASTRUCTURE (REUSE THIS — IT WAS EXPENSIVE)

Environment: Windows 11, **no Playwright / chromium-cli**. Two working paths.

## I1. One-shot screenshot

```
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu \
  --window-size=1600,900 --virtual-time-budget=9000 --screenshot=<path> http://localhost:3000
```

`--virtual-time-budget` fast-forwards animations. Caveat: virtual time can
starve rAF-driven animation (this is precisely how bug §H1 reproduced —
useful as a stress test, not a faithful playback).

## I2. Interactive driving (the workhorse)

Chrome `--headless=new --remote-debugging-port=92xx --user-data-dir=<temp>` +
**Node 24's built-in `WebSocket`** = dependency-free CDP driver: fetch
`/json` for the page target, open the websocket, `Runtime.evaluate` (with
`returnByValue`+`awaitPromise`), `Page.captureScreenshot`, collect
`Runtime.exceptionThrown` / console errors. Session scripts built on it:
`drive.mjs` (entry flow), `drive2.mjs` (M2 gameplay), `verify-rooms.mjs`
(five-interior tour), `verify-narrative.mjs` (intro/persistence/stations/
pause/links). Scratchpads are session-temporary — recreate from this spec.

## I3. Hard-won rules (each cost failed runs)

1. **Pin quality first**: `localStorage.setItem("data-city-quality","low")`
   then reload, BEFORE entering the city — otherwise the auto tier degrades on
   SwiftShader and the antialias canvas remount teleports the player and
   releases held keys mid-walk (§G2).
2. **CDP `Input.dispatchKeyEvent` does NOT reach the app's window key
   listeners** in this setup. Dispatch synthetic DOM events instead:
   `window.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyW",cancelable:true,bubbles:true}))`
   — the app never checks `isTrusted`.
3. **Retry hydration-sensitive clicks**: the ENTER button exists in DOM before
   React attaches handlers. Loop: click → check `window.__DC_DEBUG` exists →
   retry every ~1.5s (≤45s).
4. **Autopilot beats scripted key holds**: every ~160ms compute camera-relative
   forward `f = normalize(player − camera)` (xz), `right = (−f.z, f.x)`,
   project the target direction onto both, press W/S/A/D by threshold ±0.35.
   Handles obstacles (the Data Core pedestal blocks naïve straight lines).
5. **Assert against store state, not pixels**: poll `__DC_DEBUG` JSON.
   `innerText` assertions are case-sensitive and chips render UPPERCASED;
   overlays fading with `opacity-0` still contribute to `innerText` — assert on
   store flags or element presence instead.
6. **Windows process gotchas**: stopping `npm run dev` can orphan the child; a
   stale server then claims port 3000 ("Another next dev server is already
   running"). Kill via PowerShell `Get-NetTCPConnection -LocalPort 3000 -State
   Listen` → `Stop-Process -Id <pid> -Force` (`netstat` missing in Git Bash;
   `taskkill` unavailable in this PowerShell). Always stop servers you start.
7. Chrome lives at `C:\Program Files\Google\Chrome\Application\chrome.exe`
   (Edge x86 also present); Node is v24 (built-in WebSocket client).

## I4. `window.__DC_DEBUG` — the automation contract (dev-only, prod-stripped)

Defined in `PlayerCharacter.tsx` behind `NODE_ENV === "development"`:

```
player()  → { x, y, z, grounded }
camera()  → { x, y, z }
vel()     → linear velocity + last frame delta
input()   → snapshot of movementInput flags
store()   → { mode, controlMode, nearbyDistrict, panelDistrict, activeDistrict,
              navTarget, interior, transitioning, nearExit, introActive,
              hubNearby, hubPanel }
```

**Keep this in sync when adding store fields — it is the automation contract.**

## I5. Verification status at `1fba93c` (all PASSED)

- Static: `npx tsc --noEmit`, `npm run lint`, `npm run build` (5 static routes).
- Browser (headless CDP, zero console errors): entry flow; button visibility
  (post-H1 regression check); WASD displacement; sprint > walk; jump rises ~1m
  and lands grounded; camera follow distance in range; district proximity
  prompt; E-panel open/Esc-close; intro plays/skips/persists; all five
  interiors enter/exit; hub stations open, take focus, pause movement, resume
  on Esc; Esc never over-unwinds; TrustTorch numbers asserted in DOM; zero
  `github.com`/`linkedin.com` anchors; hub exit returns to the entrance;
  EXIT EXPLORATION returns to landing.
- Screenshots reviewed at every milestone (landing, city overview, near-district,
  panel, intro, hub stations, TrustTorch).

---

# PART J — ENVIRONMENT & OPERATIONS

## J1. Environment invariants

1. **`turbopack.root` in `next.config.ts` must stay** — a stray
   `package-lock.json` in `C:\Users\X` (outside the repo, not removable from
   here) otherwise makes Next infer the wrong workspace root.
2. Windows CRLF warnings on git operations are noise; sources authored LF.
3. Interactive git flags/pagers unavailable; commit messages via heredoc.
4. IDE diagnostics can be stale mid-edit-sequence — trust `npx tsc --noEmit`.
5. Persistent agent memory for this project lives at
   `~/.claude/projects/c--Users-X-Desktop-DataCity-data-city/memory/`
   (milestone state + browser-verification recipe) — keep it updated on
   milestone completion.

## J2. Known limitations / open items

1. GitHub + LinkedIn URLs pending from the owner → set `PROFILE.links` (one
   line each); UI adapts automatically.
2. Reading panels: focus moves in and Esc works, but no full focus trap /
   focus-return-to-trigger yet.
3. Intro is skip-all only — no per-caption advance.
4. Only ONE real project (TrustTorch); /projects bays 2–3 and the resume page
   remain honest placeholders awaiting approved content.
5. Mobile/touch gets the non-3D DistrictIndex; the 3D city is desktop-only by
   design so far.
6. The four non-hub interiors intentionally still use the generic layout
   (explicit M4 scope control).
7. Cosmetic (pre-existing, deliberately untouched): the landing title's
   per-letter `overflow-hidden` wrappers clip the glow into faint rectangles.
8. Capabilities station verified via content/label, not walked in the scripted
   tour (identical code path to walked stations).

## J3. Sensible next milestones (none committed)

Real gateway URLs · per-district interior variety · resume publishing · more
project bays · mobile/touch 3D support · an intentional "replay intro" control.

---

*Complete session audit through commit `1fba93c`. If code and this document
disagree, the code is truth — update this file.*
