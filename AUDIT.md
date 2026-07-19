# DATA CITY — BUILD KNOWLEDGE-BASE AUDIT

> Audit date: 2026-07-19 · Audited at commit `1fba93c` (branch `master`, working tree clean)
> Purpose: a complete, verified handover document so any coding agent can pick up this
> project with zero prior context. Everything below was read from the actual source at
> the audited commit — nothing is assumed or invented.

---

## 1. Verified repository state

| Check | Result |
|---|---|
| HEAD | `1fba93c` — "Complete Command Hub narrative vertical slice" |
| Working tree | Clean (no uncommitted changes) |
| `npm run lint` | PASS (eslint 9, zero warnings/errors) |
| `npm run build` | PASS (Next.js 16.2.10 / Turbopack, TypeScript pass included) |
| Static routes | `/`, `/_not-found`, `/portfolio`, `/projects`, `/resume` — all prerendered static |

### Full git history (only 3 commits exist)

1. `218d023` — **Complete Data City third-person character milestone** (M1). The entire
   base project: city, districts, player, camera, physics, HUD, quality system, landing,
   loading, static pages. 44 files, ~11,110 insertions.
2. `71f76e2` — **Complete district interiors milestone** (M2). Enterable district
   interiors, fade transition, exit gate, exhibits, `interiors.ts`. 12 files, +813/−60.
3. `1fba93c` — **Complete Command Hub narrative vertical slice** (M3, current HEAD).
   Centralized `profile.ts`, Command Hub flagship interior with 5 stations, ReadingPanel,
   IntroOverlay (entry captions), TrustTorch featured project on `/projects`. 16 files,
   +1,202/−226.

---

## 2. Project identity & purpose

**Data City** is the professional portfolio of **Majid Chemali** (brand: **DataWithMajid**),
a Data Science & Business Intelligence master's student with a Business/Management
background. The portfolio is an explorable futuristic 3D city: five districts around a
central plaza, each representing a stage of a data workflow. A third-person explorer
character walks between districts and can enter them.

## 3. Tech stack (exact, from package.json)

| Package | Version |
|---|---|
| next | 16.2.10 (App Router, Turbopack) |
| react / react-dom | 19.2.4 |
| three | ^0.185.1 |
| @react-three/fiber | ^9.6.1 |
| @react-three/drei | ^10.7.7 |
| @react-three/rapier | ^2.2.0 (physics) |
| @react-three/postprocessing | ^3.0.4 (Bloom only) |
| zustand | ^5.0.14 |
| gsap | ^3.15.0 (landing + loading overlays ONLY) |
| tailwindcss | ^4 (via @tailwindcss/postcss; `@theme inline` in globals.css) |
| typescript | ^5 |

**Critical warning inherited from AGENTS.md**: this Next.js version has breaking changes
vs training data. Read `node_modules/next/dist/docs/` guides before writing Next-specific
code. Heed deprecation notices.

`next.config.ts`: only sets `turbopack.root = __dirname` — this guards against a stray
lockfile higher in the directory tree making Next infer the wrong workspace root. Keep it.

Fonts: Geist + Geist Mono via `next/font/google` — **the build needs network access to
fonts.googleapis.com**; a fonts-only failure is environmental, not a code bug.

Environment quirk: on this Windows machine, `git` and `npm` are NOT on the PowerShell
PATH — use the Git Bash shell for git, and `npm.cmd` in PowerShell for npm.

---

## 4. Complete file inventory (every source file, what it does)

### App routes (`src/app/`)
- `layout.tsx` — root layout; Geist fonts, metadata title template `%s — Data City`,
  dark `themeColor #04060c`.
- `page.tsx` — renders `<HomeExperience />` (the whole 3D experience is client-side).
- `globals.css` — design system. CSS variables (`--background #04060c`, `--cyan #37e0ff`,
  `--violet #a78bff`, `--emerald #3ef2a9`, `--amber #ffb45c`, `--coral #ff6a5f`, `--muted`,
  `--line`), Tailwind 4 `@theme inline` mapping, shared primitives: `.holo-panel`,
  `.holo-chip` (with `data-active` + `--chip-accent`), `.text-glow-cyan`, `.scanlines`,
  `.landing-grid`, `.district-label`, `.exhibit-panel`, `.animate-drift-up`,
  `.animate-pulse-soft`, and a `prefers-reduced-motion` block that disables the animations.
