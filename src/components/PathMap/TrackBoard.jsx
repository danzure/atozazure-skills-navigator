import { Fragment, useState, useMemo, useRef, useCallback } from 'react';
import { makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { CERT_STATUS } from '../../data/certificationPaths';
import { getAppliedSkillsForCert } from '../../data/appliedSkills';
import { useProgressContext } from '../../context/ProgressContext';
import { MOTION_DURATION, MOTION_CURVE } from '../../theme/motion';
import { IconMap as Icons } from '../common/IconMap';
import TrackCard from './TrackCard';
import TierBusConnector from './TierBusConnector';
import {
  buildTrackTiers,
  buildTrackEdges,
  buildTierConnections,
  getCertPrerequisiteState,
  getLineageSet,
} from './trackGraph';

const useStyles = makeStyles({
  board: {
    position: 'relative',
    maxWidth: '1400px',
    width: '100%',
    margin: '0 auto',
    padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalXL} ${tokens.spacingVerticalXXL}`,
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    boxSizing: 'border-box',
    '@media (max-width: 768px)': {
      padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalM} ${tokens.spacingVerticalXL}`,
    },
  },
  tierSection: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  tierSectionSpaced: {
    marginTop: tokens.spacingVerticalXXL,
    '@media (max-width: 768px)': {
      marginTop: tokens.spacingVerticalXL,
    },
  },
  tierHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
  },
  tierBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightBold,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: tokens.colorNeutralForeground2,
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusSmall,
    padding: '3px 8px',
    flexShrink: 0,
  },
  tierLine: {
    flexGrow: 1,
    minWidth: '24px',
    height: '1px',
    backgroundColor: tokens.colorNeutralStroke3,
  },
  legend: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
    flexShrink: 0,
    '@media (max-width: 639px)': {
      display: 'none',
    },
  },
  legendItem: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
  },
  legendLineSolid: {
    width: '16px',
    height: '2px',
    backgroundColor: 'var(--track-color, var(--colorBrandForeground1))',
    borderRadius: '1px',
  },
  legendLineDashed: {
    width: '16px',
    height: 0,
    borderTop: '2px dashed color-mix(in srgb, var(--track-color, var(--colorBrandForeground1)) 65%, var(--colorNeutralStroke1))',
  },
  tierCount: {
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
    fontFamily: tokens.fontFamilyMonospace,
    flexShrink: 0,
  },
  foundationsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'stretch',
    gap: tokens.spacingHorizontalL,
  },
  foundationSlot: {
    width: '100%',
    maxWidth: '340px',
    display: 'flex',
    flexDirection: 'column',
  },
  standaloneDivider: {
    width: '1px',
    alignSelf: 'stretch',
    backgroundColor: tokens.colorNeutralStroke3,
    margin: '4px 0',
    '@media (max-width: 768px)': {
      display: 'none',
    },
  },
  lanesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: tokens.spacingHorizontalL,
    alignItems: 'start',
  },
  lanesGridCompact: {
    gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))',
    gap: tokens.spacingHorizontalM,
  },
  lane: {
    backgroundColor:
      'color-mix(in srgb, var(--colorNeutralBackground1) 70%, var(--colorNeutralBackground2))',
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    padding: tokens.spacingVerticalM,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    transitionProperty: 'border-color, opacity',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
  },
  laneConnected: {
    borderTopWidth: '2px',
    borderTopColor: 'color-mix(in srgb, var(--track-color, var(--colorBrandStroke1)) 42%, var(--colorNeutralStroke2))',
  },
  laneHighlighted: {
    borderColor: 'color-mix(in srgb, var(--track-color, var(--colorBrandStroke1)) 55%, var(--colorNeutralStroke1))',
  },
  laneHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
    paddingBottom: tokens.spacingVerticalXS,
    borderBottom: `1px solid ${tokens.colorNeutralStroke3}`,
  },
  laneTitle: {
    margin: 0,
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground1,
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  laneDot: {
    width: '7px',
    height: '7px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: 'var(--track-color, var(--colorBrandBackground))',
    flexShrink: 0,
  },
  laneCount: {
    fontSize: tokens.fontSizeBase100,
    fontFamily: tokens.fontFamilyMonospace,
    color: tokens.colorNeutralForeground3,
  },
  laneCards: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
  },
  laneCardGap: {
    height: tokens.spacingVerticalM,
  },
  intraConnector: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2px 0',
    color: 'color-mix(in srgb, var(--track-color, var(--colorBrandForeground1)) 55%, var(--colorNeutralStroke1))',
  },
  intraConnectorPassed: {
    color: 'var(--status-completed)',
  },
  intraStem: {
    width: '2px',
    height: '12px',
    backgroundColor: 'currentColor',
    borderRadius: '1px',
  },
  flatGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
    gap: tokens.spacingHorizontalL,
  },
  capstonesRow: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: tokens.spacingHorizontalXL,
  },
  capstoneWrap: {
    width: '100%',
    maxWidth: '420px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: tokens.spacingVerticalS,
  },
  gatePill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 12px',
    borderRadius: tokens.borderRadiusMedium,
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightSemibold,
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    color: tokens.colorNeutralForeground2,
    boxShadow: tokens.shadow2,
  },
  gatePillMet: {
    backgroundColor: 'var(--badge-completed-bg)',
    borderColor: 'var(--badge-completed-border)',
    color: 'var(--badge-completed-fg)',
  },
  cardReveal: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    animationDuration: '220ms',
    animationTimingFunction: MOTION_CURVE.decelerate,
    animationFillMode: 'backwards',
    animationName: {
      from: {
        opacity: 0,
        transform: 'translateY(8px)',
      },
      to: {
        opacity: 1,
        transform: 'translateY(0)',
      },
    },
  },
  emptyFilterBanner: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalXXL,
    marginBottom: tokens.spacingVerticalXL,
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px dashed ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusLarge,
    textAlign: 'center',
    color: tokens.colorNeutralForeground2,
  },
  clearBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '32px',
    padding: `0 ${tokens.spacingHorizontalL}`,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
});

