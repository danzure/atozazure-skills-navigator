import {
  makeStyles,
  shorthands,
  tokens,
} from '@fluentui/react-components';
import {
  Archive24Regular,
  Open16Regular,
} from '@fluentui/react-icons';

const RESOURCES = [
  {
    title: 'Microsoft Learn Credentials',
    description:
      'Browse official Microsoft certifications, exam paths, and study guides.',
    href: 'https://learn.microsoft.com/credentials/',
  },
  {
    title: 'Microsoft Applied Skills',
    description:
      'Explore hands-on, scenario-based Microsoft credentials.',
    href: 'https://learn.microsoft.com/credentials/browse/?credential_types=applied%20skills',
  },
  {
    title: 'Certification Renewal',
    description:
      'Renew active Microsoft certifications on Microsoft Learn.',
    href: 'https://learn.microsoft.com/credentials/certifications/renew-your-microsoft-certification',
  },
  {
    title: 'atozazure.com',
    description:
      'Visit the main atozazure website for articles and updates.',
    href: 'https://atozazure.com',
  },
];

const useStyles = makeStyles({
  wrapper: {
    width: '100%',
    maxWidth: '680px',
    marginLeft: 'auto',
    marginRight: 'auto',
    ...shorthands.padding(tokens.spacingVerticalXXXL, tokens.spacingHorizontalL),
    boxSizing: 'border-box',
    '@media (max-width: 640px)': {
      ...shorthands.padding(tokens.spacingVerticalXXL, tokens.spacingHorizontalM),
    },
  },
  card: {
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusXLarge),
    ...shorthands.padding(tokens.spacingVerticalXXL, tokens.spacingHorizontalXXL),
    boxShadow: tokens.shadow4,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
    '@media (max-width: 640px)': {
      ...shorthands.padding(tokens.spacingVerticalXL, tokens.spacingHorizontalL),
    },
  },
  topRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalM,
  },
  iconBox: {
    width: '48px',
    height: '48px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorBrandStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusLarge),
    flexShrink: 0,
  },
  statusTag: {
    display: 'inline-flex',
    alignItems: 'center',
    ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalS),
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground2,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    letterSpacing: '0.02em',
  },
  headerText: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  title: {
    margin: 0,
    fontSize: tokens.fontSizeHero700,
    lineHeight: tokens.lineHeightHero700,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    letterSpacing: '-0.01em',
    '@media (max-width: 640px)': {
      fontSize: tokens.fontSizeBase600,
      lineHeight: tokens.lineHeightBase600,
    },
  },
  description: {
    margin: 0,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase400,
    color: tokens.colorNeutralForeground2,
  },
  divider: {
    height: '1px',
    width: '100%',
    backgroundColor: tokens.colorNeutralStroke3,
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  sectionHeading: {
    margin: 0,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground3,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: tokens.spacingHorizontalM,
    '@media (max-width: 560px)': {
      gridTemplateColumns: '1fr',
    },
  },
  resourceCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusLarge),
    textDecorationLine: 'none',
    transitionProperty: 'background-color, border-color, box-shadow, transform',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground2Hover,
      ...shorthands.borderColor(tokens.colorBrandStroke1),
      boxShadow: tokens.shadow4,
      transform: 'translateY(-1px)',
    },
    ':active': {
      transform: 'translateY(0)',
    },
    ':focus-visible': {
      outlineWidth: tokens.strokeWidthThick,
      outlineStyle: 'solid',
      outlineColor: tokens.colorStrokeFocus2,
      outlineOffset: '2px',
    },
  },
  resourceTitleRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
  },
  resourceTitle: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  resourceIcon: {
    color: tokens.colorNeutralForeground3,
    flexShrink: 0,
  },
  resourceDescription: {
    margin: 0,
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    color: tokens.colorNeutralForeground2,
  },
});

/**
 * Minimal Fluent 2 Site Closed dashboard notice with official replacement links.
 */
export default function SiteClosed() {
  const styles = useStyles();

  return (
    <div className={styles.wrapper}>
      <section className={styles.card} aria-labelledby="site-closed-heading">
        <div className={styles.topRow}>
          <span className={styles.iconBox} aria-hidden="true">
            <Archive24Regular />
          </span>
          <span className={styles.statusTag}>Site Closed</span>
        </div>

        <div className={styles.headerText}>
          <h1 id="site-closed-heading" className={styles.title}>
            Microsoft Skills Navigator has closed
          </h1>
          <p className={styles.description}>
            The atozazure Microsoft Skills Navigator has been decommissioned and
            is no longer maintained or available. Thank you to everyone who used
            it to plan their Microsoft certification journey.
          </p>
        </div>

        <div className={styles.divider} role="separator" />

        <div className={styles.section}>
          <h2 className={styles.sectionHeading}>Where to go next</h2>
          <div className={styles.grid}>
            {RESOURCES.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.resourceCard}
              >
                <div className={styles.resourceTitleRow}>
                  <span className={styles.resourceTitle}>{item.title}</span>
                  <Open16Regular
                    className={styles.resourceIcon}
                    aria-hidden="true"
                  />
                </div>
                <p className={styles.resourceDescription}>{item.description}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
