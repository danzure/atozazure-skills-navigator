# Header Design Export — AI Agent Instructions (Fluent 2 / React)

Use these instructions to replicate the **atozazure** header design on the **Skills Navigator** site so both applications share a unified Fluent 2 chrome. Copy and paste this document directly into the AI coding agent working on the Skills Navigator repository.

---

## 1. Overview & Scope

**Goal**: Implement a sticky Fluent 2 top header bar matching `atozazure-web` in visual style, spacing, typography, theme switching, and command palette behaviour.

### Included
- Sticky top header bar with brand-blue light mode and neutral dark mode.
- Left brand group: icon (`2rem × 2rem`) + title link.
- Right action group:
  - Responsive Command Palette search trigger button (`Ctrl K` / `⌘K`).
  - 3-way segmented pill `ThemeToggle` (`Light` / `System` / `Dark`) with a gliding active thumb and circular View Transition reveal.
- Global keyboard shortcut listener (`Ctrl+K` / `Cmd+K` / `/`) and Fluent 2 Command Palette dialog shell (`Dialog` + `DialogSurface` + `KbdHint`).

### Explicitly Excluded
- Desktop horizontal navigation links and dropdown menus (`About`, `Tools`, `Resources`, `Contact`).
- Mobile navigation drawer (`MobileNavDrawer`) and hamburger trigger button (`Navigation24Regular`).

> [!IMPORTANT]
> **Critical responsive adaptation**: In `atozazure-web`, `ThemeToggle` is hidden below `900px` because it moves inside the mobile navigation drawer. Because this export excludes the mobile drawer, **`ThemeToggle` MUST remain visible at all viewport widths**. Do **not** wrap it in a `display: none` rule below `900px`.

---

## 2. Dependencies & Fluent 2 Theme Foundation

### Required Packages
```bash
npm install @fluentui/react-components @fluentui/react-icons framer-motion
```

Wrap the application root with Framer Motion's `<LazyMotion>` and `<MotionConfig>`:
```jsx
import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";

<LazyMotion features={domAnimation} strict>
  <MotionConfig reducedMotion="user">
    {/* App content */}
  </MotionConfig>
</LazyMotion>
```

### Azure Brand Ramp & Custom Themes (`src/main.jsx`)
Use this exact brand ramp and theme configuration inside `<FluentProvider>` so colours and canvas tokens match `atozazure-web`:

```jsx
import {
  FluentProvider,
  createLightTheme,
  createDarkTheme,
} from "@fluentui/react-components";

const azureBrandRamp = {
  10: "#020305",
  20: "#111723",
  30: "#16263d",
  40: "#193253",
  50: "#1b3f6a",
  60: "#1b4c82",
  70: "#18599b",
  80: "#0078d4", // Primary Azure Blue
  90: "#2886de",
  100: "#3e94e8",
  110: "#51a2f1",
  120: "#63b0fa",
  130: "#7bbfdf",
  140: "#94ccf6",
  150: "#afd9f9",
  160: "#cce6fd",
};

const segoeFontFamily =
  '"Segoe UI", "Segoe UI Web (West European)", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif';

const customLightTheme = {
  ...createLightTheme(azureBrandRamp),
  fontFamilyBase: segoeFontFamily,
  colorNeutralBackgroundCanvas: "#f5f5f5",
};

const customDarkTheme = {
  ...createDarkTheme(azureBrandRamp),
  fontFamilyBase: segoeFontFamily,
  colorNeutralBackgroundCanvas: "#0f0f0f",
};
```

### Styling & Motion Rules
- **Tokens only**: Do not hardcode hex, named, `rgb`, or `rgba` colours in component styles. Always use Fluent 2 `tokens.*`. For translucent overlays on the brand-blue light header, use `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} <percent>%, transparent)`.
- **No arbitrary pixel values**: Use `rem` units and Fluent spacing, font, stroke, and radius tokens (`@media` pixel breakpoints are permitted).
- **Explicit CSS transitions**: Never use `transition: all`. Always specify `transitionProperty`, `transitionDuration`, and `transitionTimingFunction` (or explicit longhands).
- **Framer Motion physics**: Never pass Fluent CSS variable strings (like `tokens.durationNormal`) to Framer Motion — `parseFloat()` produces `NaN` and stalls animations. Import numeric durations and cubic-bezier arrays from `motionTokens.js`.
- **Griffel classes**: Merge conditional classes with `mergeClasses(...)` from `@fluentui/react-components`.

---

## 3. Header Bar Specification (`Header.jsx`)

