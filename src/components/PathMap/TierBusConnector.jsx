import { useEffect, useRef, useState, useCallback } from 'react';
import { makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { CERT_STATUS } from '../../data/certificationPaths';
import { MOTION_DURATION, MOTION_CURVE } from '../../theme/motion';
import { IconMap as Icons } from '../common/IconMap';

const GUTTER_HEIGHT = 64;
const BUS_Y = 32;

const useStyles = makeStyles({
  gutter: {
    position: 'relative',
    zIndex: 0,
    width: '100%',
    height: `${GUTTER_HEIGHT}px`,
    flexShrink: 0,
    userSelect: 'none',
    '@media (max-width: 639px)': {
      height: 'auto',
      padding: `${tokens.spacingVerticalM} 0`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
  },
  svg: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    overflow: 'visible',
    '@media (max-width: 639px)': {
      display: 'none',
    },
  },
  edgeAnimated: {
    strokeDasharray: '6 5',
    animationDuration: '1.2s',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
    animationName: {
      from: { strokeDashoffset: 22 },
      to: { strokeDashoffset: 0 },
    },
  },
  tierPill: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    zIndex: 2,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightBold,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: tokens.colorNeutralForeground2,
    backgroundColor: 'var(--bg-app)',
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusSmall,
    padding: '3px 10px',
    whiteSpace: 'nowrap',
    boxShadow: tokens.shadow2,
    '@media (max-width: 639px)': {
      position: 'static',
      transform: 'none',
    },
  },
  mobileChevron: {
    display: 'none',
    color: 'var(--track-color, var(--colorBrandForeground1))',
    '@media (max-width: 639px)': {
      display: 'inline-flex',
    },
  },
});

const isPassed = (status) =>
  status === CERT_STATUS.COMPLETED || status === CERT_STATUS.NEEDS_RENEWAL;

/**
 * Builds an orthogonal SVG path from a source bottom center (x1, y1) to target top (x2, y2).
 * When channelX and gapY are supplied, routes around a lower-row sibling box via its grid gap.
 */
function buildBusPath({ x1, y1, x2, y2, busY, gapY, channelX }) {
  if (channelX == null) {
    const dx = x2 - x1;
    if (Math.abs(dx) < 3) {
      return `M ${x1} ${y1} V ${y2}`;
    }
    const dir = dx > 0 ? 1 : -1;
    const r = Math.min(10, Math.abs(dx) / 2, Math.max(2, (busY - y1) / 2));
    return `M ${x1} ${y1} V ${busY - r} Q ${x1} ${busY} ${x1 + dir * r} ${busY} H ${x2 - dir * r} Q ${x2} ${busY} ${x2} ${busY + r} V ${y2}`;
  }

  const dx1 = channelX - x1;
  const dir1 = dx1 >= 0 ? 1 : -1;
  const r1 = Math.min(6, Math.max(1, (gapY - y1) * 0.85), Math.abs(dx1) / 2);
  const r2 = Math.min(6, Math.abs(dx1) / 2, Math.max(1, (busY - gapY) / 2));
  const dx2 = x2 - channelX;

  if (Math.abs(dx2) < 3) {
    return `M ${x1} ${y1} V ${gapY - r1} Q ${x1} ${gapY} ${x1 + dir1 * r1} ${gapY} H ${channelX - dir1 * r2} Q ${channelX} ${gapY} ${channelX} ${gapY + r2} V ${y2}`;
  }

  const dir2 = dx2 > 0 ? 1 : -1;
  const r3 = Math.min(10, Math.abs(dx2) / 2, Math.max(2, (busY - gapY) / 2));
  return `M ${x1} ${y1} V ${gapY - r1} Q ${x1} ${gapY} ${x1 + dir1 * r1} ${gapY} H ${channelX - dir1 * r2} Q ${channelX} ${gapY} ${channelX} ${gapY + r2} V ${busY - r3} Q ${channelX} ${busY} ${channelX + dir2 * r3} ${busY} H ${x2 - dir2 * r3} Q ${x2} ${busY} ${x2} ${busY + r3} V ${y2}`;
}

/**
 * TierBusConnector Component
 *
 * Renders an open-gutter orthogonal SVG metro bus strictly between adjacent tiers
 * so connector paths never cross or hide behind cards or specialization lanes.
 */