- `portfolio/page.tsx` — "Quick Portfolio", static, no WebGL. Reads `PROFILE` from
  `src/lib/profile.ts` (name, intro, coreSkills) + `DISTRICTS`. Honest STATUS section
  ("under construction, no filler"), mailto CTA, link back to the city.
- `projects/page.tsx` — "Command Hub — Project Registry". Bay 01 = the real featured
  TrustTorch project (all data from `FEATURED_PROJECT` in profile.ts). Bays 02/03 are
  explicitly "RESERVED FOR DEPLOYMENT" (honest empty slots, not fake cards).
- `resume/page.tsx` — "Insights Tower — Credentials Archive". No fake CV: states the
  resume is being prepared, offers "REQUEST RESUME BY EMAIL" mailto.

### Library (`src/lib/`)
- `profile.ts` — **THE single source of truth for all professional content** (see §6).
- `districts.ts` — the 5 district definitions with spatial data (see §5).
- `interiors.ts` — interior content specs for all 5 districts + spatial constants
  (`INTERIOR_SPAWN [0,0.6,8]`, `ENTRANCE_RADIUS 23`, `ROOM_RADIUS 13`,
  `EXIT_GATE_POSITION [0,0,12.3]`, `EXIT_NEAR_RADIUS 2.6`). Exhibits are honest
  capability/status/policy cards — never fabricated case studies.
- `store.ts` — Zustand store (see §7 for the full state machine).
- `playerState.ts` — module-level mutable frame data (NOT React state): player position
  Vector3, cameraPosition, grounded, rapier body handle, `snapYaw` (one-shot camera snap
  after teleport), lastDelta. `PLAYER_SPAWN` = Command Hub entrance at radius 23,
  `PLAYER_SPAWN_HEADING` = command-hub angle.
- `quality.ts` — `QualityTier` high/medium/low + `"auto"`; presets control dpr,
  reflectionResolution (512/256/0), bloom, antialias, skylineCount (150/110/70),
  sparkles, stars. `QUALITY_LABELS` (Auto/High/Balanced/Eco), `QUALITY_ORDER`.
- `useMovementInput.ts` — singleton `movementInput` mutable object (forward/back/left/
  right/sprint/jumpQueued) + `useMovementInput()` hook attaching window key listeners.
  WASD + arrows, Shift sprint, Space jump (queued on keydown, non-repeat). Ignores typing
  targets; Space passes through to focused buttons/links. Resets all flags on window blur
  and unmount.
- `textures.ts` — procedural canvas textures for buildings (no external assets).

### Home flow (`src/components/home/`)
- `HomeExperience.tsx` — top-level orchestrator. `CityCanvas` is `next/dynamic` with
  `ssr:false` (Three.js never in initial bundle/SSR). Capability detection via
  `useSyncExternalStore` (hydration-safe; server snapshot null): WebGL check + mobile =
  touch-only (`pointer:coarse` AND NOT `any-pointer:fine`) or width < 640. Enter →
  `mode "entering"` (desktop+WebGL) or `mode "index"` (fallback). Loads stored quality +
  `prefers-reduced-motion` into the store. Renders DevStatus in development only.
- `LandingScreen.tsx` — GSAP staggered title reveal with a **4.5 s fail-safe
  `ctx.revert()`** so interrupted timelines can never strand content invisible (a learned
  lesson — pattern is repeated everywhere GSAP is used). Reads the reduced-motion media
  query directly (not the store) to avoid mid-flight timeline recreation. WebGL-unavailable
  branch swaps CTA to amber "USE LIGHTWEIGHT MODE".
- `LoadingOverlay.tsx` — cinematic progress gate while the canvas mounts/compiles behind
  it; GSAP bar+counter, watchdog timeout forces `onDone()` if the timeline is starved.