### Sticky Container
| Property | Mobile (`< 768px`) | Tablet (`768px–899px`) | Desktop (`>= 900px`) |
| --- | --- | --- | --- |
| `position` | `sticky`, `top: 0`, `zIndex: 100` | same | same |
| `width` | `100%` (`boxSizing: "border-box"`) | same | same |
| `height` / `minHeight` / `maxHeight` | `3.5rem` | `3.5rem` | `3rem` |
| Horizontal padding | `tokens.spacingHorizontalM` | `tokens.spacingHorizontalXL` | `tokens.spacingHorizontalXL` |
| Bottom border | `tokens.strokeWidthThin solid` | same | same |
| Transitions | `background-color, border-bottom-color` (`durationNormal`, `curveEasyEase`) | same | same |

- **Light mode (`headerLight`)**:
  - `backgroundColor`: `tokens.colorBrandBackground`
  - `borderBottomColor`: `"transparent"`
  - `color`: `tokens.colorNeutralForegroundOnBrand`
  - `boxShadow`: `tokens.shadow2`
- **Dark mode (`headerDark`)**:
  - `backgroundColor`: `tokens.colorNeutralBackground1`
  - `borderBottomColor`: `tokens.colorNeutralStroke2`
  - `color`: `tokens.colorNeutralForeground1`
  - `boxShadow`: `tokens.shadow2`

### Left Section (Brand Icon + Title)
- Container: `display: "flex"`, `alignItems: "center"`, `gap: tokens.spacingHorizontalS`, `minWidth: 0`, `flexShrink: 0`.
- Brand link (`<Link to="/">` or equivalent home link):
  - Font: `"Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif`
  - `fontWeight`: `tokens.fontWeightSemibold`
  - `fontSize`: `"1.125rem"`
  - `lineHeight`: `"1.6875rem"`
  - `letterSpacing`: `"-0.025em"`
  - `gap`: `tokens.spacingHorizontalXS`
  - `minHeight`: `"2.75rem"` below `900px`, `"auto"` at `>= 900px`
  - Hover: `opacity: 0.8` (`durationFast`, `curveEasyEase`)
  - Focus-visible: `outlineWidth: tokens.strokeWidthThin`, `outlineStyle: "solid"`, `outlineColor: tokens.colorStrokeFocus2`, `outlineOffset: tokens.strokeWidthThick`
  - Light colour: `tokens.colorNeutralForegroundOnBrand`
  - Dark colour: `tokens.colorNeutralForeground1`
- Brand icon (`<img>`, `width="32"`, `height="32"`, `2rem × 2rem`):
  - Light mode: `filter: "brightness(0) invert(1)"` (renders crisp white on Azure blue).
  - Dark mode: `filter: "none"`.
  - Substitute the Skills Navigator logo asset and title text (e.g. `Skills Navigator`).

### Right Section (Command Palette Trigger + `ThemeToggle`)
- Container: `display: "flex"`, `alignItems: "center"`, `justifyContent: "flex-end"`, `gap: tokens.spacingHorizontalS`, `flexShrink: 0`, `zIndex: 10`.
- Renders the compact Command Palette button followed by `<ThemeToggle />`. Both remain visible on all screen sizes.

---

## 4. Command Palette Trigger & Dialog Specification

### Trigger Button (`searchCompactBtn`)
| Breakpoint | Width | Height | Layout & Content |
| --- | --- | --- | --- |
| `< 640px` | `2.75rem` | `2.75rem` | Centred icon only: `<Search20Regular />`. Label and `<kbd>` hidden. |
| `640px–899px` | `12rem` | `2.75rem` | `space-between`, padding `0 tokens.spacingHorizontalM`: `<Search16Regular />` + `"Search"` + `<kbd>` (`⌘K` or `Ctrl K`). |
| `900px–1023px` | `12rem` | `2rem` | Same as above, compact desktop height. |
| `>= 1024px` | `14rem` | `2rem` | Same as above, wider search field. |

