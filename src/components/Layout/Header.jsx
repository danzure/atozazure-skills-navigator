import {
  makeStyles,
  shorthands,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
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
  brandLink: {
    fontFamily:
      "'Segoe UI Variable Text', 'Segoe UI Variable Display', 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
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
});

/**
 * Minimal Fluent 2 sticky top header bar for the Site Closed notice.
 */
export default function Header() {
  const { isDarkMode } = useTheme();
  const styles = useStyles();

  return (
    <header
      id="app-header"
      className={mergeClasses(
        styles.headerBase,
        isDarkMode ? styles.headerDark : styles.headerLight
      )}
    >
      <a
        href="https://atozazure.com"
        target="_blank"
        rel="noopener noreferrer"
        id="brand-link"
        className={mergeClasses(
          styles.brandLink,
          isDarkMode ? styles.brandLinkDark : styles.brandLinkLight
        )}
        aria-label="Visit atozazure.com"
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
      </a>

      <ThemeToggle />
    </header>
  );
}
