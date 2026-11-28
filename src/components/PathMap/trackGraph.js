import {
  CERT_LEVELS,
  CERT_STATUS,
  getCertById,
} from '../../data/certificationPaths';
import { getExamCost, CURRENCIES, DEFAULT_CURRENCY } from '../../utils/pricing';
import { isRetiring, isRetired } from '../../utils/helpers';

const isPassedStatus = (status) =>
  status === CERT_STATUS.COMPLETED || status === CERT_STATUS.NEEDS_RENEWAL;

/**
 * Organizes a certification track into modern progression tiers:
 * - Archive mode for retired-exams (Retiring Soon + Retired Archive)
 * - Tier 1: Foundations (Fundamentals, split into core vs independent)
 * - Tier 2: Specializations (Associate & Specialty, grouped by branch lanes if defined)
 * - Tier 3: Expert Capstones (Expert)
 *
 * @param {Object} path - Track object from certificationPaths
 * @returns {Object} Structured tiers descriptor
 */
export function buildTrackTiers(path) {
  if (!path) {
    return {
      isArchive: false,
      foundations: { core: [], independent: [] },
      specializations: { hasBranchLanes: false, lanes: [], ungrouped: [] },
      capstones: [],
    };
  }

  if (path.id === 'retired-exams') {
    const retiringCerts = path.certifications.filter((c) => isRetiring(c) && !isRetired(c));
    const retiredCerts = path.certifications.filter((c) => isRetired(c) || !isRetiring(c));
    const sections = [
      { id: 'retiring', title: 'Retiring Soon', certs: retiringCerts },
      { id: 'retired', title: 'Retired Archive', certs: retiredCerts },
    ].filter((s) => s.certs.length > 0);

    return { isArchive: true, sections };
  }

  const certs = path.certifications || [];
  const foundationCerts = certs.filter((c) => c.level === CERT_LEVELS.FUNDAMENTALS);
  const foundations = {
    core: foundationCerts.filter((c) => !c.isIndependent),
    independent: foundationCerts.filter((c) => Boolean(c.isIndependent)),
  };

  const specializationCerts = certs.filter(
    (c) => c.level === CERT_LEVELS.ASSOCIATE || c.level === CERT_LEVELS.SPECIALTY
  );

  const branches = path.branches || [];
  const hasBranchLanes =
    branches.length > 0 && specializationCerts.some((c) => Boolean(c.branch));

  let specializations;
  if (hasBranchLanes) {
    const lanes = branches
      .map((branch) => ({
        ...branch,
        certs: specializationCerts.filter((c) => c.branch === branch.id),
      }))
      .filter((lane) => lane.certs.length > 0);

    const assignedBranchIds = new Set(lanes.map((l) => l.id));
    const ungrouped = specializationCerts.filter(
      (c) => !c.branch || !assignedBranchIds.has(c.branch)
    );

    specializations = {
      hasBranchLanes: true,
      lanes,
      ungrouped,
    };
  } else {
    specializations = {
      hasBranchLanes: false,
      lanes: [],
      ungrouped: specializationCerts,
    };
  }

  const capstones = certs.filter((c) => c.level === CERT_LEVELS.EXPERT);

  return {
    isArchive: false,
    foundations,
    specializations,
    capstones,
  };
}

/**
 * Builds intra-track prerequisite edges (both strict prerequisites and recommended prep).
 * Deduplicates by source->target pair, preferring strict 'required' over 'recommended'.
 *
 * @param {Object} path - Track object
 * @returns {Array<{id: string, source: string, target: string, kind: 'required'|'recommended', isChoiceGroup: boolean}>}
 */
export function buildTrackEdges(path) {
  if (!path || path.id === 'retired-exams') return [];

  const certs = path.certifications || [];
  const trackCertIds = new Set(certs.map((c) => c.id));
  const edgeMap = new Map();

  certs.forEach((target) => {
    if (Array.isArray(target.prerequisites)) {
      target.prerequisites.forEach((entry) => {
        const isChoiceGroup = Array.isArray(entry);
        const sources = isChoiceGroup ? entry : [entry];
        sources.forEach((sourceId) => {
          if (!trackCertIds.has(sourceId) || sourceId === target.id) return;
          const pairKey = `${sourceId}->${target.id}`;
          edgeMap.set(pairKey, {
            id: `req-${sourceId}-${target.id}`,
            source: sourceId,
            target: target.id,
            kind: 'required',
            isChoiceGroup,
          });
        });
      });
    }

    if (Array.isArray(target.recommendedPrereqs)) {
      target.recommendedPrereqs.forEach((sourceId) => {
        if (!trackCertIds.has(sourceId) || sourceId === target.id) return;
        const pairKey = `${sourceId}->${target.id}`;
        if (!edgeMap.has(pairKey)) {
          edgeMap.set(pairKey, {
            id: `rec-${sourceId}-${target.id}`,
            source: sourceId,
            target: target.id,
            kind: 'recommended',
            isChoiceGroup: false,
          });
        }
      });
    }
  });

  return Array.from(edgeMap.values());
}