- **Light mode**:
  - Background: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 15%, transparent)`
  - Border: `strokeWidthThin solid color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 30%, transparent)`
  - Colour: `tokens.colorNeutralForegroundOnBrand`
  - Hover: background `25%`, border `50%`, `boxShadow: tokens.shadow2`
  - `<kbd>` badge: background `20%`, border `35%`, colour `tokens.colorNeutralForegroundOnBrand`
- **Dark mode**:
  - Background: `tokens.colorNeutralBackground2`
  - Border: `strokeWidthThin solid tokens.colorNeutralStroke2`
  - Colour: `tokens.colorNeutralForeground2`
  - Hover: background `tokens.colorNeutralBackground1Hover`, border `tokens.colorBrandStroke1`, colour `tokens.colorNeutralForeground1`, `boxShadow: tokens.shadow2`
  - `<kbd>` badge: background `tokens.colorNeutralBackground1`, border `tokens.colorNeutralStroke2`, colour `tokens.colorNeutralForeground3`

### Global Keyboard Shortcuts (`App.jsx`)
- `Ctrl+K` / `Cmd+K`: `preventDefault()`, lazy-loads (if needed) and toggles the Command Palette dialog.
- `/`: Opens the Command Palette **only** when focus is not inside `<input>`, `<textarea>`, or `isContentEditable`, and when no `[data-local-filter-input="true"]` element is present on the page.

### Command Palette Dialog Shell (`CommandPalette.jsx`)
Replicate the Fluent 2 dialog shell and populate the search index with **Skills Navigator's own routes, skills, exams, tools, and actions**:
- Wrapper: Lazy-loaded `<Dialog open={isOpen} onOpenChange={(_, data) => onOpenChange(data.open)} modalType="modal">`.
- Surface (`<DialogSurface>`):
  - `maxWidth: "42rem"`, `width: "100%"`, `padding: 0`, `overflow: "hidden"`
  - `borderRadius: tokens.borderRadiusXLarge`, `backgroundColor: tokens.colorNeutralBackground1`
  - `border: strokeWidthThin solid tokens.colorNeutralStroke1`, `boxShadow: tokens.shadow28`
  - Entrance animation: `opacity: 0, translateY(-0.375rem) scale(0.985)` → `opacity: 1, translateY(0) scale(1)` over `tokens.durationNormal` with `tokens.curveDecelerateMax` (disabled under `prefers-reduced-motion: reduce`).
  - Mobile (`max-width: 639.98px`): top-anchored (`top: tokens.spacingVerticalM`), `width: "calc(100vw - 1rem)"`, `maxHeight: "calc(100dvh - 1.5rem)"`; optionally track `window.visualViewport` so the dialog stays above the virtual keyboard. Avoid immediate input autofocus on coarse-pointer/mobile devices.
- **Search header**: `borderBottom: strokeWidthThin solid tokens.colorNeutralStroke2` (transitions to `tokens.colorBrandStroke1` on `:focus-within`), borderless Fluent `<Input>` with `<Search20Regular />` prefix (turns `tokens.colorBrandForeground1` on `:focus-within`), subtle clear button (`<Dismiss16Regular />`) when `query` is non-empty, desktop `<KbdHint>Esc</KbdHint>`, and mobile-only close button (`<Dismiss20Regular />`, hidden at `>= 640px`).
- **Category filter pill row (optional)**: `backgroundColor: tokens.colorNeutralBackground2`, horizontal scroll with hidden scrollbar, `role="tablist"`, rounded pill buttons; active pill uses `backgroundColor: tokens.colorBrandBackground` + `tokens.colorNeutralForegroundOnBrand`.
- **Results list**: Keyboard navigable with `↑` / `↓` (scroll active item into view without scrolling ancestors), `←` / `→` to switch filter tabs, `Enter` to run action, `Esc` to close.
- **Footer bar**: `backgroundColor: tokens.colorNeutralBackground2`, `borderTop: strokeWidthThin solid tokens.colorNeutralStroke2`. Left side shows shortcut hints (`↑ ↓ to navigate`, `← → to filter`, `↵ to select`, `Esc to close`, hidden `< 640px`). Right side displays `tabular-nums` item count (and a mobile-only `Reset` button when a filter or query is active).

---

## 5. 3-Way Segmented Pill `ThemeToggle` & `ThemeContext`

- Semantics: `role="radiogroup"` with `aria-label="Theme preference"` and three `role="radio"` buttons (`light`, `system`, `dark`) with roving `tabIndex` (`0` for active, `-1` for inactive).
- Keyboard: `ArrowRight`/`ArrowDown` next, `ArrowLeft`/`ArrowUp` previous, `Home` first (`light`), `End` last (`dark`). Moving focus also selects the option.
- Track: `height: "2rem"`, `padding: tokens.spacingHorizontalXXS`, `gap: tokens.spacingHorizontalXXS`, `borderRadius: tokens.borderRadiusCircular`.
  - Light track: `color-mix` `14%` fill, `22%` border (using `colorNeutralForegroundOnBrand`).
  - Dark track: `tokens.colorNeutralBackground3` fill, `tokens.colorNeutralStroke2` border.
- Segments & gliding active thumb: `1.625rem × 1.625rem`, `borderRadiusCircular`.
  - Thumb translates horizontally via `translateX(calc(${activeIndex} * (1.625rem + ${tokens.spacingHorizontalXXS})))` over `durationFast` with `curveDecelerateMax`.
  - Light thumb: `tokens.colorNeutralForegroundOnBrand` + `shadow2`.
  - Dark thumb: `tokens.colorNeutralBackground1` + `strokeWidthThin solid colorNeutralStroke1` + `shadow2`.
  - Active icon colour: `tokens.colorBrandForeground1` in both themes, using the `Filled` icon variant when active and `Regular` when inactive (`WeatherSunny16*`, `Desktop16*`, `WeatherMoon16*`).
- Tooltips: Wrap each button in `<Tooltip relationship="label" positioning="below" withArrow>`.
- Icon micro-animation: `m.span` from Framer Motion rotating sun from `-20°`→`0°`, moon from `18°`→`0°`, and scaling `0.94`→`1` using `motionDurations.normal` (`0.2`) and `motionCurves.decelerateMax` (`[0.1, 0.9, 0.2, 1]`).
- View Transition reveal (`ThemeContext.jsx`): On theme change where `nextIsDark !== isDarkMode`, if `document.startViewTransition` exists and `prefers-reduced-motion: reduce` is not active, expand a `clipPath` circle from the clicked button's centre over `400ms` (`motionDurations.slower * 1000`) with `cubic-bezier(0.1, 0.9, 0.2, 1)`. Persist preference in `localStorage` under a site-appropriate key (e.g. `skills-navigator-theme-pref`).

---

## 6. Reference Implementation Code

### `src/utils/motionTokens.js` (Minimal Subset)
```js
export const motionDurations = {
  ultraFast: 0.05,
  faster: 0.1,
  fast: 0.15,
  normal: 0.2,
  gentle: 0.25,
  slow: 0.3,
  slower: 0.4,
  ultraSlow: 0.5,
};

