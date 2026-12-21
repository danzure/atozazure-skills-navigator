import {
  makeStyles,
  shorthands,
  tokens,
} from '@fluentui/react-components';
import { version as appVersion } from '../../../package.json';

const useStyles = makeStyles({
  footer: {
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.borderTop(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke2),
    width: '100%',
    boxSizing: 'border-box',
    marginTop: 'auto',
    fontFamily:
      "'Segoe UI Variable Text', 'Segoe UI Variable Display', 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
  },
  container: {
    maxWidth: '1440px',
    width: '100%',
    marginLeft: 'auto',
    marginRight: 'auto',
    ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL),
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    boxSizing: 'border-box',
    '@media (max-width: 640px)': {
      ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    },
  },
  disclaimer: {
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    color: tokens.colorNeutralForeground3,
    margin: 0,
  },
  bottomBar: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalS,
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
  bottomLink: {
    color: tokens.colorNeutralForeground2,
    textDecorationLine: 'none',
    fontWeight: tokens.fontWeightMedium,
    transitionProperty: 'color',
    transitionDuration: tokens.durationFast,
    ':hover': {
      color: tokens.colorBrandForeground1,
    },
  },
  versionTag: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
    backgroundColor: tokens.colorNeutralBackground3,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke3),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    ...shorthands.padding('2px', '6px'),
  },
});

/**
 * Compact Fluent 2 footer for the Site Closed notice.
 */
export default function Footer() {
  const styles = useStyles();

  return (
    <footer className={styles.footer} role="contentinfo" aria-label="Site footer">
      <div className={styles.container}>
        <p className={styles.disclaimer}>
          Disclaimer: Microsoft Skills Navigator was an independent, community-driven
          project published by atozazure and is not affiliated with, sponsored by,
          or endorsed by Microsoft Corporation. Microsoft, Azure, Entra, Microsoft 365,
          Copilot, Power Platform, Dynamics 365, GitHub, and their respective logos
          and marks are trademarks of Microsoft Corporation.
        </p>

        <div className={styles.bottomBar}>
          <span>
            &copy; {new Date().getFullYear()} atozazure &bull; Created by{' '}
            <a
              href="https://atozazure.com"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.bottomLink}
            >
              Daniel Powley
            </a>
          </span>

          <span className={styles.versionTag}>v{appVersion}</span>
        </div>
      </div>
    </footer>
  );
}