/**
 * Evaluates strict prerequisite satisfaction for a certification (including cross-track prereqs).
 *
 * @param {Object} cert
 * @param {Function} getStatus
 * @returns {Object}
 */
export function getCertPrerequisiteState(cert, getStatus) {
  const prereqs = cert?.prerequisites || [];
  if (prereqs.length === 0) {
    return {
      hasPrereqs: false,
      isSatisfied: true,
      isChoiceGroup: false,
      choiceCount: 0,
      gateLabel: '',
      tooltipText: '',
    };
  }

  let hasChoiceGroup = false;
  let maxChoiceCount = 0;
  const labelParts = [];
  const tooltipParts = [];

  const isSatisfied = prereqs.every((entry) => {
    if (Array.isArray(entry)) {
      hasChoiceGroup = true;
      maxChoiceCount = Math.max(maxChoiceCount, entry.length);
      const sortedCodes = entry
        .map((id) => getCertById(id)?.cert?.examCode || id.toUpperCase())
        .sort((a, b) => a.localeCompare(b));
      labelParts.push(`1 of ${entry.length}`);
      tooltipParts.push(`Requires 1 of: ${sortedCodes.join(', ')}`);
      return entry.some((id) => isPassedStatus(getStatus(id)));
    }
    const code = getCertById(entry)?.cert?.examCode || entry.toUpperCase();
    labelParts.push(code);
    tooltipParts.push(code);
    return isPassedStatus(getStatus(entry));
  });

  labelParts.sort((a, b) => a.localeCompare(b));

  const gateLabel = hasChoiceGroup
    ? isSatisfied
      ? `Prerequisite Met (${labelParts.join(' + ')})`
      : `Requires ${labelParts.join(' + ')}`
    : isSatisfied
    ? `Unlocked (${labelParts.join(', ')})`
    : `Prereq: ${labelParts.join(', ')}`;

  return {
    hasPrereqs: true,
    isSatisfied,
    isChoiceGroup: hasChoiceGroup,
    choiceCount: maxChoiceCount,
    gateLabel,
    tooltipText: tooltipParts.join(' • '),
  };
}

/**
 * Walks upstream prerequisites and downstream unlocks for hover lineage highlighting.
 *
 * @param {string|null} hoveredCertId
 * @param {Array} edges
 * @returns {{ nodeIds: Set<string>, edgeIds: Set<string> } | null}
 */
export function getLineageSet(hoveredCertId, edges) {
  if (!hoveredCertId) return null;

  const nodeIds = new Set([hoveredCertId]);
  const edgeIds = new Set();

  // Walk upstream (ancestors)
  const upQueue = [hoveredCertId];
  const visitedUp = new Set([hoveredCertId]);
  while (upQueue.length > 0) {
    const current = upQueue.shift();
    edges.forEach((edge) => {
      if (edge.target === current) {
        edgeIds.add(edge.id);
        nodeIds.add(edge.source);
        if (!visitedUp.has(edge.source)) {
          visitedUp.add(edge.source);
          upQueue.push(edge.source);
        }
      }
    });
  }

  // Walk downstream (descendants)
  const downQueue = [hoveredCertId];
  const visitedDown = new Set([hoveredCertId]);
  while (downQueue.length > 0) {
    const current = downQueue.shift();
    edges.forEach((edge) => {
      if (edge.source === current) {
        edgeIds.add(edge.id);
        nodeIds.add(edge.target);
        if (!visitedDown.has(edge.target)) {
          visitedDown.add(edge.target);
          downQueue.push(edge.target);
        }
      }
    });
  }

  return { nodeIds, edgeIds };
}

/**
 * Computes the single best "Next Recommended Exam" for the current track.
 *
 * @param {Object} path
 * @param {Function} getStatus
 * @param {Function} isCertIgnored
 * @returns {{ type: string, label: string, cert: Object|null } | null}
 */