export const motionCurves = {
  easyEase: [0.33, 0, 0.67, 1],
  decelerateMax: [0.1, 0.9, 0.2, 1],
  accelerateMid: [1, 0, 1, 1],
};
```

### `src/index.css` (View Transition & Reduced-Motion Snippet)
```css
html.theme-transitioning::view-transition-old(root),
html.theme-transitioning::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

html.theme-transitioning::view-transition-old(root) {
  z-index: 1;
}

html.theme-transitioning::view-transition-new(root) {
  z-index: 9999;
}

html.theme-transitioning *,
html.theme-transitioning *::before,
html.theme-transitioning *::after {
  transition-duration: 0ms !important;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### `src/contexts/ThemeContext.jsx`
```jsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { flushSync } from "react-dom";
import { motionDurations, motionCurves } from "../utils/motionTokens";

const STORAGE_KEY = "skills-navigator-theme-pref"; // Adjust to your app's key

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [themePref, setThemePref] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "system" || stored === "light" || stored === "dark") {
        return stored;
      }
    } catch {
      // Ignore storage access errors
    }
    return "system";
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-color-scheme: dark)").matches
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mediaQuery) return;
    const handleChange = (e) => setSystemPrefersDark(e.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const isDarkMode =
    themePref === "system" ? systemPrefersDark : themePref === "dark";

  const isDarkModeRef = useRef(isDarkMode);
  const systemPrefersDarkRef = useRef(systemPrefersDark);
  const transitionIdRef = useRef(0);

  useEffect(() => {
    isDarkModeRef.current = isDarkMode;
    systemPrefersDarkRef.current = systemPrefersDark;
  }, [isDarkMode, systemPrefersDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, themePref);
    } catch {
      // Ignore quota or privacy sandbox exceptions
    }
  }, [themePref]);

  useEffect(() => {
    const activeColor = isDarkMode ? "#0f0f0f" : "#f5f5f5";
    document.documentElement.style.colorScheme = isDarkMode ? "dark" : "light";

    const lightMeta = document.querySelector(
      'meta[name="theme-color"][media*="light"]'
    );
    const darkMeta = document.querySelector(
      'meta[name="theme-color"][media*="dark"]'
    );

    if (lightMeta && darkMeta) {
      if (themePref === "system") {
        lightMeta.setAttribute("content", "#f5f5f5");
        darkMeta.setAttribute("content", "#0f0f0f");
      } else {
        lightMeta.setAttribute("content", activeColor);
        darkMeta.setAttribute("content", activeColor);
      }
    }
  }, [isDarkMode, themePref]);

  const setTheme = useCallback((newTheme, origin) => {
    const nextIsDark =
      newTheme === "system" ? systemPrefersDarkRef.current : newTheme === "dark";

    const canAnimateViewTransition =
      nextIsDark !== isDarkModeRef.current &&
      typeof document !== "undefined" &&
      typeof document.startViewTransition === "function" &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (!canAnimateViewTransition) {
      setThemePref(newTheme);
      return;
    }

    const x = origin?.x ?? window.innerWidth - 48;
    const y = origin?.y ?? 24;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const currentId = ++transitionIdRef.current;
    document.documentElement.classList.add("theme-transitioning");

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setThemePref(newTheme);
      });
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: motionDurations.slower * 1000,
            easing: `cubic-bezier(${motionCurves.decelerateMax.join(", ")})`,
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // Ignore aborted transitions when toggling rapidly
      });

    transition.finished.finally(() => {
      if (transitionIdRef.current === currentId) {
        document.documentElement.classList.remove("theme-transitioning");
      }
    });
  }, []);

  const contextValue = useMemo(
    () => ({ isDarkMode, themePref, setTheme, systemPrefersDark }),
    [isDarkMode, themePref, setTheme, systemPrefersDark]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
```

### `src/components/ThemeToggle.jsx`
```jsx
import { useRef } from "react";
import {
  makeStyles,
  shorthands,
  tokens,
  mergeClasses,
  Tooltip,
} from "@fluentui/react-components";
import {
  WeatherSunny16Regular,
  WeatherSunny16Filled,
  Desktop16Regular,
  Desktop16Filled,
  WeatherMoon16Regular,
  WeatherMoon16Filled,
} from "@fluentui/react-icons";
import { m } from "framer-motion";
import { useTheme } from "../contexts/ThemeContext";
import { motionDurations, motionCurves } from "../utils/motionTokens";

const useStyles = makeStyles({
  track: {
    position: "relative",
    height: "2rem",
    display: "inline-flex",
    alignItems: "center",
    flexShrink: 0,
    ...shorthands.padding(tokens.spacingHorizontalXXS),
    gap: tokens.spacingHorizontalXXS,
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    boxSizing: "border-box",
    transitionProperty: "background-color, border-color",
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
  },
  trackLight: {
    backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 14%, transparent)`,
    ...shorthands.border(
      tokens.strokeWidthThin,
      "solid",
      `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 22%, transparent)`
    ),
  },
  trackDark: {
    backgroundColor: tokens.colorNeutralBackground3,
    ...shorthands.border(
      tokens.strokeWidthThin,
      "solid",
      tokens.colorNeutralStroke2
    ),
  },
  segment: {
    position: "relative",
    zIndex: 1,
    width: "1.625rem",
    height: "1.625rem",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    ...shorthands.padding("0"),
    ...shorthands.border("none"),
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    backgroundColor: "transparent",
    cursor: "pointer",
    userSelect: "none",
    boxSizing: "border-box",
    transitionProperty: "background-color, color",
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    ":focus-visible": {
      outlineWidth: tokens.strokeWidthThin,
      outlineStyle: "solid",
      outlineColor: tokens.colorStrokeFocus2,
      outlineOffset: tokens.strokeWidthThick,
    },
  },
  segmentLight: {
    color: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 78%, transparent)`,
    ":hover": {
      color: tokens.colorNeutralForegroundOnBrand,
      backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 14%, transparent)`,
    },
  },
  segmentDark: {
    color: tokens.colorNeutralForeground3,
    ":hover": {
      color: tokens.colorNeutralForeground1,
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  segmentLightActive: {
    color: tokens.colorBrandForeground1,
    ":hover": {
      backgroundColor: "transparent",
      color: tokens.colorBrandForeground1,
    },
  },
  segmentDarkActive: {
    color: tokens.colorBrandForeground1,
    ":hover": {
      backgroundColor: "transparent",
      color: tokens.colorBrandForeground1,
    },
  },
  activeThumb: {
    position: "absolute",
    top: tokens.spacingHorizontalXXS,
    left: tokens.spacingHorizontalXXS,
    width: "1.625rem",
    height: "1.625rem",
    boxSizing: "border-box",
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    zIndex: 0,
    pointerEvents: "none",
    transitionProperty: "transform, background-color, border-color",
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveDecelerateMax,
  },
  thumbLight: {
    backgroundColor: tokens.colorNeutralForegroundOnBrand,
    boxShadow: tokens.shadow2,
  },
  thumbDark: {
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border(
      tokens.strokeWidthThin,
      "solid",
      tokens.colorNeutralStroke1
    ),
    boxShadow: tokens.shadow2,
  },
  iconLayer: {
    position: "relative",
    zIndex: 1,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    lineHeight: 0,
  },
});

