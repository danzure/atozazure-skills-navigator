import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { flushSync } from 'react-dom';
import { motionDurations, motionCurves } from '../theme/motion';

const STORAGE_KEY = 'ms-cert-tracker-theme';

const ThemeContext = createContext(null);

/**
 * Provider component that manages the application's dark/light theme state.
 * Automatically synchronizes the theme with localStorage, DOM attributes,
 * meta theme-color, and animates theme switches via the View Transitions API.
 */
export const ThemeProvider = ({ children }) => {
  const [themePref, setThemePref] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'system' || stored === 'light' || stored === 'dark') {
        return stored;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'system';
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mediaQuery) return;

    const handleSystemThemeChange = (e) => {
      setSystemPrefersDark(e.matches);
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () =>
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, []);

  const isDark =
    themePref === 'system' ? systemPrefersDark : themePref === 'dark';

  const isDarkRef = useRef(isDark);
  const systemPrefersDarkRef = useRef(systemPrefersDark);
  const transitionIdRef = useRef(0);

  useEffect(() => {
    isDarkRef.current = isDark;
    systemPrefersDarkRef.current = systemPrefersDark;
  }, [isDark, systemPrefersDark]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    try {
      localStorage.setItem(STORAGE_KEY, themePref);
    } catch {
      // Ignore quota or privacy sandbox exceptions
    }
  }, [isDark, themePref]);

  useEffect(() => {
    const activeColor = isDark ? '#0f0f0f' : '#f5f5f5';
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

    const lightMeta = document.querySelector(
      'meta[name="theme-color"][media*="light"]'
    );
    const darkMeta = document.querySelector(
      'meta[name="theme-color"][media*="dark"]'
    );

    if (lightMeta && darkMeta) {
      if (themePref === 'system') {
        lightMeta.setAttribute('content', '#f5f5f5');
        darkMeta.setAttribute('content', '#0f0f0f');
      } else {
        lightMeta.setAttribute('content', activeColor);
        darkMeta.setAttribute('content', activeColor);
      }
    }
  }, [isDark, themePref]);

  const setTheme = useCallback((newTheme, origin) => {
    const nextIsDark =
      newTheme === 'system' ? systemPrefersDarkRef.current : newTheme === 'dark';

    const canAnimateViewTransition =
      nextIsDark !== isDarkRef.current &&
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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
    document.documentElement.classList.add('theme-transitioning');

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
            easing: `cubic-bezier(${motionCurves.decelerateMax.join(', ')})`,
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {
        // Ignore aborted transitions when toggling rapidly
      });

    transition.finished.finally(() => {
      if (transitionIdRef.current === currentId) {
        document.documentElement.classList.remove('theme-transitioning');
      }
    });
  }, []);

  const contextValue = useMemo(
    () => ({
      themePref,
      setTheme,
      isDark,
      isDarkMode: isDark,
      systemPrefersDark,
    }),
    [themePref, setTheme, isDark, systemPrefersDark]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

/**
 * Custom hook to consume the ThemeContext.
 * @returns An object containing themePref, setTheme, isDark, isDarkMode, and systemPrefersDark.
 * @throws {Error} If called outside of a ThemeProvider.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