export function getRecommendedNextCert(path, getStatus, isCertIgnored) {
  if (!path || path.id === 'retired-exams') return null;

  const activeCerts = (path.certifications || []).filter(
    (c) => !isRetiring(c) && !isRetired(c)
  );
  if (activeCerts.length === 0) return null;

  // 1. Needs renewal takes top priority
  const renewalCert = activeCerts.find(
    (c) => getStatus(c.id) === CERT_STATUS.NEEDS_RENEWAL
  );
  if (renewalCert) {
    return { type: 'renewal', label: 'Renewal Needed', cert: renewalCert };
  }

  // 2. Currently in-progress exam
  const inProgressCert = activeCerts.find(
    (c) => getStatus(c.id) === CERT_STATUS.IN_PROGRESS
  );
  if (inProgressCert) {
    return { type: 'in_progress', label: 'Continue Studying', cert: inProgressCert };
  }

  const LEVEL_PRIORITY = {
    [CERT_LEVELS.FUNDAMENTALS]: 1,
    [CERT_LEVELS.ASSOCIATE]: 2,
    [CERT_LEVELS.SPECIALTY]: 3,
    [CERT_LEVELS.EXPERT]: 4,
  };

  const trackedCerts = activeCerts.filter((c) => !isCertIgnored(c.id, path.id));
  const candidatePool = trackedCerts.length > 0 ? trackedCerts : activeCerts;

  const unlockedNotStarted = candidatePool.filter((c) => {
    if (getStatus(c.id) !== CERT_STATUS.NOT_STARTED) return false;
    return getCertPrerequisiteState(c, getStatus).isSatisfied;
  });

  if (unlockedNotStarted.length > 0) {
    // Prefer an Expert capstone whose strict prerequisite was just unlocked
    const unlockedCapstone = unlockedNotStarted.find(
      (c) => c.level === CERT_LEVELS.EXPERT && (c.prerequisites?.length || 0) > 0
    );
    if (unlockedCapstone) {
      return { type: 'unlocked', label: 'Unlocked & Ready', cert: unlockedCapstone };
    }

    const sorted = [...unlockedNotStarted].sort((a, b) => {
      const rankDiff = (LEVEL_PRIORITY[a.level] || 99) - (LEVEL_PRIORITY[b.level] || 99);
      if (rankDiff !== 0) return rankDiff;
      return (a.examCode || a.id).localeCompare(b.examCode || b.id);
    });

    return { type: 'recommended', label: 'Recommended Next', cert: sorted[0] };
  }

  const allCompleted =
    candidatePool.length > 0 &&
    candidatePool.every((c) => isPassedStatus(getStatus(c.id)));

  if (allCompleted) {
    return { type: 'mastered', label: 'Track Mastered', cert: null };
  }

  // Fallback to any unlocked not-started cert in the path
  const anyUnlocked = activeCerts.find(
    (c) =>
      getStatus(c.id) === CERT_STATUS.NOT_STARTED &&
      getCertPrerequisiteState(c, getStatus).isSatisfied
  );
  if (anyUnlocked) {
    return { type: 'recommended', label: 'Recommended Next', cert: anyUnlocked };
  }

  return null;
}

/**
 * Calculates remaining estimated exam cost in the active currency for the current track.
 *
 * @param {Object} path
 * @param {Function} getStatus
 * @param {Function} isCertIgnored
 * @param {string} currency
 * @returns {{ count: number, total: number, formatted: string, isTrackEstimate: boolean } | null}
 */
export function getRemainingTrackCost(path, getStatus, isCertIgnored, currency) {
  if (!path || path.id === 'retired-exams') return null;

  const activeCerts = (path.certifications || []).filter(
    (c) => !isRetiring(c) && !isRetired(c)
  );
  if (activeCerts.length === 0) return null;

  const trackedActive = activeCerts.filter((c) => !isCertIgnored(c.id, path.id));
  const isTrackEstimate = trackedActive.length === 0;
  const pool = isTrackEstimate ? activeCerts : trackedActive;

  const remaining = pool.filter((c) => !isPassedStatus(getStatus(c.id)));
  const total = remaining.reduce(
    (sum, cert) => sum + getExamCost(cert.level, currency),
    0
  );
  const symbol = CURRENCIES[currency]?.symbol || CURRENCIES[DEFAULT_CURRENCY].symbol;

  return {
    count: remaining.length,
    total,
    formatted: `${symbol}${total}`,
    isTrackEstimate,
  };
}

