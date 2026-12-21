# Antigravity Agent Guidelines

Governs architecture, UI standards, credential lifecycle governance, state persistence, and workflows for **Microsoft Certification Tracker & Career Roadmap Tool** (`atozazure-cert-tracker`).

## 1. Architecture & Stack
- **Core**: React 19, React Router v7, Vite 8, Fluent UI v9 (`@fluentui/react-components`, `makeStyles`, `shorthands`, `tokens`, `FluentProvider`), `@dnd-kit/*`, `@fluentui/react-icons`, `@iconify/react`.
- **Directory Map (`src/`)**:
  - `data/`: `certificationPaths.js`, `appliedSkills.js`, `careerRoles.js`
  - `components/`: `Dashboard/`, `PathMap/`, `CareerPathBuilder/`, `CertDetail/`, `AppliedSkills/`, `PrivacyPolicy/`, `Layout/`, `common/`
  - `context/`, `hooks/`, `theme/` (`fluentTheme.js`, `motion.js`), `utils/` (`helpers.js`, `pricing.js`), `assets/`
- **Routing & Bundling**:
  - Primary routes: `/`, `/career-paths` (`?role=`), `/applied-skills`, `/path/:pathId` (`?cert=`), `/privacy`, and `*` redirecting to `/`.
  - Every primary route must render `<SEO />`, and lazy-loaded routes must render shimmer loading skeletons.
  - Preserve Rollup `manualChunks` in `vite.config.js` and SPA rewrite fallback in `staticwebapp.config.json`.

## 2. Fluent 2 Design System & UI Rules
- **Styling**: Use `@fluentui/react-components` with `makeStyles()`, `shorthands`, and `tokens`. Strictly **no Tailwind CSS**, no ad-hoc utility classes, and no per-component `.css` files (`src/index.css` is the only global stylesheet).
- **Tokens & Dynamic Accents**: Never hardcode hex/rgb colors or arbitrary metrics—use Fluent `tokens.*`, `src/theme/fluentTheme.js`, `src/theme/motion.js` (`MOTION_DURATION`, `MOTION_CURVE`), or CSS variables in `src/index.css`. Dynamic inline CSS vars are restricted to path/role accents (`--card-color`, `--detail-color`); never concatenate hex opacity strings (e.g. `${color}22`)—use `color-mix(...)`.
- **Dual-Theme Symmetry**: Any CSS variable added to `src/index.css` must define both `:root` (light) and `[data-theme="dark"]` values.
- **Shape & Anti-Pill Rule**: Use medium/large radii for controls and cards. Reserve circular/full radius strictly for status dots, numeric counters, avatars, and progress tracks—never pill buttons or rectangular cards.
- **Badge Placement (`src/components/common/Badge.jsx`)**:
  - **Cert cards**: Header = state badges only (`Beta`, `Retiring`, `Retired`, `Optional`, `New`, `Updated`, `Coming soon`); Footer = structural badges only (`Level`, prerequisites).
  - **Applied Skills cards**: Header = `New` + `Technical`/`Business` focus; Footer = `Level` + `Duration`.
  - **Career Path sequential cards**: Step 1 = Hands-on Lab Prep (`AlignedAppliedSkills`) -> Step 2 = Target Certification Exam.
- **Iconography**: Never import `@fluentui/react-icons` directly into feature components; register `...Regular` variants via `withSize(...)` in `src/components/common/IconMap.jsx`. Full-color brand SVGs live in `ProductIcons.jsx` with a transparent container background and `IconMap.Award` fallback.
- **Accessibility, Shortcuts & Feedback**:
  - Modals/drawers (`DataModal`, `SlideOverDrawer`, `CertDetail`, `AppliedSkillDetail`) must support `Escape`, backdrop click dismissal, and body scroll lock.
  - Guard single-key shortcuts against `INPUT`, `TEXTAREA`, `SELECT`, and `isContentEditable`.
  - Global hotkeys: `Ctrl/Cmd+K` (Command Palette), `Ctrl/Cmd+B` (Sidebar). In `CertDetail`: `S` cycles status, `E` toggles plan/exclude (rendered only for active `NOT_STARTED` exams), `Enter` opens Learn URL.
  - Always call `addToast(message, type)` on user state actions.

