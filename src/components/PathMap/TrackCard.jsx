import { memo } from 'react';
import { makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import {
  CERT_STATUS,
  getCertificationsRequiring,
} from '../../data/certificationPaths';
import { useProgressContext } from '../../context/ProgressContext';
import { useToast } from '../../context/ToastContext';
import { isRetiring, isRetired, getBadgeUrl } from '../../utils/helpers';
import { MOTION_DURATION, MOTION_CURVE } from '../../theme/motion';
import Badge from '../common/Badge';
import { IconMap as Icons } from '../common/IconMap';

const useStyles = makeStyles({
  card: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusLarge,
    boxShadow: tokens.shadow2,
    cursor: 'pointer',
    boxSizing: 'border-box',
    overflow: 'hidden',
    textAlign: 'left',
    touchAction: 'manipulation',
    transitionProperty: 'transform, box-shadow, border-color, background-color, opacity, filter',
    transitionDuration: MOTION_DURATION.normal,
    transitionTimingFunction: MOTION_CURVE.standard,
    '::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      bottom: 0,
      width: '3px',
      backgroundColor: 'var(--card-rail-color, transparent)',
      transitionProperty: 'background-color',
      transitionDuration: MOTION_DURATION.fast,
      transitionTimingFunction: MOTION_CURVE.easyEase,
    },
    ':hover': {
      transform: 'translateY(-2px)',
      boxShadow: `${tokens.shadow8}, 0 4px 16px color-mix(in srgb, var(--track-color, var(--colorBrandStroke1)) 14%, transparent)`,
      borderColor: 'color-mix(in srgb, var(--track-color, var(--colorBrandStroke1)) 55%, var(--colorNeutralStroke1))',
    },
    ':active': {
      transform: 'scale(0.99)',
    },
    ':focus-visible': {
      outline: '2px solid var(--border-focus)',
      outlineOffset: '2px',
    },
  },
  cardCapstone: {
    padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalXL}`,
    backgroundImage:
      'linear-gradient(135deg, color-mix(in srgb, var(--track-color, var(--colorBrandBackground)) 7%, transparent) 0%, transparent 65%)',
  },
  cardCompleted: {
    '--card-rail-color': 'var(--status-completed)',
    borderColor: 'color-mix(in srgb, var(--status-completed) 42%, var(--colorNeutralStroke1))',
    backgroundColor:
      'color-mix(in srgb, var(--status-completed) 4%, var(--colorNeutralBackground1))',
  },
  cardInProgress: {
    '--card-rail-color': 'var(--status-in-progress)',
    borderColor: 'color-mix(in srgb, var(--status-in-progress) 45%, var(--colorNeutralStroke1))',
  },
  cardNeedsRenewal: {
    '--card-rail-color': 'var(--status-retiring)',
    borderColor: 'color-mix(in srgb, var(--status-retiring) 50%, var(--colorNeutralStroke1))',
  },
  cardUnlocked: {
    '--card-rail-color': 'var(--track-color, var(--colorBrandBackground))',
    borderColor: 'color-mix(in srgb, var(--track-color, var(--colorBrandStroke1)) 50%, var(--colorNeutralStroke1))',
  },
  cardLocked: {
    opacity: 0.78,
  },
  cardHighlighted: {
    opacity: 1,
    borderColor: 'var(--track-color, var(--colorBrandStroke1))',
    boxShadow: `${tokens.shadow8}, 0 0 0 1px color-mix(in srgb, var(--track-color, var(--colorBrandStroke1)) 45%, transparent), 0 6px 20px color-mix(in srgb, var(--track-color, var(--colorBrandStroke1)) 20%, transparent)`,
  },
  cardDimmed: {
    opacity: 0.34,
    filter: 'saturate(0.6)',
  },
  cardFilteredOut: {
    opacity: 0.25,
    filter: 'grayscale(0.6)',
  },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
  },
  identity: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    minWidth: 0,
    flex: 1,
  },
  badgeBox: {
    width: '38px',
    height: '38px',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--track-color, var(--colorBrandForeground1))',
  },
  badgeBoxCapstone: {
    width: '44px',
    height: '44px',
  },
  badgeImg: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.18))',
  },
  codeMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
    minWidth: 0,
    flex: 1,
  },
  codeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
  },
  examCode: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    fontWeight: tokens.fontWeightBold,
    color: 'var(--track-color, var(--colorBrandForeground1))',
  },
  examCodeMuted: {
    color: tokens.colorNeutralForeground3,
  },
  trackBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground2,
    color: tokens.colorNeutralForeground3,
    cursor: 'pointer',
    flexShrink: 0,
    padding: 0,
    transitionProperty: 'background-color, border-color, color, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      borderColor: tokens.colorNeutralStroke1,
      color: tokens.colorNeutralForeground1,
    },
    ':active': {
      transform: 'scale(0.92)',
    },
  },
  trackBtnActive: {
    backgroundColor: 'color-mix(in srgb, var(--track-color, var(--colorBrandBackground)) 12%, transparent)',
    borderColor: 'color-mix(in srgb, var(--track-color, var(--colorBrandStroke1)) 32%, transparent)',
    color: 'var(--track-color, var(--colorBrandForeground1))',
    ':hover': {
      backgroundColor: 'color-mix(in srgb, var(--track-color, var(--colorBrandBackground)) 20%, transparent)',
      borderColor: 'var(--track-color, var(--colorBrandStroke1))',
    },
  },
  title: {
    margin: 0,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  titleCapstone: {
    fontSize: tokens.fontSizeBase400,
    lineHeight: tokens.lineHeightBase400,
    fontWeight: tokens.fontWeightBold,
  },
  prereqStrip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightSemibold,
    padding: '3px 8px',
    borderRadius: tokens.borderRadiusSmall,
    width: 'fit-content',
    maxWidth: '100%',
  },
  prereqStripUnlocked: {
    backgroundColor: 'var(--badge-completed-bg)',
    color: 'var(--badge-completed-fg)',
    border: '1px solid var(--badge-completed-border)',
  },
  prereqStripLocked: {
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground2,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: tokens.spacingVerticalS,
    borderTop: `1px solid ${tokens.colorNeutralStroke3}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
  },
  footerBadges: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
    minWidth: 0,
  },
  statusToggle: {
    display: 'inline-flex',
    alignItems: 'center',
    backgroundColor: tokens.colorNeutralBackground2,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: '2px',
    gap: '2px',
    flexShrink: 0,
  },
  statusBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '26px',
    height: '24px',
    borderRadius: tokens.borderRadiusSmall,
    border: '1px solid transparent',
    backgroundColor: 'transparent',
    color: tokens.colorNeutralForeground3,
    cursor: 'pointer',
    padding: 0,
    touchAction: 'manipulation',
    transitionProperty: 'background-color, border-color, color, box-shadow, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorSubtleBackgroundHover,
      color: tokens.colorNeutralForeground1,
    },
    ':active': {
      transform: 'scale(0.92)',
    },
  },
  statusBtnNotStarted: {
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    borderColor: tokens.colorNeutralStroke2,
    boxShadow: tokens.shadow2,
  },
  statusBtnInProgress: {
    backgroundColor: 'var(--badge-inprogress-bg)',
    color: 'var(--badge-inprogress-fg)',
    borderColor: 'var(--badge-inprogress-border)',
    boxShadow: tokens.shadow2,
  },
  statusBtnCompleted: {
    backgroundColor: 'var(--badge-completed-bg)',
    color: 'var(--badge-completed-fg)',
    borderColor: 'var(--badge-completed-border)',
    boxShadow: tokens.shadow2,
  },
  statusBtnRenewal: {
    backgroundColor: 'var(--badge-retiring-bg)',
    color: 'var(--badge-retiring-fg)',
    borderColor: 'var(--badge-retiring-border)',
    boxShadow: tokens.shadow2,
  },
});