const iconTransition = {
  duration: motionDurations.normal,
  ease: motionCurves.decelerateMax,
};

function getIconAnimate(id, isSelected) {
  if (id === "light") {
    return { rotate: isSelected ? 0 : -20, scale: isSelected ? 1 : 0.94 };
  }
  if (id === "dark") {
    return { rotate: isSelected ? 0 : 18, scale: isSelected ? 1 : 0.94 };
  }
  return { scale: isSelected ? 1 : 0.94 };
}

export default function ThemeToggle() {
  const { isDarkMode, themePref, setTheme, systemPrefersDark } = useTheme();
  const styles = useStyles();
  const buttonRefs = useRef([]);

  const options = [
    {
      id: "light",
      tooltip: "Light theme",
      RegularIcon: WeatherSunny16Regular,
      FilledIcon: WeatherSunny16Filled,
    },
    {
      id: "system",
      tooltip: `Sync with system (${systemPrefersDark ? "Dark" : "Light"})`,
      RegularIcon: Desktop16Regular,
      FilledIcon: Desktop16Filled,
    },
    {
      id: "dark",
      tooltip: "Dark theme",
      RegularIcon: WeatherMoon16Regular,
      FilledIcon: WeatherMoon16Filled,
    },
  ];

  const selectOption = (optionId, buttonEl) => {
    const rect = buttonEl?.getBoundingClientRect();
    const origin = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : undefined;
    setTheme(optionId, origin);
  };

  const handleKeyDown = (e) => {
    const currentIndex = options.findIndex((opt) => opt.id === themePref);
    const activeIndex = currentIndex >= 0 ? currentIndex : 1;
    let nextIndex;

    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        nextIndex = (activeIndex + 1) % options.length;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        nextIndex = (activeIndex - 1 + options.length) % options.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = options.length - 1;
        break;
      default:
        return;
    }

    e.preventDefault();
    const nextOption = options[nextIndex];
    const nextButton = buttonRefs.current[nextIndex];
    nextButton?.focus();
    selectOption(nextOption.id, nextButton);
  };

  const matchedIndex = options.findIndex((opt) => opt.id === themePref);
  const activeIndex = matchedIndex >= 0 ? matchedIndex : 1;

  return (
    <div
      role="radiogroup"
      aria-label="Theme preference"
      className={mergeClasses(
        styles.track,
        isDarkMode ? styles.trackDark : styles.trackLight
      )}
      onKeyDown={handleKeyDown}
    >
      <span
        aria-hidden="true"
        className={mergeClasses(
          styles.activeThumb,
          isDarkMode ? styles.thumbDark : styles.thumbLight
        )}
        style={{
          transform: `translateX(calc(${activeIndex} * (1.625rem + ${tokens.spacingHorizontalXXS})))`,
        }}
      />
      {options.map((option, index) => {
        const isSelected = themePref === option.id;
        const IconComponent = isSelected
          ? option.FilledIcon
          : option.RegularIcon;

        return (
          <Tooltip
            key={option.id}
            content={option.tooltip}
            relationship="label"
            positioning="below"
            withArrow
          >
            <button
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={option.tooltip}
              tabIndex={isSelected ? 0 : -1}
              onClick={(e) => selectOption(option.id, e.currentTarget)}
              className={mergeClasses(
                styles.segment,
                isDarkMode ? styles.segmentDark : styles.segmentLight,
                isSelected &&
                  (isDarkMode
                    ? styles.segmentDarkActive
                    : styles.segmentLightActive)
              )}
            >
              <m.span
                className={styles.iconLayer}
                initial={false}
                animate={getIconAnimate(option.id, isSelected)}
                transition={iconTransition}
              >
                <IconComponent />
              </m.span>
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}
```

### `src/components/KbdHint.jsx`
```jsx
import {
  makeStyles,
  mergeClasses,
  shorthands,
  tokens,
} from "@fluentui/react-components";

const useStyles = makeStyles({
  kbd: {
    display: "none",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    userSelect: "none",
    boxSizing: "border-box",
    minWidth: "1.25rem",
    height: "1.25rem",
    ...shorthands.padding("0", tokens.spacingHorizontalXS),
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground3,
    ...shorthands.border(
      tokens.strokeWidthThin,
      "solid",
      tokens.colorNeutralStroke2
    ),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightSemibold,
    fontVariantNumeric: "tabular-nums",
    letterSpacing: "0.02em",
    "@media (min-width: 640px)": {
      display: "inline-flex",
    },
  },
  inline: {
    marginLeft: tokens.spacingHorizontalS,
  },
});

export default function KbdHint({ children, inline = false, title, className }) {
  const styles = useStyles();

  return (
    <kbd
      aria-hidden="true"
      title={title}
      className={mergeClasses(styles.kbd, inline && styles.inline, className)}
    >
      {children}
    </kbd>
  );
}
```

### `src/layout/Header.jsx` (Minimal Unified Version — No Navigation Items)
```jsx
import { useMemo } from "react";
import {
  makeStyles,
  shorthands,
  mergeClasses,
  tokens,
} from "@fluentui/react-components";
import { Search16Regular, Search20Regular } from "@fluentui/react-icons";
import { Link } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";

const useStyles = makeStyles({
  headerBase: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    position: "sticky",
    top: 0,
    zIndex: 100,
    width: "100%",
    height: "3.5rem",
    minHeight: "3.5rem",
    maxHeight: "3.5rem",
    boxSizing: "border-box",
    ...shorthands.padding("0", tokens.spacingHorizontalM),
    transitionProperty: "background-color, border-bottom-color",
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
    ...shorthands.borderBottom(tokens.strokeWidthThin, "solid", "transparent"),
    "@media (min-width: 768px)": {
      ...shorthands.padding("0", tokens.spacingHorizontalXL),
    },
    "@media (min-width: 900px)": {
      height: "3rem",
      minHeight: "3rem",
      maxHeight: "3rem",
    },
  },
  headerLight: {
    backgroundColor: tokens.colorBrandBackground,
    borderBottomColor: "transparent",
    color: tokens.colorNeutralForegroundOnBrand,
    boxShadow: tokens.shadow2,
  },
  headerDark: {
    backgroundColor: tokens.colorNeutralBackground1,
    borderBottomColor: tokens.colorNeutralStroke2,
    color: tokens.colorNeutralForeground1,
    boxShadow: tokens.shadow2,
  },

  // Left Section: Brand Icon & Title
  headerLeftGroup: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
    minWidth: 0,
    zIndex: 10,
    flexShrink: 0,
  },
  brandContainer: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    minWidth: 0,
  },
  brandLink: {
    fontFamily:
      '"Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif',
    fontWeight: tokens.fontWeightSemibold,
    fontSize: "1.125rem",
    lineHeight: "1.6875rem",
    letterSpacing: "-0.025em",
    textDecoration: "none",
    cursor: "pointer",
    flexShrink: 0,
    display: "inline-flex",
    alignItems: "center",
    minHeight: "2.75rem",
    gap: tokens.spacingHorizontalXS,
    transitionProperty: "opacity",
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    "@media (min-width: 900px)": {
      minHeight: "auto",
    },
    ":hover": {
      opacity: 0.8,
    },
    ":focus-visible": {
      outlineWidth: tokens.strokeWidthThin,
      outlineStyle: "solid",
      outlineColor: tokens.colorStrokeFocus2,
      outlineOffset: tokens.strokeWidthThick,
    },
  },
  brandLinkLight: {
    color: tokens.colorNeutralForegroundOnBrand,
  },
  brandLinkDark: {
    color: tokens.colorNeutralForeground1,
  },
  brandIcon: {
    width: "2rem",
    height: "2rem",
    objectFit: "contain",
    display: "block",
    flexShrink: 0,
    userSelect: "none",
    transitionProperty: "filter",
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
  },
  brandIconLight: {
    filter: "brightness(0) invert(1)",
  },
  brandIconDark: {
    filter: "none",
  },

  // Right Actions Group: Command Palette Trigger + ThemeToggle (always visible)
  headerRightGroup: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: tokens.spacingHorizontalS,
    flexShrink: 0,
    zIndex: 10,
  },
  searchCompactBtn: {
    width: "2.75rem",
    height: "2.75rem",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacingHorizontalS,
    ...shorthands.padding("0"),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    cursor: "pointer",
    userSelect: "none",
    touchAction: "manipulation",
    boxSizing: "border-box",
    transitionProperty: "background-color, border-color, color, box-shadow",
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    "@media (min-width: 640px)": {
      width: "12rem",
      justifyContent: "space-between",
      ...shorthands.padding("0", tokens.spacingHorizontalM),
    },
    "@media (min-width: 900px)": {
      height: "2rem",
    },
    "@media (min-width: 1024px)": {
      width: "14rem",
    },
    ":focus-visible": {
      outlineWidth: tokens.strokeWidthThin,
      outlineStyle: "solid",
      outlineColor: tokens.colorStrokeFocus2,
      outlineOffset: tokens.strokeWidthThick,
    },
  },
  searchLeft: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    minWidth: 0,
  },
  searchIconMobile: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    "@media (min-width: 640px)": {
      display: "none",
    },
  },
  searchIconDesktop: {
    display: "none",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    "@media (min-width: 640px)": {
      display: "inline-flex",
    },
  },
  searchCompactLight: {
    backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 15%, transparent)`,
    ...shorthands.border(
      tokens.strokeWidthThin,
      "solid",
      `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 30%, transparent)`
    ),
    color: tokens.colorNeutralForegroundOnBrand,
    ":hover": {
      backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 25%, transparent)`,
      ...shorthands.borderColor(
        `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 50%, transparent)`
      ),
      boxShadow: tokens.shadow2,
    },
  },
  searchCompactDark: {
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.border(
      tokens.strokeWidthThin,
      "solid",
      tokens.colorNeutralStroke2
    ),
    color: tokens.colorNeutralForeground2,
    ":hover": {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      ...shorthands.borderColor(tokens.colorBrandStroke1),
      color: tokens.colorNeutralForeground1,
      boxShadow: tokens.shadow2,
    },
  },
  searchCompactLabel: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightRegular,
    display: "none",
    "@media (min-width: 640px)": {
      display: "inline",
    },
  },
  searchKbdBadge: {
    display: "none",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: tokens.fontFamilyMonospace,
    ...shorthands.padding(tokens.spacingVerticalXXS, tokens.spacingHorizontalXS),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightSemibold,
    flexShrink: 0,
    "@media (min-width: 640px)": {
      display: "inline-flex",
    },
  },
  searchKbdDark: {
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground3,
    ...shorthands.border(
      tokens.strokeWidthThin,
      "solid",
      tokens.colorNeutralStroke2
    ),
  },
  searchKbdLight: {
    backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 20%, transparent)`,
    color: tokens.colorNeutralForegroundOnBrand,
    ...shorthands.border(
      tokens.strokeWidthThin,
      "solid",
      `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 35%, transparent)`
    ),
  },
});

export default function Header({ onOpenCommandPalette }) {
  const { isDarkMode } = useTheme();
  const styles = useStyles();

  const isMac = useMemo(() => {
    return (
      typeof navigator !== "undefined" &&
      navigator.platform?.toUpperCase().includes("MAC")
    );
  }, []);

  return (
    <header
      className={mergeClasses(
        styles.headerBase,
        isDarkMode ? styles.headerDark : styles.headerLight
      )}
    >
      {/* Brand Title & Icon (Left) */}
      <div className={styles.headerLeftGroup}>
        <div className={styles.brandContainer}>
          <Link
            to="/"
            className={mergeClasses(
              styles.brandLink,
              isDarkMode ? styles.brandLinkDark : styles.brandLinkLight
            )}
            aria-label="Go to homepage"
          >
            <img
              src="/favicon-192x192.png" // Substitute Skills Navigator logo
              alt=""
              aria-hidden="true"
              width="32"
              height="32"
              decoding="async"
              className={mergeClasses(
                styles.brandIcon,
                isDarkMode ? styles.brandIconDark : styles.brandIconLight
              )}
            />
            <span>Skills Navigator</span>
          </Link>
        </div>
      </div>

      {/* Command Palette Trigger + ThemeToggle (Right) */}
      <div className={styles.headerRightGroup}>
        <button
          type="button"
          className={mergeClasses(
            styles.searchCompactBtn,
            isDarkMode ? styles.searchCompactDark : styles.searchCompactLight
          )}
          onClick={onOpenCommandPalette}
          aria-label="Search or open command palette"
          title={
            isMac
              ? "Search or jump to... (⌘K)"
              : "Search or jump to... (Ctrl+K)"
          }
        >
          <div className={styles.searchLeft}>
            <span className={styles.searchIconMobile} aria-hidden="true">
              <Search20Regular />
            </span>
            <span className={styles.searchIconDesktop} aria-hidden="true">
              <Search16Regular />
            </span>
            <span className={styles.searchCompactLabel}>Search</span>
          </div>
          <kbd
            className={mergeClasses(
              styles.searchKbdBadge,
              isDarkMode ? styles.searchKbdDark : styles.searchKbdLight
            )}
          >
            {isMac ? "⌘K" : "Ctrl K"}
          </kbd>
        </button>

        {/* Visible at all viewport widths (no mobile nav drawer) */}
        <ThemeToggle />
      </div>
    </header>
  );
}
```