## 3. Data Models & Credential Lifecycle Governance
- **Sources & Helpers**: Maintain `src/data/certificationPaths.js` (11 tracks across 4 `PILLARS`), `src/data/appliedSkills.js`, and `src/data/careerRoles.js`. Reuse existing helpers in `src/data/*.js` and `src/utils/helpers.js`.
- **No Hardcoded Roles on Certs**: Never add `role`, `roles`, or `roleData` properties to certification objects in `certificationPaths.js` (computed dynamically from `careerRoles.js`).
- **Alphabetical Prerequisites**: Sort `prerequisites`, nested choice groups (`[['a', 'b']]` = 1 of N), and `recommendedPrereqs` alphabetically; sort resolved UI lists via `localeCompare`.
- **Cross-Reference Integrity**: When adding, renaming, or retiring a cert, audit `careerRoles.js` (`certs`), active exam `prerequisites` (point to official successor), and `appliedSkills.js` (`relatedCerts`).
- **Cert Lifecycle**:
  1. `isComingSoon: true` -> `isBeta: true | 'Beta from Month YYYY'` -> GA (`isNew: true`, remove `isBeta`) -> updates (`isUpdated: true`).
  2. Retiring: set `retirementDate: 'YYYY-MM-DD'` while keeping the cert in its active track.
  3. Retired: move to `retired-exams` under `PILLARS.RETIRED` with `branch: 'retired'` and `isIndependent: true`.
  4. **12-Month Pruning**: Permanently delete certs >12 months past `retirementDate` and clean up residual references.
- **Rule of Recency**: Whenever adding or updating credentials, scan `certificationPaths.js` and `appliedSkills.js` to remove stale `isNew: true` and `isUpdated: true` flags from older entries.
- **Applied Skills Zero-Retired Policy**: Never archive retired Applied Skills under `PILLARS.RETIRED`; immediately prune them from `src/data/appliedSkills.js`.
- **Verification Quality Gates**:
  - Verify against official sources: Tech Community Skills Hub (`https://techcommunity.microsoft.com/category/skills-hub/blog/skills-hub-blog`), Credential Retirement Registry (`https://learn.microsoft.com/en-us/credentials/support/credential-retirement`), and Microsoft Learn Credentials (`https://learn.microsoft.com/en-us/credentials/`).
  - All `learnUrl` links must return HTTP 200 without retirement notices.
  - Badge `<img>` elements must use `loading="lazy"`, resolve via `getBadgeUrl` / `getAppliedSkillBadgeUrl` (preserving overrides such as `ab-700`, `ab-701`, `ab-730`, `ab-731`), and fall back to `IconMap.Award`.

## 4. State Persistence, Tracking & Pricing
- **Backup, Restore & Reset Parity**: Any new persistent state in `useProgress.js` (`ms-cert-tracker-*` keys) must be wired into `exportProgressJSON()`, `importProgressJSON()`, and `resetAll()`.
- **Tracking & `setStatus` Rules**:
  - Tracked paths include non-retired certs except unstarted IDs in `dismissedCerts`; unstarted certs from untracked paths can be bookmarked in `trackedCerts`.
  - Setting `IN_PROGRESS` adds to `trackedCerts` and removes from `dismissedCerts`.
  - Setting `COMPLETED` removes from both, updates `completionDates[certId]`, and triggers prerequisite unlock celebration toasts via `getCertificationsRequiring(certId)`.
  - `Associate`, `Expert`, and `Specialty` certs (`doesCertExpire(level)`) transition to `NEEDS_RENEWAL` after 365 days (`Fundamentals` never expire).
- **Multi-Currency Pricing (`src/utils/pricing.js`)**: Never hardcode currency symbols; use `getCostsForLevel`, `getExamCost`, or `getFormattedExamCost` (`GBP` default, `USD`, `EUR`).

## 5. Developer Workflows & Quality Gates
1. **Apply & Verify**: Complete code, style, and data changes.
2. **Version Bump (`package.json`)**: Patch = fixes/data/lifecycle; Minor = UI/features/tracks; Major = breaking/architectural. **Skip version bumps for docs-only changes** (e.g. `README.md`, `.agents/AGENTS.md`).
3. **Lint**: Run `npm run lint` and resolve all ESLint errors/warnings.
4. **Build**: Run `npm run build` and verify zero Vite/Rollup errors.
5. **Commit & Push**: Use Conventional Commits (`feat:`, `fix:`, `data:`, `style:`, `docs:`, `chore:`) and sync to remote.