- `DistrictIndex.tsx` — non-3D district list for mobile/no-WebGL ("lightweight mode").
- `DevStatus.tsx` — dev-only diagnostics strip (device, webgl, mode, canvas, control,
  grounded, near, target, interior, tier). Polls `playerState.grounded` at 250 ms instead
  of subscribing to per-frame state.

### City (`src/components/city/`)
- `CityCanvas.tsx` — the `<Canvas>`. **`key={preset.antialias ? "aa" : "noaa"}`** —
  antialias is a context-creation flag, so crossing the aa/no-aa boundary (Balanced↔Eco or
  auto-degrade) REMOUNTS the canvas (see Known Limitations §12). `dpr` from preset,
  `gl={{ antialias, powerPreference:"high-performance", stencil:false }}`, camera fov 55
  far 420 starting at `INTRO_POSE`. `onPointerMissed` → `setActiveDistrict(null)`.
  `PerformanceMonitor` (auto quality only, flipflops 2) → `degradeAutoTier`. Bloom via
  EffectComposer only when the preset allows. Sets/clears `canvasReady`.
- `CityScene.tsx` — background color + fogExp2 `#060a13`, hemisphere + directional
  "moon" light, `<Physics gravity={[0,-22,0]} colliders={false}>` wrapping CameraRig,
  PlayerCharacter and EITHER the plaza world (WorldColliders, Ground, DataCore, the 5
  districts) OR `<InteriorScene>` — **the plaza fully unmounts while indoors**. Skyline
  and Stars render outside Physics, plaza only. Also owns the cinematic→player handoff
  timer (4.5 s) for returning visitors who see no intro captions.
- `CameraRig.tsx` — both camera behaviors in one rig writing into shared damped pos/tgt
  state (mode switches are smooth, never cuts):
  - cinematic: intro pose → slow overview orbit (0.03 rad/s, frozen under reduced
    motion) or district focus pose; subtle pointer parallax.
  - player: yaw/pitch orbit (drag ×0.005/0.004, pitch clamp −0.12..1.15), wheel zoom
    dist 3.5–11, follow head at +1.55, single rapier ray obstruction pull-in (excludes
    player body), ground clamp y ≥ 0.55, damping k=9/12.
  - Drag is refused while `panelDistrict`, `activeDistrict` or `hubPanel` is set, or in
    cinematic mode. Wheel is refused in cinematic mode. `playerState.snapYaw` consumed
    here: one-frame snap (no damping) after interior teleports.
- `WorldColliders.tsx` — the entire plaza physical world as ONE fixed rigid body of
  primitive colliders: 140×2×140 ground slab, 10-segment boundary ring at radius 46,
  per-district platform cylinder (r 8.7) + building core cylinder, Data Core pedestal.
  Decorative geometry is never simulated.
- `Ground.tsx` — plaza floor incl. reflection (resolution from quality preset; 0 = off).
- `Skyline.tsx` — instanced decorative background buildings (count from preset).
- `DataCore.tsx` — central plaza monument (sparkles gated by preset).
- `districts/DistrictSite.tsx` — shared district shell: platform + emissive rim
  (brightens when active/hovered/nearby), point light, holographic `<Html>` label
  (`distanceFactor 38`) showing "DISTRICT / ● FOCUSED / ▼ OBJECTIVE", bobbing `NavMarker`
  cone when the district is `navTarget`. Click: player mode → `setPanelDistrict(id)`;
  cinematic mode → `focusDistrict(id)`.
- `districts/{CommandHub,DashboardDistrict,InsightsTower,KnowledgeLibrary,PythonLabs}.tsx`
  — per-district building geometry (procedural primitives + emissive accents), each
  wrapped in `DistrictSite`.