const isPassed = (status) =>
  status === CERT_STATUS.COMPLETED || status === CERT_STATUS.NEEDS_RENEWAL;

/**
 * TrackBoard Component
 *
 * Interactive Tiered Progression Board displaying Foundations -> Role Specializations ->
 * Expert Capstones connected by clean open-gutter orthogonal metro bus lines.
 */
export default function TrackBoard({
  path,
  onSelectCert,
  selectedBranch = 'all',
  statusFilter = 'all',
  onClearFilters,
}) {
  const styles = useStyles();
  const { getStatus, isCertIgnored, isPathIgnored } = useProgressContext();
  const [hoveredCertId, setHoveredCertId] = useState(null);
  const boardRef = useRef(null);
  const anchorMapRef = useRef(new Map());

  const setAnchorRef = useCallback((key, el) => {
    if (el) {
      anchorMapRef.current.set(key, el);
    } else {
      anchorMapRef.current.delete(key);
    }
  }, []);

  const setCardRef = useCallback(
    (certId, el) => setAnchorRef(`cert:${certId}`, el),
    [setAnchorRef]
  );

  const tiers = useMemo(() => buildTrackTiers(path), [path]);
  const edges = useMemo(() => buildTrackEdges(path), [path]);
  const tierConnections = useMemo(
    () => buildTierConnections(path, tiers, edges),
    [path, tiers, edges]
  );

  const appliedSkillsCountMap = useMemo(() => {
    const map = new Map();
    (path?.certifications || []).forEach((c) => {
      map.set(c.id, getAppliedSkillsForCert(c.id).length);
    });
    return map;
  }, [path]);

  const prereqStateMap = useMemo(() => {
    const map = new Map();
    (path?.certifications || []).forEach((c) => {
      map.set(c.id, getCertPrerequisiteState(c, getStatus));
    });
    return map;
  }, [path, getStatus]);

  const lineage = useMemo(
    () => getLineageSet(hoveredCertId, edges),
    [hoveredCertId, edges]
  );

  const isPathIgnoredVal = path ? isPathIgnored(path.id) : false;

  const matchesFilters = useCallback(
    (cert) => {
      if (selectedBranch !== 'all' && cert.branch !== selectedBranch) {
        return false;
      }
      if (statusFilter !== 'all') {
        const status = getStatus(cert.id);
        if (statusFilter === 'completed') {
          return isPassed(status);
        }
        if (statusFilter === 'in_progress') {
          return status === CERT_STATUS.IN_PROGRESS;
        }
        if (statusFilter === 'not_started') {
          return status === CERT_STATUS.NOT_STARTED;
        }
      }
      return true;
    },
    [selectedBranch, statusFilter, getStatus]
  );

  const matchingCount = useMemo(() => {
    return (path?.certifications || []).filter(matchesFilters).length;
  }, [path, matchesFilters]);

  const connectedTargetKeys = useMemo(() => {
    const keys = new Set();
    tierConnections.tier1ToTier2.forEach((c) => keys.add(c.targetAnchorKey));
    return keys;
  }, [tierConnections]);

  const renderCard = (cert, idx, { isCapstone = false } = {}) => {
    const status = getStatus(cert.id);
    const prereqState = prereqStateMap.get(cert.id);
    const crossLaneRecs = tierConnections.crossLaneRecsMap.get(cert.id) || [];
    const recommendedCodes = crossLaneRecs.map((item) => item.examCode);
    const isTracked = !isCertIgnored(cert.id, path.id);
    const isHighlighted = lineage ? lineage.nodeIds.has(cert.id) : false;
    const isDimmed = lineage ? !lineage.nodeIds.has(cert.id) : false;
    const isFilteredOut = !matchesFilters(cert);

    return (
      <div
        key={cert.id}
        className={styles.cardReveal}
        style={{ animationDelay: `${Math.min(idx, 8) * 28}ms` }}
      >
        <TrackCard
          cert={cert}
          path={path}
          status={status}
          prereqState={prereqState}
          recommendedCodes={recommendedCodes}
          appliedSkillsCount={appliedSkillsCountMap.get(cert.id) || 0}
          isTracked={isTracked}
          isPathIgnored={isPathIgnoredVal}
          isHighlighted={isHighlighted}
          isDimmed={isDimmed}
          isFilteredOut={isFilteredOut}
          isCapstone={isCapstone}
          onSelect={onSelectCert}
          onHoverStart={setHoveredCertId}
          onHoverEnd={() => setHoveredCertId(null)}
          cardRef={setCardRef}
        />
      </div>
    );
  };

  if (!path) return null;

  const hasFoundations =
    !tiers.isArchive &&
    (tiers.foundations.core.length > 0 || tiers.foundations.independent.length > 0);
  const hasSpecializations =
    !tiers.isArchive &&
    (tiers.specializations.lanes.length > 0 || tiers.specializations.ungrouped.length > 0);
  const hasCapstones = !tiers.isArchive && tiers.capstones.length > 0;

  const hasTier1To2Bus =
    hasFoundations && hasSpecializations && tierConnections.tier1ToTier2.length > 0;
  const hasTier2To3Bus =
    hasSpecializations && hasCapstones && tierConnections.tier2ToTier3.length > 0;
  const hasTier1To3Bus =
    hasFoundations &&
    !hasSpecializations &&
    hasCapstones &&
    tierConnections.tier1ToTier3.length > 0;
  const hasAnyBus = hasTier1To2Bus || hasTier2To3Bus || hasTier1To3Bus;

  return (
    <div
      ref={boardRef}
      className={styles.board}
      style={{ '--track-color': path.color }}
      id="track-progression-board"
    >
      {matchingCount === 0 && (
        <div className={styles.emptyFilterBanner}>
          <span>No certifications match the selected branch and status filters.</span>
          <button type="button" className={styles.clearBtn} onClick={onClearFilters}>
            Clear all filters
          </button>
        </div>
      )}

      {/* Archive Track Layout (retired-exams) */}
      {tiers.isArchive &&
        tiers.sections.map((section, idx) => (
          <section
            key={section.id}
            className={mergeClasses(
              styles.tierSection,
              idx > 0 && styles.tierSectionSpaced
            )}
          >
            <div className={styles.tierHeader}>
              <span className={styles.tierBadge}>
                <Icons.ArchiveX size={12} />
                {section.title}
              </span>
              <div className={styles.tierLine} />
              <span className={styles.tierCount}>{section.certs.length}</span>
            </div>
            <div className={styles.flatGrid}>
              {section.certs.map((cert, cIdx) => renderCard(cert, cIdx))}
            </div>
          </section>
        ))}

      {/* Tier 1: Foundations */}
      {hasFoundations && (
        <section className={styles.tierSection} aria-label="Tier 1 Foundations">
          <div className={styles.tierHeader}>
            <span className={styles.tierBadge}>Tier 1 • Foundations</span>
            <div className={styles.tierLine} />
            {hasAnyBus && (
              <div className={styles.legend} aria-hidden="true">
                <span className={styles.legendItem}>
                  <span className={styles.legendLineSolid} />
                  Required
                </span>
                <span className={styles.legendItem}>
                  <span className={styles.legendLineDashed} />
                  Recommended
                </span>
              </div>
            )}
            <span className={styles.tierCount}>
              {tiers.foundations.core.length + tiers.foundations.independent.length}
            </span>
          </div>

          <div className={styles.foundationsRow}>
            {tiers.foundations.core.map((cert, idx) => (
              <div key={cert.id} className={styles.foundationSlot}>
                {renderCard(cert, idx)}
              </div>
            ))}

            {tiers.foundations.core.length > 0 &&
              tiers.foundations.independent.length > 0 && (
                <div className={styles.standaloneDivider} aria-hidden="true" />
              )}

            {tiers.foundations.independent.map((cert, idx) => (
              <div key={cert.id} className={styles.foundationSlot}>
                {renderCard(cert, idx + tiers.foundations.core.length)}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Open-Gutter Bus: Tier 1 -> Tier 2 */}
      {hasTier1To2Bus && (
        <TierBusConnector
          connections={tierConnections.tier1ToTier2}
          anchorMapRef={anchorMapRef}
          boardRef={boardRef}
          pathColor={path.color}
          lineage={lineage}
          getStatus={getStatus}
          tierLabel="Tier 2 • Role-Based Specializations"
          layoutDepsKey={`${path.id}-${selectedBranch}-${statusFilter}`}
        />
      )}

      {/* Tier 2: Role-Based Specializations */}
      {hasSpecializations && (
        <section
          className={mergeClasses(
            styles.tierSection,
            hasFoundations && !hasTier1To2Bus && styles.tierSectionSpaced
          )}
          aria-label="Tier 2 Role Specializations"
        >
          {!hasTier1To2Bus && (
            <div className={styles.tierHeader}>
              <span className={styles.tierBadge}>
                Tier 2 • Role-Based Specializations
              </span>
              <div className={styles.tierLine} />
              <span className={styles.tierCount}>
                {tiers.specializations.lanes.reduce(
                  (sum, l) => sum + l.certs.length,
                  0
                ) + tiers.specializations.ungrouped.length}
              </span>
            </div>
          )}

          {tiers.specializations.hasBranchLanes ? (
            <>
              <div
                className={mergeClasses(
                  styles.lanesGrid,
                  tiers.specializations.lanes.length >= 5 && styles.lanesGridCompact
                )}
              >
                {tiers.specializations.lanes.map((lane, laneIdx) => {
                  const isBranchSelected =
                    selectedBranch !== 'all' && selectedBranch === lane.id;
                  const isConnected = connectedTargetKeys.has(`lane:${lane.id}`);

                  return (
                    <div
                      key={lane.id}
                      ref={(el) => setAnchorRef(`lane:${lane.id}`, el)}
                      className={mergeClasses(
                        styles.lane,
                        isConnected && styles.laneConnected,
                        isBranchSelected && styles.laneHighlighted
                      )}
                    >
                      <div className={styles.laneHeader}>
                        <h2 className={styles.laneTitle} title={lane.description}>
                          <span className={styles.laneDot} />
                          <span>{lane.name}</span>
                        </h2>
                        <span className={styles.laneCount}>{lane.certs.length}</span>
                      </div>
                      <div className={styles.laneCards}>
                        {lane.certs.map((cert, cIdx) => {
                          const prevCert = cIdx > 0 ? lane.certs[cIdx - 1] : null;
                          const hasIntraEdge = prevCert
                            ? tierConnections.intraLanePairs.has(
                                `${prevCert.id}->${cert.id}`
                              )
                            : false;
                          const prevPassed = prevCert
                            ? isPassed(getStatus(prevCert.id))
                            : false;

                          return (
                            <Fragment key={cert.id}>
                              {cIdx > 0 &&
                                (hasIntraEdge ? (
                                  <div
                                    className={mergeClasses(
                                      styles.intraConnector,
                                      prevPassed && styles.intraConnectorPassed
                                    )}
                                    aria-hidden="true"
                                  >
                                    <span className={styles.intraStem} />
                                    <Icons.ArrowDown size={12} />
                                  </div>
                                ) : (
                                  <div className={styles.laneCardGap} />
                                ))}
                              {renderCard(cert, laneIdx * 2 + cIdx)}
                            </Fragment>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {tiers.specializations.ungrouped.length > 0 && (
                <div className={styles.flatGrid}>
                  {tiers.specializations.ungrouped.map((cert, idx) =>
                    renderCard(cert, idx)
                  )}
                </div>
              )}
            </>
          ) : (
            <div className={styles.flatGrid}>
              {tiers.specializations.ungrouped.map((cert, idx) =>
                renderCard(cert, idx)
              )}
            </div>
          )}
        </section>
      )}

      {/* Open-Gutter Bus: Tier 2 -> Tier 3 (or Tier 1 -> Tier 3) */}
      {(hasTier2To3Bus || hasTier1To3Bus) && (
        <TierBusConnector
          connections={
            hasTier2To3Bus
              ? tierConnections.tier2ToTier3
              : tierConnections.tier1ToTier3
          }
          anchorMapRef={anchorMapRef}
          boardRef={boardRef}
          pathColor={path.color}
          lineage={lineage}
          getStatus={getStatus}
          tierLabel="Tier 3 • Expert Capstones"
          layoutDepsKey={`${path.id}-${selectedBranch}-${statusFilter}`}
        />
      )}

      {/* Tier 3: Expert Capstones */}
      {hasCapstones && (
        <section
          className={mergeClasses(
            styles.tierSection,
            (hasFoundations || hasSpecializations) &&
              !hasTier2To3Bus &&
              !hasTier1To3Bus &&
              styles.tierSectionSpaced
          )}
          aria-label="Tier 3 Expert Capstones"
        >
          {!hasTier2To3Bus && !hasTier1To3Bus && (
            <div className={styles.tierHeader}>
              <span className={styles.tierBadge}>Tier 3 • Expert Capstones</span>
              <div className={styles.tierLine} />
              <span className={styles.tierCount}>{tiers.capstones.length}</span>
            </div>
          )}

          <div className={styles.capstonesRow}>
            {tiers.capstones.map((cert, idx) => {
              const prereqState = prereqStateMap.get(cert.id);
              return (
                <div key={cert.id} className={styles.capstoneWrap}>
                  {prereqState?.hasPrereqs && (
                    <div
                      className={mergeClasses(
                        styles.gatePill,
                        prereqState.isSatisfied && styles.gatePillMet
                      )}
                      title={prereqState.tooltipText}
                    >
                      {prereqState.isSatisfied ? (
                        <Icons.CheckCircle2 size={13} />
                      ) : (
                        <Icons.Lock size={13} />
                      )}
                      <span>{prereqState.gateLabel}</span>
                    </div>
                  )}
                  {renderCard(cert, idx, { isCapstone: true })}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