---

## 7. Verification Checklist

- [ ] **Light mode**: Header background is `tokens.colorBrandBackground` (`#0078d4`), text/icon are crisp white (`brightness(0) invert(1)`), search button and theme track use translucent `color-mix` overlays.
- [ ] **Dark mode**: Header background is `tokens.colorNeutralBackground1`, subtle `colorNeutralStroke2` bottom border, icon uses `filter: "none"`, search button uses `colorNeutralBackground2` with `colorBrandStroke1` hover border.
- [ ] **System mode & persistence**: Switching to `System` tracks `prefers-color-scheme: dark`, persists selection in `localStorage`, updates `document.documentElement.style.colorScheme`, and syncs `meta[name="theme-color"]`.
- [ ] **View Transition reveal**: Toggling between light and dark expands a smooth circular reveal from the clicked button centre (`400ms`, `cubic-bezier(0.1, 0.9, 0.2, 1)`). With `prefers-reduced-motion: reduce`, switches instantaneously.
- [ ] **Responsive widths**:
  - `375px`: Header height `3.5rem`, search button is `2.75rem × 2.75rem` icon-only, **`ThemeToggle` remains visible**, zero horizontal overflow.
  - `640px`: Search button expands to `12rem` showing `"Search"` label and `<kbd>` badge.
  - `900px`: Header height compacts to `3rem`; search button height compacts to `2rem`.
  - `1024px+`: Search button expands to `14rem`.
- [ ] **Keyboard accessibility**: Visible Fluent focus rings on brand link, search trigger, and theme toggle segments. `Ctrl+K` / `Cmd+K` toggles the Command Palette; `/` opens it when not typing in an input. Arrow/`Home`/`End` keys cycle the `ThemeToggle` radiogroup.
- [ ] **Token hygiene**: Zero hardcoded colours or arbitrary pixel values in component styles; zero `transition: all`; Framer Motion receives numeric values from `motionTokens.js` only.