export default function TierBusConnector({
  connections,
  anchorMapRef,
  boardRef,
  pathColor,
  lineage,
  getStatus,
  tierLabel,
  layoutDepsKey,
}) {
  const styles = useStyles();
  const gutterRef = useRef(null);
  const [measured, setMeasured] = useState([]);

  const measure = useCallback(() => {
    const gutter = gutterRef.current;
    const anchors = anchorMapRef.current;
    if (!gutter || !anchors || !connections || connections.length === 0) {
      setMeasured([]);
      return;
    }

    const gutterRect = gutter.getBoundingClientRect();
    if (gutterRect.width === 0) {
      setMeasured([]);
      return;
    }

    // Measure all target boxes first to skip any wrapped second-row targets on narrow viewports
    const targetBoxes = new Map();
    let minTargetTop = Infinity;

    connections.forEach((conn) => {
      const tgtEl = anchors.get(conn.targetAnchorKey);
      if (!tgtEl) return;
      const rect = tgtEl.getBoundingClientRect();
      targetBoxes.set(conn.targetAnchorKey, rect);
      if (rect.top < minTargetTop) {
        minTargetTop = rect.top;
      }
    });

    // Pre-collect anchor bounding rects above the gutter grouped by anchor prefix (lane vs cert)
    const aboveAnchorsByPrefix = { lane: [], cert: [] };
    anchors.forEach((el, key) => {
      const prefix = key.split(':')[0];
      if (prefix !== 'lane' && prefix !== 'cert') return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.bottom <= gutterRect.top + 8) {
        aboveAnchorsByPrefix[prefix].push({ key, rect });
      }
    });

    const nextMeasured = [];
    connections.forEach((conn) => {
      const srcEl = anchors.get(conn.sourceAnchorKey);
      const tgtRect = targetBoxes.get(conn.targetAnchorKey);
      if (!srcEl || !tgtRect) return;

      // Omit targets wrapped to a second row so lines never cut through row-1 lanes
      if (tgtRect.top - minTargetTop > 24) return;

      const srcRect = srcEl.getBoundingClientRect();
      const srcCenterAbsX = srcRect.left + srcRect.width / 2;
      const x1 = srcCenterAbsX - gutterRect.left;
      const rawY1 = srcRect.bottom - gutterRect.top;
      const y1 = Math.abs(rawY1) <= 2 ? 0 : Math.min(0, rawY1);
      const tgtCenterAbsX = tgtRect.left + tgtRect.width / 2;
      const x2 = tgtCenterAbsX - gutterRect.left;
      const y2 = GUTTER_HEIGHT - 7;

      const srcPrefix = conn.sourceAnchorKey.split(':')[0];
      const siblings = aboveAnchorsByPrefix[srcPrefix] || [];
      const lowerSiblings = siblings.filter(
        (s) => s.key !== conn.sourceAnchorKey && s.rect.top >= srcRect.bottom - 4
      );
      const blocking = lowerSiblings
        .filter(
          (s) =>
            s.rect.left - 10 <= srcCenterAbsX && srcCenterAbsX <= s.rect.right + 10
        )
        .sort((a, b) => a.rect.top - b.rect.top);

      let d;
      if (blocking.length === 0) {
        d = buildBusPath({
          x1,
          y1,
          x2,
          y2,
          busY: BUS_Y,
          gapY: null,
          channelX: null,
        });
      } else {
        const firstObs = blocking[0].rect;
        const gapY = (srcRect.bottom + firstObs.top) / 2 - gutterRect.top;

        let minRightLeft = Infinity;
        let maxLeftRight = -Infinity;
        siblings.forEach((s) => {
          if (s.rect.left >= firstObs.right - 2 && s.rect.left < minRightLeft) {
            minRightLeft = s.rect.left;
          }
          if (s.rect.right <= firstObs.left + 2 && s.rect.right > maxLeftRight) {
            maxLeftRight = s.rect.right;
          }
        });

        const rightAbsX =
          minRightLeft < Infinity
            ? (firstObs.right + minRightLeft) / 2
            : firstObs.right + 10;
        const leftAbsX =
          maxLeftRight > -Infinity
            ? (maxLeftRight + firstObs.left) / 2
            : firstObs.left - 10;

        const clearCandidates = [rightAbsX, leftAbsX].filter(
          (candX) =>
            !lowerSiblings.some(
              (s) => s.rect.left - 3 <= candX && candX <= s.rect.right + 3
            )
        );

        if (clearCandidates.length === 0) return;

        clearCandidates.sort(
          (a, b) => Math.abs(a - tgtCenterAbsX) - Math.abs(b - tgtCenterAbsX)
        );
        const channelX = clearCandidates[0] - gutterRect.left;

        d = buildBusPath({
          x1,
          y1,
          x2,
          y2,
          busY: BUS_Y,
          gapY,
          channelX,
        });
      }

      nextMeasured.push({
        ...conn,
        x1,
        x2,
        d,
      });
    });

    setMeasured(nextMeasured);
  }, [connections, anchorMapRef]);

  useEffect(() => {
    const gutter = gutterRef.current;
    const board = boardRef?.current;
    if (!gutter) return;

    let rafId = requestAnimationFrame(measure);
    let observer = null;

    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(measure);
      });
      observer.observe(gutter);
      if (board) observer.observe(board);
    }

    const handleResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [measure, boardRef, layoutDepsKey]);

  if (!connections || connections.length === 0) return null;

  // Evaluate visual states and sort so highlighted/active lines draw on top
  const renderedPaths = measured
    .map((item) => {
      const anySourcePassed = item.sourceCertIds.some((id) => isPassed(getStatus(id)));
      const anyTargetActive = item.targetCertIds.some((id) => {
        const st = getStatus(id);
        return st === CERT_STATUS.IN_PROGRESS || isPassed(st);
      });

      const isHighlighted = lineage
        ? item.sourceCertIds.some((id) => lineage.nodeIds.has(id)) &&
          item.targetCertIds.some((id) => lineage.nodeIds.has(id))
        : false;
      const isDimmed = lineage ? !isHighlighted : false;

      const isActive = anySourcePassed && anyTargetActive;
      const isAnimated =
        item.kind === 'required' && (isHighlighted || (anySourcePassed && !anyTargetActive));

      let stroke;
      if (isHighlighted || isActive) {
        stroke = pathColor;
      } else if (anySourcePassed) {
        stroke = `color-mix(in srgb, ${pathColor} 68%, var(--colorNeutralStroke1))`;
      } else if (item.kind === 'required') {
        stroke = `color-mix(in srgb, ${pathColor} 45%, var(--colorNeutralStroke1))`;
      } else {
        stroke = `color-mix(in srgb, ${pathColor} 36%, var(--colorNeutralStroke1))`;
      }

      const strokeWidth = isHighlighted ? 3 : item.kind === 'required' ? 2.5 : 2;
      const priority = isHighlighted ? 3 : isActive || anySourcePassed ? 2 : 1;

      return {
        ...item,
        isHighlighted,
        isDimmed,
        isAnimated,
        stroke,
        strokeWidth,
        priority,
      };
    })
    .sort((a, b) => a.priority - b.priority);

  // Deduplicate arrowheads by rounded target X so converging lines draw one crisp tip
  const arrowHeads = new Map();
  renderedPaths.forEach((p) => {
    const key = Math.round(p.x2);
    const prev = arrowHeads.get(key);
    if (!prev || p.priority >= prev.priority) {
      arrowHeads.set(key, p);
    }
  });

  return (
    <div ref={gutterRef} className={styles.gutter}>
      <svg className={styles.svg} aria-hidden="true">
        {renderedPaths.map((p) => (
          <path
            key={p.id}
            d={p.d}
            fill="none"
            stroke={p.stroke}
            strokeWidth={p.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={
              p.kind === 'recommended' && !p.isAnimated ? '5 4' : undefined
            }
            className={mergeClasses(p.isAnimated && styles.edgeAnimated)}
            style={{
              opacity: p.isDimmed ? 0.16 : 1,
              transition: `opacity ${MOTION_DURATION.fast} ${MOTION_CURVE.easyEase}`,
            }}
          />
        ))}
        {Array.from(arrowHeads.values()).map((tip) => (
          <polygon
            key={`arrow-${Math.round(tip.x2)}`}
            points={`${tip.x2 - 4.5},${GUTTER_HEIGHT - 8} ${tip.x2 + 4.5},${GUTTER_HEIGHT - 8} ${tip.x2},${GUTTER_HEIGHT - 1}`}
            fill={tip.stroke}
            style={{
              opacity: tip.isDimmed ? 0.16 : 1,
              transition: `opacity ${MOTION_DURATION.fast} ${MOTION_CURVE.easyEase}`,
            }}
          />
        ))}
      </svg>

      {tierLabel && (
        <div className={styles.tierPill}>
          <span className={styles.mobileChevron} aria-hidden="true">
            <Icons.ArrowDown size={11} />
          </span>
          <span>{tierLabel}</span>
        </div>
      )}
    </div>
  );
}