/**
 * Classifies track edges into clean, non-overlapping tier-bus connections,
 * intra-lane sequential connectors, and cross-lane recommendation badges.
 *
 * @param {Object} path
 * @param {Object} tiers - Result of buildTrackTiers(path)
 * @param {Array} edges - Result of buildTrackEdges(path)
 * @returns {Object}
 */
export function buildTierConnections(path, tiers, edges) {
  if (!path || tiers.isArchive || !edges || edges.length === 0) {
    return {
      tier1ToTier2: [],
      tier2ToTier3: [],
      tier1ToTier3: [],
      intraLanePairs: new Map(),
      crossLaneRecsMap: new Map(),
    };
  }

  const tierOfCert = new Map();
  const laneOfCert = new Map();

  tiers.foundations.core.forEach((c) => tierOfCert.set(c.id, 1));
  tiers.foundations.independent.forEach((c) => tierOfCert.set(c.id, 1));

  tiers.specializations.lanes.forEach((lane) => {
    lane.certs.forEach((c) => {
      tierOfCert.set(c.id, 2);
      laneOfCert.set(c.id, lane.id);
    });
  });
  tiers.specializations.ungrouped.forEach((c) => tierOfCert.set(c.id, 2));

  tiers.capstones.forEach((c) => tierOfCert.set(c.id, 3));

  const t1ToT2Map = new Map();
  const t2ToT3Map = new Map();
  const t1ToT3Map = new Map();
  const intraLanePairs = new Map();
  const crossLaneRecsMap = new Map();

  const upsertBusEdge = (map, sourceAnchorKey, targetAnchorKey, edge) => {
    const busKey = `${sourceAnchorKey}=>${targetAnchorKey}`;
    const existing = map.get(busKey);
    if (existing) {
      if (!existing.sourceCertIds.includes(edge.source)) {
        existing.sourceCertIds.push(edge.source);
      }
      if (!existing.targetCertIds.includes(edge.target)) {
        existing.targetCertIds.push(edge.target);
      }
      if (edge.kind === 'required') {
        existing.kind = 'required';
      }
    } else {
      map.set(busKey, {
        id: `bus-${busKey}`,
        sourceAnchorKey,
        targetAnchorKey,
        sourceCertIds: [edge.source],
        targetCertIds: [edge.target],
        kind: edge.kind,
      });
    }
  };

  edges.forEach((edge) => {
    const srcTier = tierOfCert.get(edge.source);
    const tgtTier = tierOfCert.get(edge.target);
    const srcLane = laneOfCert.get(edge.source);
    const tgtLane = laneOfCert.get(edge.target);

    if (srcTier === 1 && tgtTier === 2) {
      const targetAnchorKey = tgtLane ? `lane:${tgtLane}` : `cert:${edge.target}`;
      upsertBusEdge(t1ToT2Map, `cert:${edge.source}`, targetAnchorKey, edge);
    } else if (srcTier === 2 && tgtTier === 3) {
      const sourceAnchorKey = srcLane ? `lane:${srcLane}` : `cert:${edge.source}`;
      upsertBusEdge(t2ToT3Map, sourceAnchorKey, `cert:${edge.target}`, edge);
    } else if (srcTier === 1 && tgtTier === 3) {
      upsertBusEdge(t1ToT3Map, `cert:${edge.source}`, `cert:${edge.target}`, edge);
    } else if (srcTier === 2 && tgtTier === 2) {
      if (srcLane && tgtLane && srcLane === tgtLane) {
        intraLanePairs.set(`${edge.source}->${edge.target}`, edge.kind);
      } else {
        const srcExamCode =
          getCertById(edge.source)?.cert?.examCode || edge.source.toUpperCase();
        const existing = crossLaneRecsMap.get(edge.target) || [];
        if (!existing.some((item) => item.id === edge.source)) {
          existing.push({ id: edge.source, examCode: srcExamCode, kind: edge.kind });
          existing.sort((a, b) => a.examCode.localeCompare(b.examCode));
          crossLaneRecsMap.set(edge.target, existing);
        }
      }
    }
  });

  return {
    tier1ToTier2: Array.from(t1ToT2Map.values()),
    tier2ToTier3: Array.from(t2ToT3Map.values()),
    tier1ToTier3: Array.from(t1ToT3Map.values()),
    intraLanePairs,
    crossLaneRecsMap,
  };
}