- `player/PlayerCharacter.tsx` — dynamic RigidBody (lockRotations, CapsuleCollider
  0.55/0.33 at y 0.9, friction 0.15) + stylised low-poly explorer (~11 meshes, 3
  materials, no external assets). Tuning constants: WALK 4.2, SPRINT 7.6, ACCEL 12
  (exponential damping), JUMP_VELOCITY 7.4, gravity −22, RESPAWN_Y −10,
  DISTRICT_NEAR_RADIUS 12.5. Per-frame (single `useFrame`):
  - y < −10 → respawn at `PLAYER_SPAWN` (also the self-heal after any canvas remount).
  - grounded via one short rapier ray excluding own body.
  - movement accepted only when `controlMode==="player" && !hubPanel && !introActive`
    (NOTE: `panelDistrict` is NOT in this check — see §12).
  - camera-relative target velocity, exponential accel, jump consumes `jumpQueued`.
  - visuals by refs only: heading turn damping, arm/leg swing, run bob, airborne pose.
  - store writes only on change: `nearbyDistrict` (nearest within 12.5, plaza only),
    auto-clears `navTarget` on arrival, hides controls help on first movement.
  - Teleport effect on `interior` change (runs behind the opaque fade): entering →
    `INTERIOR_SPAWN` facing exhibits; leaving → plaza entrance of that district facing
    the Data Core; sets `playerState.snapYaw`.
  - Dev-only `window.__DC_DEBUG` handle: `input() vel() player() camera() store()` —
    used by the browser test driver.

### Interiors (`src/components/city/interiors/`)
- `InteriorRoom.tsx` — shared shell for every interior: octagonal room (radius 13,
  height 6) — walls/floor colliders, accent light strips, corner pillars, floor/ceiling
  glow rings, pulsing emissive exit gate + proximity tracking → `store.nearExit`, own
  lighting (ambient + 3 point lights; needed because the plaza lights don't reach and
  Eco tier has no bloom). Exports `polar()`, `TRIM`, `SHELL` helpers.
- `InteriorScene.tsx` — chooses content: `command-hub` → `CommandHubInterior`, others →
  `GenericInteriorContent` (central console with spinning wireframe icosahedron + 4
  exhibit stands at fixed angles reading from `INTERIORS[districtId]`). Furniture brings
  its own colliders.
- `CommandHubInterior.tsx` — the flagship hall. Five stations (content from
  `HUB_STATIONS`, placement local in `STATION_LAYOUT`): identity (back wall, large, with
  emissive portal framing), city-system (centre console with rotating miniature
  district ring), trusttorch, capabilities, gateway (near exit). Stations are clickable
  (player mode + inside command-hub only → `setHubPanel(id)`) and hoverable (cursor +
  brighter lip). Per-frame proximity scan (STATION_NEAR_RADIUS 3.4) → `setHubNearby`
  written on change only.

