# Data City Portfolio Truth Anchor

This file is the permanent content anchor for Data City, Majid Chemali's 3D portfolio. It records verified facts, content rules and lane ownership so future agents can extend the site without inventing claims.

## Owner identity

- Name: Majid Chemali
- Brand: DataWithMajid
- Email: majidcamille1698@gmail.com
- Public framing: Data Science & Business Intelligence master's student with a background in Business and Management.

## Verified links

- GitHub: https://github.com/chain1698
- LinkedIn: https://www.linkedin.com/in/majid-chemali-375305257/
- Kaggle: https://www.kaggle.com/majidchemali

Never use `https://github.com/repos?q=owner%3A%40me`; it is an authenticated filter URL and fails for visitors.

## Verified education

- Master's, Data Science & Business Intelligence - EDC Paris Business School
- Bachelor's, Business and Management - University of Portsmouth

No years, grades, modules, thesis titles, awards or locations were supplied.

## Verified skills

- Python
- Data Analysis
- Business Intelligence
- Dashboards & Reporting
- Machine Learning
- Natural Language Processing
- Continuous Learning

## Hobbies & personality

- creating
- developing
- chess
- reading
- skiing

Gaming is expressed through the experience design itself, not as a listed hobby section headline.

## Projects

### TrustTorch

TrustTorch is the only approved public project.

- Title: TrustTorch
- Subtitle: Ethical AI Discussion Data Pipeline
- Nature: Independent research project, not a commercial engagement
- Posts collected: 2,904
- Duplicates removed: 64
- Records excluded: 280
- Sensitive-content exclusions: 261
- Technical off-topic exclusions: 19
- Posts retained: 2,560
- Sources: Hacker News and Stack Exchange (AI, Data Science and Stack Overflow sites)
- Validation: 10 labelled records; 9/10 pure relevance agreement; 10/10 policy-adjusted agreement
- Methods: Python data processing; API-based data collection; data cleaning & deduplication; conservative relevance filtering; sensitive-content handling; manual validation; audit logging; reproducible CSV outputs
- Outcome: documented and validated dataset of 2,560 retained posts, with exclusion records, manual overrides and cleaning summaries preserved for auditability

All other project bays are honestly reserved. Candidate projects may be listed here only as `Candidate project - requires owner verification`; they must not be published to the site until Majid approves the claims.

## Resume

No resume PDF is supplied. The `/resume` route must keep the resume-request-by-email path and may render the verified education above.

## Brand system

Actual values read from `src/app/globals.css`:

- Background: `#04060c`
- Surface: `#0a101d`
- Strong surface: `#0e1626`
- Foreground: `#dce7f7`
- Muted: `#8b9bb8`
- Line: `rgba(120, 160, 220, 0.14)`
- Cyan: `#37e0ff`
- Violet: `#a78bff`
- Emerald: `#3ef2a9`
- Amber: `#ffb45c`
- Coral: `#ff6a5f`
- Sans font token: `var(--font-geist-sans)` from Geist
- Mono font token: `var(--font-geist-mono)` from Geist Mono

## Content rules

- Never invent facts, projects, certifications, employers, metrics, testimonials or links.
- Empty content stays honestly reserved.
- Only the three verified public profile URLs may be used.
- Only the approved email may be used.
- No placeholder URLs, no authenticated GitHub filter URLs, no lorem ipsum and no user-visible TODO/FIXME copy.
- The editorial principle is: power is demonstrated through sustained work, not words. Do not print that as a slogan.

## Experience principles

- Room purpose first, exhibit summary second, static page or reading panel third.
- 3D content stays short and spatial; long reading happens in HTML panels or static pages.
- The city may feel futuristic, but factual claims stay plain and verifiable.
- The Command Hub owns published projects and deployment status.
- Non-hub districts explain capabilities and orientation without inflating expertise.
- Reserved content is acceptable when the absence is honest.

## District information architecture

| id | name | accent | purpose | route | content source | completeness |
|---|---|---|---|---|---|---|
| `command-hub` | Command Hub | `#ff6a5f` | Projects & deployment headquarters | `/projects` | `DISTRICTS`, `INTERIORS`, `FEATURED_PROJECT`, `HUB_STATIONS` | Flagship hub and TrustTorch project are published; extra bays reserved |
| `dashboard-district` | Dashboard District | `#37e0ff` | BI, dashboards, reporting and analytical presentation | `/portfolio` | `DISTRICTS`, `INTERIORS`, `PROFILE.coreSkills` | Capability framing complete; no fake dashboard case studies |
| `insights-tower` | Insights Tower | `#a78bff` | Education, analytics direction and resume request | `/resume` | `DISTRICTS`, `INTERIORS`, `PROFILE.education` | Verified education complete; resume PDF absent by rule |
| `python-labs` | Python Labs | `#3ef2a9` | Python, Data Analysis, Machine Learning and NLP capability lab | none | `DISTRICTS`, `INTERIORS`, `PROFILE.coreSkills` | Capability framing complete; no separate static route |
| `knowledge-library` | Knowledge Library | `#ffb45c` | Education memory, continuous learning and light personality | none | `DISTRICTS`, `INTERIORS`, `PROFILE.education`, `PROFILE.hobbies`, verified links | Capability and personality framing complete; no certifications listed |

## Agent ownership matrix

Codex content/truth/quality lane may create or modify only:

- `portfolio.md`
- `src/lib/profile.ts`
- `src/lib/interiors.ts`
- `src/app/portfolio/page.tsx`
- `src/app/projects/page.tsx`
- `src/app/resume/page.tsx`
- `src/components/site/**`
- a new `scripts/` or `src/lib/__tests__/` content-validation file

Forbidden to this lane:

- `src/lib/store.ts`
- `playerState.ts`
- `districts.ts`
- `src/components/city/**`
- `src/components/hud/**`
- `src/app/page.tsx`
- `layout.tsx`
- `globals.css`
- `package.json`
- any config

If a forbidden file needs a change, write it under `## Cross-lane requests` here and stop there.

## Content validation

Run:

```bash
node scripts/validate-content.mjs
```

The utility scans `src/` and `.next-independent/` when present. It fails on lorem ipsum, placeholder URLs, user-visible TODO/FIXME text, unapproved "coming soon" copy, the authenticated GitHub filter URL, unapproved GitHub/LinkedIn/Kaggle URLs and any email other than `majidcamille1698@gmail.com`.

## Cross-lane requests

None.
