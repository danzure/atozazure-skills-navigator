import { useMemo } from 'react';
import {
  makeStyles,
  shorthands,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import {
  LineHorizontal320Regular,
  Search16Regular,
  Search20Regular,
  Database16Regular,
} from '@fluentui/react-icons';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import ThemeToggle from './ThemeToggle';

const useStyles = makeStyles({
  headerBase: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 300,
    width: '100%',
    flexShrink: 0,
    height: '3.5rem',
    minHeight: '3.5rem',
    maxHeight: '3.5rem',
    boxSizing: 'border-box',
    ...shorthands.padding('0', tokens.spacingHorizontalM),
    transitionProperty: 'background-color, border-bottom-color',
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
    ...shorthands.borderBottom(tokens.strokeWidthThin, 'solid', 'transparent'),
    '@media (min-width: 768px)': {
      ...shorthands.padding('0', tokens.spacingHorizontalXL),
    },
    '@media (min-width: 900px)': {
      height: '3rem',
      minHeight: '3rem',
      maxHeight: '3rem',
    },
  },
  headerLight: {
    backgroundColor: tokens.colorBrandBackground,
    ...shorthands.borderBottom(tokens.strokeWidthThin, 'solid', 'transparent'),
    color: tokens.colorNeutralForegroundOnBrand,
    boxShadow: tokens.shadow2,
  },
  headerDark: {
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.borderBottom(
      tokens.strokeWidthThin,
      'solid',
      tokens.colorNeutralStroke2
    ),
    color: tokens.colorNeutralForeground1,
    boxShadow: tokens.shadow2,
  },

  // Left Section: Mobile Sidebar Toggle + Brand Icon & Title
  headerLeftGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    minWidth: 0,
    zIndex: 10,
    flexShrink: 0,
  },
  menuBtn: {
    display: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    width: '2.25rem',
    height: '2.25rem',
    ...shorthands.padding('0'),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border('none'),
    backgroundColor: 'transparent',
    cursor: 'pointer',
    flexShrink: 0,
    boxSizing: 'border-box',
    transitionProperty: 'background-color, color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    '@media (max-width: 1024px)': {
      display: 'inline-flex',
    },
    '@media (min-width: 900px)': {
      width: '2rem',
      height: '2rem',
    },
    ':focus-visible': {
      outlineWidth: tokens.strokeWidthThin,
      outlineStyle: 'solid',
      outlineColor: tokens.colorStrokeFocus2,
      outlineOffset: tokens.strokeWidthThick,
    },
  },
  menuBtnLight: {
    color: tokens.colorNeutralForegroundOnBrand,
    ':hover': {
      backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 15%, transparent)`,
    },
  },
  menuBtnDark: {
    color: tokens.colorNeutralForeground1,
    ':hover': {
      backgroundColor: tokens.colorSubtleBackgroundHover,
    },
  },
  brandContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    minWidth: 0,
  },
  brandLink: {
    fontFamily:
      '"Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif',
    fontWeight: tokens.fontWeightBold,
    fontSize: '1.125rem',
    lineHeight: '1.6875rem',
    letterSpacing: '-0.025em',
    textDecorationLine: 'none',
    cursor: 'pointer',
    flexShrink: 0,
    display: 'inline-flex',
    alignItems: 'center',
    minHeight: '2.75rem',
    gap: tokens.spacingHorizontalXS,
    transitionProperty: 'opacity',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    '@media (min-width: 900px)': {
      minHeight: 'auto',
    },
    ':hover': {
      opacity: 0.8,
    },
    ':focus-visible': {
      outlineWidth: tokens.strokeWidthThin,
      outlineStyle: 'solid',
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
    width: '2rem',
    height: '2rem',
    objectFit: 'contain',
    display: 'block',
    flexShrink: 0,
    userSelect: 'none',
    transitionProperty: 'filter',
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
  },
  brandIconLight: {
    filter: 'brightness(0) invert(1)',
  },
  brandIconDark: {
    filter: 'none',
  },

  // Right Actions Group: Command Palette Trigger + Data Button + ThemeToggle
  headerRightGroup: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: tokens.spacingHorizontalS,
    flexShrink: 0,
    zIndex: 10,
  },
  searchCompactBtn: {
    width: '2.75rem',
    height: '2.75rem',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingHorizontalS,
    ...shorthands.padding('0'),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    cursor: 'pointer',
    userSelect: 'none',
    touchAction: 'manipulation',
    boxSizing: 'border-box',
    transitionProperty: 'background-color, border-color, color, box-shadow',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    '@media (min-width: 640px)': {
      width: '12rem',
      justifyContent: 'space-between',
      ...shorthands.padding('0', tokens.spacingHorizontalM),
    },
    '@media (min-width: 900px)': {
      height: '2rem',
    },
    '@media (min-width: 1024px)': {
      width: '14rem',
    },
    ':focus-visible': {
      outlineWidth: tokens.strokeWidthThin,
      outlineStyle: 'solid',
      outlineColor: tokens.colorStrokeFocus2,
      outlineOffset: tokens.strokeWidthThick,
    },
  },
  searchLeft: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    minWidth: 0,
  },
  searchIconMobile: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    '@media (min-width: 640px)': {
      display: 'none',
    },
  },
  searchIconDesktop: {
    display: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    '@media (min-width: 640px)': {
      display: 'inline-flex',
    },
  },
  searchCompactLight: {
    backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 15%, transparent)`,
    ...shorthands.border(
      tokens.strokeWidthThin,
      'solid',
      `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 30%, transparent)`
    ),
    color: tokens.colorNeutralForegroundOnBrand,
    ':hover': {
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
      'solid',
      tokens.colorNeutralStroke2
    ),
    color: tokens.colorNeutralForeground2,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      ...shorthands.borderColor(tokens.colorBrandStroke1),
      color: tokens.colorNeutralForeground1,
      boxShadow: tokens.shadow2,
    },
  },
  searchCompactLabel: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightRegular,
    display: 'none',
    '@media (min-width: 640px)': {
      display: 'inline',
    },
  },
  searchKbdBadge: {
    display: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: tokens.fontFamilyMonospace,
    ...shorthands.padding(tokens.spacingVerticalXXS, tokens.spacingHorizontalXS),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightSemibold,
    flexShrink: 0,
    '@media (min-width: 640px)': {
      display: 'inline-flex',
    },
  },
  searchKbdDark: {
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground3,
    ...shorthands.border(
      tokens.strokeWidthThin,
      'solid',
      tokens.colorNeutralStroke2
    ),
  },
  searchKbdLight: {
    backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 20%, transparent)`,
    color: tokens.colorNeutralForegroundOnBrand,
    ...shorthands.border(
      tokens.strokeWidthThin,
      'solid',
      `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 35%, transparent)`
    ),
  },
  dataBtn: {
    width: '2.75rem',
    height: '2.75rem',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingHorizontalXS,
    ...shorthands.padding('0'),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    cursor: 'pointer',
    userSelect: 'none',
    touchAction: 'manipulation',
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightMedium,
    boxSizing: 'border-box',
    flexShrink: 0,
    transitionProperty: 'background-color, border-color, color, box-shadow',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    '@media (min-width: 640px)': {
      width: 'auto',
      ...shorthands.padding('0', tokens.spacingHorizontalS),
    },
    '@media (min-width: 900px)': {
      height: '2rem',
    },
    ':focus-visible': {
      outlineWidth: tokens.strokeWidthThin,
      outlineStyle: 'solid',
      outlineColor: tokens.colorStrokeFocus2,
      outlineOffset: tokens.strokeWidthThick,
    },
  },
  dataBtnLight: {
    backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 15%, transparent)`,
    ...shorthands.border(
      tokens.strokeWidthThin,
      'solid',
      `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 30%, transparent)`
    ),
    color: tokens.colorNeutralForegroundOnBrand,
    ':hover': {
      backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 25%, transparent)`,
      ...shorthands.borderColor(
        `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 50%, transparent)`
      ),
      boxShadow: tokens.shadow2,
    },
  },
  dataBtnDark: {
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.border(
      tokens.strokeWidthThin,
      'solid',
      tokens.colorNeutralStroke2
    ),
    color: tokens.colorNeutralForeground2,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      ...shorthands.borderColor(tokens.colorBrandStroke1),
      color: tokens.colorNeutralForeground1,
      boxShadow: tokens.shadow2,
    },
  },
  dataBtnLabel: {
    display: 'none',
    '@media (min-width: 640px)': {
      display: 'inline',
    },
  },
});

/**
 * Header Component
 *
 * Unified Fluent 2 sticky top header bar matching atozazure-web chrome,
 * while preserving the mobile sidebar toggle and Data & Preferences action.
 *
 * @param {Object} props
 * @param {Function} props.onToggleSidebar - Callback to toggle sidebar state
 * @param {Function} props.onOpenCommandPalette - Callback to open the Command Palette
 * @param {Function} props.onOpenDataModal - Callback to open the Data & Preferences Modal
 */
export default function Header({
  onToggleSidebar,
  onOpenCommandPalette,
  onOpenDataModal,
}) {
  const { isDarkMode } = useTheme();
  const styles = useStyles();

  const isMac = useMemo(() => {
    return (
      typeof navigator !== 'undefined' &&
      navigator.platform?.toUpperCase().includes('MAC')
    );
  }, []);

  return (
    <header
      id="app-header"
      className={mergeClasses(
        styles.headerBase,
        isDarkMode ? styles.headerDark : styles.headerLight
      )}
    >
      {/* Left Section: Sidebar toggle (mobile/tablet) + Brand Icon & Title */}
      <div className={styles.headerLeftGroup}>
        <button
          type="button"
          className={mergeClasses(
            styles.menuBtn,
            isDarkMode ? styles.menuBtnDark : styles.menuBtnLight
          )}
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          id="toggle-sidebar"
        >
          <LineHorizontal320Regular />
        </button>

        <div className={styles.brandContainer}>
          <Link
            to="/"
            id="brand-link"
            className={mergeClasses(
              styles.brandLink,
              isDarkMode ? styles.brandLinkDark : styles.brandLinkLight
            )}
            aria-label="Go to homepage"
          >
            <img
              src="/atozazure-favicon-192x192.png"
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
            <span>atozazure</span>
          </Link>
        </div>
      </div>

      {/* Right Section: Command Palette Trigger + Data Button + ThemeToggle */}
      <div className={styles.headerRightGroup}>
        <button
          type="button"
          id="header-search-trigger"
          className={mergeClasses(
            styles.searchCompactBtn,
            isDarkMode ? styles.searchCompactDark : styles.searchCompactLight
          )}
          onClick={onOpenCommandPalette}
          aria-label="Search or open command palette"
          title={
            isMac
              ? 'Search or jump to... (⌘K)'
              : 'Search or jump to... (Ctrl+K)'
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
            {isMac ? '⌘K' : 'Ctrl K'}
          </kbd>
        </button>

        <button
          type="button"
          className={mergeClasses(
            styles.dataBtn,
            isDarkMode ? styles.dataBtnDark : styles.dataBtnLight
          )}
          onClick={onOpenDataModal}
          aria-label="Data & preferences"
          title="Data backup, restore & settings"
        >
          <Database16Regular />
          <span className={styles.dataBtnLabel}>Data</span>
        </button>

        {/* Visible at all viewport widths (no mobile nav drawer) */}
        <ThemeToggle />
      </div>
    </header>
  );
}