const LEVEL_VARIANT = {
  Fundamentals: 'fundamentals',
  Associate: 'associate',
  Expert: 'expert',
  Specialty: 'default',
};

/**
 * TrackCard Component
 *
 * Crisp, scannable Fluent 2 certification card for the Tiered Progression Board.
 * Follows card badge hierarchy (state badges in header, structural badges in footer)
 * and provides inline tracking, status cycling, and hover lineage participation.
 */
function TrackCard({
  cert,
  path,
  status,
  prereqState,
  recommendedCodes = [],
  appliedSkillsCount = 0,
  isTracked = true,
  isPathIgnored = false,
  isHighlighted = false,
  isDimmed = false,
  isFilteredOut = false,
  isCapstone = false,
  onSelect,
  onHoverStart,
  onHoverEnd,
  cardRef,
}) {
  const styles = useStyles();
  const { getStatus, setStatus, toggleCertIgnored } = useProgressContext();
  const { addToast } = useToast();

  const retiring = isRetiring(cert);
  const retired = isRetired(cert);
  const isRetiredExam = retiring || retired;
  const isExplicitlyExcluded =
    !isRetiredExam &&
    !isPathIgnored &&
    status === CERT_STATUS.NOT_STARTED &&
    !isTracked;
  const badgeUrl = getBadgeUrl(cert.level, cert.id);
  const isUnlocked =
    status === CERT_STATUS.NOT_STARTED && (prereqState?.isSatisfied ?? true);
  const isLocked =
    status === CERT_STATUS.NOT_STARTED && prereqState?.hasPrereqs && !prereqState?.isSatisfied;

  const handleSetStatus = (newStatus, e) => {
    e.preventDefault();
    e.stopPropagation();
    setStatus(cert.id, newStatus);

    if (newStatus === CERT_STATUS.COMPLETED) {
      const requiring = getCertificationsRequiring(cert.id);
      if (requiring?.length > 0) {
        const nextCert = requiring.find(
          (item) => getStatus(item.id) === CERT_STATUS.NOT_STARTED
        );
        if (nextCert) {
          addToast(`🎉 You've unlocked ${nextCert.examCode}!`, 'success', {
            action: {
              label: 'Start it',
              onClick: () => {
                setStatus(nextCert.id, CERT_STATUS.IN_PROGRESS);
                addToast(`${nextCert.examCode} marked as In Progress`, 'info');
              },
            },
          });
          return;
        }
      }
      addToast(`${cert.examCode} marked as Passed`, 'success');
    } else if (newStatus === CERT_STATUS.IN_PROGRESS) {
      addToast(`${cert.examCode} marked as In Progress`, 'info');
    } else if (newStatus === CERT_STATUS.NOT_STARTED) {
      addToast(`${cert.examCode} marked as Not Started`, 'info');
    }
  };

  const handleToggleTrack = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCertIgnored(cert.id, path.id);
    if (!isPathIgnored) {
      addToast(
        !isTracked
          ? `${cert.examCode} included in tracked path`
          : `${cert.examCode} excluded from tracked path`,
        !isTracked ? 'success' : 'info'
      );
    } else {
      addToast(
        !isTracked
          ? `${cert.examCode} added to Planned Exams`
          : `${cert.examCode} removed from Planned Exams`,
        !isTracked ? 'success' : 'info'
      );
    }
  };

  const getTrackTooltip = () => {
    if (!isPathIgnored) {
      return isTracked
        ? 'Included in tracked path • Click to exclude'
        : 'Excluded from path • Click to include';
    }
    return isTracked
      ? 'Planned in Dashboard • Click to remove'
      : 'Plan individual exam in Dashboard';
  };

  return (
    <article
      ref={(el) => cardRef?.(cert.id, el)}
      id={`track-card-${cert.id}`}
      className={mergeClasses(
        styles.card,
        isCapstone && styles.cardCapstone,
        status === CERT_STATUS.COMPLETED && styles.cardCompleted,
        status === CERT_STATUS.IN_PROGRESS && styles.cardInProgress,
        status === CERT_STATUS.NEEDS_RENEWAL && styles.cardNeedsRenewal,
        isUnlocked && isCapstone && styles.cardUnlocked,
        isLocked && styles.cardLocked,
        isHighlighted && styles.cardHighlighted,
        isDimmed && styles.cardDimmed,
        isFilteredOut && styles.cardFilteredOut
      )}
      style={{ '--track-color': path.color }}
      onClick={() => onSelect?.(cert)}
      onMouseEnter={() => onHoverStart?.(cert.id)}
      onMouseLeave={() => onHoverEnd?.()}
      role="button"
      tabIndex={0}
      aria-label={`${cert.examCode}: ${cert.name}`}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect?.(cert);
        }
      }}
    >
      {/* Header: Badge + Exam Code + State Badges + Track Toggle */}
      <div className={styles.header}>
        <div className={styles.identity}>
          <div
            className={mergeClasses(
              styles.badgeBox,
              isCapstone && styles.badgeBoxCapstone
            )}
          >
            {badgeUrl ? (
              <img
                src={badgeUrl}
                alt={`${cert.examCode} badge`}
                className={styles.badgeImg}
                loading="lazy"
              />
            ) : (
              <Icons.Award size={isCapstone ? 26 : 22} />
            )}
          </div>

          <div className={styles.codeMeta}>
            <div className={styles.codeRow}>
              <span
                className={mergeClasses(
                  styles.examCode,
                  isExplicitlyExcluded && styles.examCodeMuted
                )}
              >
                {cert.examCode}
              </span>
              {retiring && (
                <Badge variant="retiring" small>
                  <Icons.AlertTriangle size={9} />
                  Retiring
                </Badge>
              )}
              {retired && (
                <Badge variant="retiring" small>
                  <Icons.ArchiveX size={9} />
                  Retired
                </Badge>
              )}
              {cert.isNew && (
                <Badge variant="new" small>
                  New
                </Badge>
              )}
              {cert.isUpdated && (
                <Badge variant="updated" small>
                  Updated
                </Badge>
              )}
              {cert.isBeta && (
                <Badge variant="beta" small>
                  Beta
                </Badge>
              )}
              {cert.isComingSoon && (
                <Badge variant="default" small>
                  Coming soon
                </Badge>
              )}
            </div>
          </div>
        </div>

        {!isRetiredExam && status === CERT_STATUS.NOT_STARTED && (
          <button
            type="button"
            className={mergeClasses(
              styles.trackBtn,
              isTracked && styles.trackBtnActive
            )}
            onClick={handleToggleTrack}
            title={getTrackTooltip()}
            aria-label={isTracked ? `Untrack ${cert.examCode}` : `Track ${cert.examCode}`}
          >
            {isTracked ? <Icons.Eye size={14} /> : <Icons.EyeOff size={14} />}
          </button>
        )}
      </div>

      {/* Title */}
      <h3
        className={mergeClasses(
          styles.title,
          isCapstone && styles.titleCapstone
        )}
      >
        {cert.name}
      </h3>

      {/* Compact Prerequisite Gate Indicator (for non-capstone cards with strict prereqs) */}
      {!isCapstone && prereqState?.hasPrereqs && (
        <div
          className={mergeClasses(
            styles.prereqStrip,
            prereqState.isSatisfied
              ? styles.prereqStripUnlocked
              : styles.prereqStripLocked
          )}
          title={prereqState.tooltipText}
        >
          {prereqState.isSatisfied ? (
            <Icons.CheckCircle2 size={11} />
          ) : (
            <Icons.Lock size={11} />
          )}
          <span>{prereqState.gateLabel}</span>
        </div>
      )}

      {/* Footer: Structural Badges (Level + Applied Skills Count + Cross-Lane Rec) & Status Toggle */}
      <div className={styles.footer}>
        <div className={styles.footerBadges}>
          <Badge variant={LEVEL_VARIANT[cert.level] || 'default'} small>
            {cert.level}
          </Badge>
          {appliedSkillsCount > 0 && (
            <Badge variant="technical" small>
              <Icons.Sparkle size={10} />
              {appliedSkillsCount} {appliedSkillsCount === 1 ? 'Lab' : 'Labs'}
            </Badge>
          )}
          {!isCapstone && !prereqState?.hasPrereqs && recommendedCodes.length > 0 && (
            <Badge
              variant="default"
              small
              title={`Optional recommended preparation (not required): ${recommendedCodes.join(', ')}`}
            >
              <Icons.Link size={9} />
              Suggested: {recommendedCodes.join(', ')}
            </Badge>
          )}
        </div>

        <div
          className={styles.statusToggle}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
        >
          <button
            type="button"
            className={mergeClasses(
              styles.statusBtn,
              status === CERT_STATUS.NOT_STARTED && styles.statusBtnNotStarted
            )}
            onClick={(e) => handleSetStatus(CERT_STATUS.NOT_STARTED, e)}
            title="Not Started"
            aria-label={`Mark ${cert.examCode} as Not Started`}
          >
            <Icons.Circle size={12} />
          </button>
          <button
            type="button"
            className={mergeClasses(
              styles.statusBtn,
              status === CERT_STATUS.IN_PROGRESS && styles.statusBtnInProgress
            )}
            onClick={(e) => handleSetStatus(CERT_STATUS.IN_PROGRESS, e)}
            title="In Progress"
            aria-label={`Mark ${cert.examCode} as In Progress`}
          >
            <Icons.Clock size={12} />
          </button>
          <button
            type="button"
            className={mergeClasses(
              styles.statusBtn,
              status === CERT_STATUS.COMPLETED && styles.statusBtnCompleted,
              status === CERT_STATUS.NEEDS_RENEWAL && styles.statusBtnRenewal
            )}
            onClick={(e) => handleSetStatus(CERT_STATUS.COMPLETED, e)}
            title={status === CERT_STATUS.NEEDS_RENEWAL ? 'Needs Renewal' : 'Passed'}
            aria-label={`Mark ${cert.examCode} as Passed`}
          >
            {status === CERT_STATUS.NEEDS_RENEWAL ? (
              <Icons.RefreshCw size={12} />
            ) : (
              <Icons.CheckCircle2 size={12} />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export default memo(TrackCard);