### HUD (`src/components/hud/`)
- `Hud.tsx` — the entire HTML layer over WebGL (`pointer-events-none` root, opt-in per
  element). Top bar: brand, ? CONTROLS toggle, GFX quality cycle button, QUICK PORTFOLIO
  link, EXIT EXPLORATION (→ `setMode("landing")`). Controls guide panel; interior banner
  with optional route link; proximity prompts (district entrance "E — INSPECT · F —
  ENTER", hub station "E — OPEN", exit gate "E — EXIT TO PLAZA"); the district info
  panel (aside, with close ✕, cinematic → RESUME EXPLORATION, player → ENTER DISTRICT +
  FOCUS DISTRICT); bottom district chip nav (player mode: chips toggle `navTarget`
  marker; cinematic: chips `focusDistrict`); contextual hint line. Owns the global
  keyboard handler (see §8) and first-visit intro trigger (`readIntroSeen()`).
  Renders `<ReadingPanel/> <IntroOverlay/> <InteriorTransition/>`.
- `ReadingPanel.tsx` — accessible reading overlay for Command Hub stations.
  `role="dialog"`, `aria-label` = station title, `tabIndex={-1}` + focus() on open,
  scrollable, block renderer for the discriminated `HubPanelBlock` union (paragraph /
  stats grid / chips / links [internal Link, mailto, external with rel+target] / note).
  city-system panel appends the five-district overview. Movement pauses while open
  (PlayerCharacter checks `hubPanel`). ESC closes (handled in Hud). No focus trap (§12).
- `IntroOverlay.tsx` — skippable 3-caption entry briefing (~7 s total, CAPTION_MS 2200).
  DOM-imperative text swaps, plain timeouts, `completeIntro()` terminal call as
  fail-safe. Skip button + Enter/Space/Escape (in Hud; Space-skip clears jumpQueued).
- `InteriorTransition.tsx` — full-screen fade choreographing interior enter/exit:
  store records the request; this component owns timing (BLACKOUT 380 ms → 
  `commitInterior()` unseen world swap+teleport → fade back, total 820 ms). Plain CSS
  transitions, deliberately NOT GSAP, so an interrupted timeline can never strand a
  black screen.

### Site (`src/components/site/`)
- `SiteNav.tsx` — shared header for the static pages: brand link "← RETURN TO THE CITY"
  + Portfolio/Projects/Resume chips, `data-active` on the current route (visual accent;
  NOT `aria-current` — see §12).

---

## 5. The five districts (spatial + narrative)

Districts sit on a circle of radius 34 (`CITY_RADIUS`), evenly spaced 72° apart.
Camera focus poses are derived (`makeDistrict`): camera at radius 11, height 6, angle
−16° from the district angle. Spatial data lives ONLY in `districts.ts`.

| id | Name | Angle | Accent | Role | Workflow stage (profile.ts) |
|---|---|---|---|---|---|
| `command-hub` | Command Hub | 36° | `#ff6a5f` coral | Projects & deployment HQ | Decide & deliver |
| `dashboard-district` | Dashboard District | 108° | `#37e0ff` cyan | BI / dashboards tower | Visualise & report |
| `insights-tower` | Insights Tower | 180° | `#a78bff` violet | Analytics & ML centre | Model & forecast |
| `python-labs` | Python Labs | 252° | `#3ef2a9` emerald | Python research reactor | Collect & prepare |
| `knowledge-library` | Knowledge Library | 324° | `#ffb45c` amber | Archive & learning | Learn & document |

Interior route links: command-hub → `/projects`, dashboard-district → `/portfolio`,
insights-tower → `/resume`; python-labs and knowledge-library have none.

Poses: `OVERVIEW_POSE` pos `[0,11,44]` tgt `[0,4.5,0]`; `INTRO_POSE` pos `[0,74,132]`
tgt `[0,10,0]`. Player spawn: Command Hub entrance (radius 23 on the hub's angle).

---

## 6. Content architecture & the binding content rules

`src/lib/profile.ts` is **the single source of truth** for all professional content.
Never hardcode biography, contact details or project facts anywhere else.

**Binding rules (enforced across the codebase — do not break):**
- Only approved facts. NO invented projects, employers, degrees, metrics, outcomes,
  dashboard URLs, certifications, client claims.
- `PROFILE.links.github` / `.linkedin` are `null` until real URLs exist. The UI must
  never render a clickable placeholder — `availableExternalLinks()` filters nulls and
  `pendingExternalLinkNote()` produces an honest non-interactive status line instead.
  Adding a real URL later is a one-line change.
- The "no-filler pledge": empty slots stay honestly empty (e.g. `/projects` bays 02/03
  say "RESERVED FOR DEPLOYMENT"). Status/policy exhibit cards, never fake case studies.

**Approved verified facts currently in the repo:**
- Name: Majid Chemali · Brand: DataWithMajid · Email: `majidcamille1698@gmail.com`
- Identity: Data Science & BI master's student, Business/Management background.
- Core skills: Python, Data Analysis, Business Intelligence, Dashboards & Reporting,
  Machine Learning, Continuous Learning.
- **TrustTorch** (`FEATURED_PROJECT`) — Ethical AI Discussion Data Pipeline, independent
  research project (explicitly not commercial): 2,904 posts collected, 64 duplicates
  removed, 280 excluded (261 sensitive-content + 19 technical off-topic), 2,560
  retained; sources Hacker News + Stack Exchange (AI/DS/SO); validation sample 10
  records → 9/10 pure relevance, 10/10 policy-adjusted agreement; methods list; outcome
  = documented auditable dataset.

Content shapes in profile.ts: `PROFILE`, `CITY_NARRATIVE` (premise, howToExplore,
districtStages, 3 introCaptions), `FEATURED_PROJECT`, and `HUB_STATIONS` — a
`Record<HubStationId, HubStation>` where `HubStationId = identity | city-system |
trusttorch | capabilities | gateway`, each with `spatialTag`/`spatialTitle` (short, for
WebGL) and `panel.blocks` (a serializable discriminated union `HubPanelBlock`:
paragraph | stats | chips | links | note). Reading content is data, not JSX; the
renderer lives in `ReadingPanel.tsx`.

Note: the earlier "Recruiter-Ready Command Hub Vertical Slice" prompt specified
`src/lib/portfolio/types.ts`, `src/content/profile.ts`, `src/content/projects.ts`,
`src/lib/portfolio/selectors.ts` and a draft/published project registry. **That file
structure was NOT implemented.** The shipped equivalent is the consolidated
`src/lib/profile.ts` + `src/lib/interiors.ts` approach described above. There is no
project registry / draft-published model yet — only `FEATURED_PROJECT`.

---

## 7. State machine (`src/lib/store.ts`, Zustand 5)

`AppMode`: `landing` → `entering` (canvas mounts behind LoadingOverlay) → `city`;
`index` = non-3D fallback. **`setMode` resets the entire exploration session** (control
mode back to cinematic, all district/interior/panel/intro fields cleared) so re-entry
replays the reveal cleanly.

`ControlMode`: `cinematic` (guided camera) | `player` (third-person).

Key fields: `activeDistrict` (cinematic focus), `panelDistrict` (info panel),
`nearbyDistrict`, `navTarget`, `interior`, `interiorTransition {target}`, `nearExit`,
`introActive`, `hubNearby`, `hubPanel`, `controlsHelpVisible`, `quality`, `autoTier`,
`reducedMotion`, `canvasReady`.

Atomic/intent actions (prefer these; guard-railed inside the store):
- `focusDistrict(id)` — cinematic focus + panel, refused while interior/transition/intro.
- `resumeExploration()` — player mode, clears activeDistrict + panelDistrict.
- `closePanel()` — if a cinematic focus is active behaves like resumeExploration,
  otherwise just clears panelDistrict (never strands cinematic mode).
- `requestInterior(target|null)` — only from player mode, one transition at a time,
  no-ops on same-target; clears panelDistrict. `commitInterior()` swaps the world while
  the fade is opaque; `endInteriorTransition()` clears the request.
- `startIntro()` / `completeIntro()` — intro only in cinematic non-focused state;
  complete persists localStorage `data-city-intro-seen=1` and hands control to player
  unless a focus flight is active.
- `setQuality` persists to localStorage `data-city-quality`; `degradeAutoTier` steps
  high→medium→low (auto mode only, driven by PerformanceMonitor).
- `resolveTier(quality, autoTier)` maps "auto" to the current auto tier.

Valid interaction states (invariants):
1. player + no panel → movement & player camera live.
2. player + `panelDistrict` → plaza info panel open (see §12 for the input-lock gap).
3. player + `hubPanel` (interior) → reading panel open, movement paused.
4. cinematic + `activeDistrict===panelDistrict` → focus flight + panel.
5. cinematic + both null → intro/overview.

Store discipline: narrow selectors everywhere; per-frame consumers use
`useCityStore.getState()` inside `useFrame`/handlers rather than subscribing; frame
data goes through `playerState` (mutable module object), never React state.

---

## 8. Input & controls map

Global keys (Hud handler; typing targets ignored):
- During intro: Enter / Space / Escape (or Skip button) → `completeIntro()`; Space-skip
  clears `jumpQueued` so it can't double as a jump.
- `E`: player mode only, and not while a hub panel is open. Interior: at exit gate →
  leave; in command-hub near a station → open its reading panel. Plaza: near a district
  with no panel open → open district info panel.
- `F`: plaza, player mode, near a district → `requestInterior(district)` (enter it).
- `Escape` unwinds strictly one layer at a time: hubPanel → district panel/cinematic
  focus → interior exit. Escape never exits exploration itself.
- Movement (useMovementInput): WASD/arrows, Shift sprint, Space jump. All flags reset on
  window blur.

Mouse: canvas drag orbits (player mode, no panels), wheel zooms (player mode), click
district → inspect (player) / focus (cinematic), click hub station → reading panel,
pointer-miss → clears `activeDistrict` (via `closePanel` semantics in the store this is
safe: `onPointerMissed` calls `setActiveDistrict(null)` — note this is one of the few
remaining raw setter paths). District chips: player = toggle nav marker, cinematic =
focus. NavMarker auto-clears when the player arrives (within 12.5).

---

## 9. Performance rules & conventions (observed throughout — keep following them)

- No React state in hot paths: per-frame data in refs / `playerState`; store writes only
  on change; `Html` labels use `distanceFactor` + `zIndexRange={[10,0]}`.
- Preallocated scratch Vector3s at module scope (`_camForward`, `_desiredPos`, …);
  rapier `Ray` objects cached in refs — **zero per-frame allocations**.
- Exponential (frame-rate-independent) damping everywhere: `1 - Math.exp(-delta * k)`.
- Physics: primitive colliders only, one fixed body per world, decorative geometry never
  simulated. Player excluded from raycasts via body handle.
- All 3D geometry is procedural primitives + emissive materials (`toneMapped={false}`
  for glow, bloom threshold 1.05) — no external models/textures.
- Quality gates: reflections/bloom/stars/sparkles/skyline count all per-tier; auto tier
  degrades via PerformanceMonitor, never upgrades back.
- The interior fully replaces the plaza scene graph (not additive), keeping draw calls
  bounded.
- GSAP is confined to LandingScreen + LoadingOverlay, always with watchdog fail-safes;
  gameplay-critical overlays (InteriorTransition, IntroOverlay) use plain CSS/timeouts
  by design — an interrupted GSAP timeline once stranded UI, hence the rule.
- Dev-only code (`DevStatus`, `__DC_DEBUG`) is behind `NODE_ENV === "development"`.

Accessibility conventions present: reduced-motion respected (store flag freezes 3D
motion; CSS block kills HTML animations; GSAP skipped on landing), `aria-hidden` on
decorative layers, `aria-label` on icon buttons, honest non-links for absent URLs,
keyboard operability of panels (E/Escape), dialog role + initial focus on ReadingPanel.

---

## 10. Verification recipes (proven in earlier sessions)

- **Preflight before any milestone**: `git status` clean, expected HEAD, `npm run lint`,
  `npm run build`. Stop if the tree is dirty or the architecture differs.
- **Browser checks**: headless Chrome + Node CDP driving the page. Two hard-won rules:
  1. **Pin quality to "low"** (localStorage `data-city-quality=low` before entering) —
     otherwise the auto-tier PerformanceMonitor can degrade mid-test, flip the antialias
     flag, remount the canvas and invalidate the run.
  2. **Dispatch synthetic `KeyboardEvent`s on `window`** rather than CDP Input domain —
     the movement listeners are window-level and CDP input focus is unreliable here.
  - Use `window.__DC_DEBUG` (dev builds) to read input/velocity/position/store state.
  - GSAP overlays have watchdogs; still allow ~5 s for landing/loading before asserting.
- **Final verification**: `git diff --check`, lint, build, `git status`, `git diff --stat`.
  Never commit unless the user asks.

---

## 11. Session log (this session, 2026-07-19)

This session made **no code changes and no commits**. Work performed:
1. Verified repo state: clean tree, HEAD `1fba93c`, 3-commit history as listed in §1.
2. Ran `npm run lint` (PASS) and `npm run build` (PASS, TypeScript included, 5 static
   routes) at the audited commit.
3. Read every source file listed in §4 and compiled this audit.
4. Created this file (`AUDIT.md`) — the only working-tree change from this session.

The "Recruiter-Ready Command Hub Vertical Slice" prompt received this session targets
checkpoint `218d023` as HEAD; the repository is already 2 milestones past that (M2
interiors, M3 Command Hub narrative), so that prompt's preflight would stop. Several of
its goals were delivered differently by M3 (centralized profile, reading panels,
verified-content-only Command Hub); several remain open — see §12.

---

## 12. Known gaps, deviations and intentional deferrals (the honest list)

These are findings from reading the code at `1fba93c` — verified in source, not tested
claims:

1. **Canvas remount on antialias flip** — `CityCanvas.tsx:29` still keys the Canvas on
   `preset.antialias`. Cycling GFX across the aa boundary (High/Balanced ↔ Eco, or an
   auto degrade to low) remounts Canvas + Physics and the player self-heals by
   respawning at `PLAYER_SPAWN` (position is lost). The planned fix (freeze
   context-creation flags for the session, apply antialias on next mount) is NOT yet
   implemented.
2. **Plaza district panel does not lock input** — `PlayerCharacter.tsx:252` gates
   movement on `!hubPanel` but not `!panelDistrict`: with the plaza info panel open the
   player can still walk/sprint/jump, and wheel zoom still works (CameraRig's wheel
   handler checks only controlMode; drag IS blocked while `panelDistrict` is set). The
   interior `hubPanel` DOES pause movement correctly.
3. **Dialog a11y is partial** — ReadingPanel has `role="dialog"` + initial focus, but no
   `aria-modal`, no focus trap (Tab can leave), and no focus restoration to the invoking
   control on close. The plaza district panel is a plain `aside` without dialog
   semantics or focus management.
4. **`aria-current="page"`** is not set in `SiteNav` (uses visual `data-active` only).
5. **No `/portfolio#command-hub` semantic section** — `/portfolio` has no
   `id="command-hub"` anchor; the recruiter deep-link goal is unimplemented.
6. **No project registry schema** — no `src/lib/portfolio/types.ts` /
   draft-published model / public selectors. Content lives in `profile.ts` as bespoke
   consts. Fine at current scale; a schema is needed before multiple projects ship.
7. **Distant vs nearby click** — clicking ANY district in player mode opens its panel
   (`DistrictSite` onClick); the spec'd "distant click sets a nav marker instead" is not
   implemented (markers are set via HUD chips only).
8. **`onPointerMissed` uses the raw setter** (`setActiveDistrict(null)`), predating the
   atomic actions; benign today because `closePanel`/`resumeExploration` cover panel
   state, but it's the kind of independent-setter path the state invariants say to retire.
9. **No live-region** (`aria-live`) for proximity prompts.
10. Deliberately deferred (explicit non-goals so far): `/projects/[slug]`, CMS,
    search/filter, real resume PDF, GitHub/LinkedIn URLs (nulls awaiting real values),
    certifications data, WebGL context-loss recovery milestone.

**Missing Majid-supplied content still required**: GitHub URL, LinkedIn URL, resume/CV
file, certifications (issuer + date), additional project case studies, degree/education
specifics beyond "DS & BI master's student, Business/Management background".

---

## 13. Ground rules for any agent continuing this project

1. Read `AGENTS.md` and the installed Next docs (`node_modules/next/dist/docs/`) first —
   this Next.js differs from training data.
2. Preflight (clean tree, expected HEAD, lint, build) before editing; stop on surprises.
3. Never invent content — §6 rules are binding. Null links stay non-clickable.
4. Keep spatial data in `districts.ts` / layout consts, content in `profile.ts` /
   `interiors.ts`, serializable and JSX-free.
5. Prefer the store's atomic actions; don't add independent public setters.
6. Respect the performance conventions in §9 (no per-frame allocations, no new useFrame
   without need, refs over state, narrow selectors).
7. Don't commit, install packages, or rewrite history unless explicitly asked.
8. Verify in a real browser using the §10 recipe (pin quality "low", window-level
   synthetic keys, `__DC_DEBUG`).
