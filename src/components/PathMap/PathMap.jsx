import { useState, useMemo, useEffect, useCallback, useRef, useId } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import {
  certificationPaths,
  getPathById,
  CERT_STATUS,
  PILLARS,
} from '../../data/certificationPaths';
import { useProgressContext } from '../../context/ProgressContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useToast } from '../../context/ToastContext';
import { MOTION_DURATION, MOTION_CURVE } from '../../theme/motion';
import TrackBoard from './TrackBoard';
import PathMapListView from './PathMapListView';
import CertDetail from '../CertDetail/CertDetail';
import ProgressRing from '../common/ProgressRing';
import SEO from '../common/SEO';
import Footer from '../Layout/Footer';
import { IconMap as Icons } from '../common/IconMap';
import { getRecommendedNextCert, getRemainingTrackCost } from './trackGraph';

const useClasses = makeStyles({
  page: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100%',
    width: '100%',
    alignItems: 'stretch',
  },
  notFound: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingVerticalL,
    padding: '64px',
    color: tokens.colorNeutralForeground3,
    textAlign: 'center',
    '& h2': {
      fontSize: tokens.fontSizeBase600,
      fontWeight: tokens.fontWeightSemibold,
      color: tokens.colorNeutralForeground1,
      margin: 0,
    },
    '& p': {
      fontSize: tokens.fontSizeBase300,
      color: tokens.colorNeutralForeground2,
      margin: 0,
    },
  },
  headerOuter: {
    maxWidth: '1400px',
    width: '100%',
    margin: '0 auto',
    padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalXL} 0`,
    boxSizing: 'border-box',
    '@media (max-width: 768px)': {
      padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalM} 0`,
    },
  },
  header: {
    position: 'relative',
    overflow: 'visible',
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusLarge,
    boxShadow: tokens.shadow2,
    '@media (max-width: 768px)': {
      padding: tokens.spacingVerticalM,
      gap: tokens.spacingVerticalS,
    },
  },
  headerAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '3px',
    backgroundColor: 'var(--path-color)',
    borderTopLeftRadius: tokens.borderRadiusLarge,
    borderTopRightRadius: tokens.borderRadiusLarge,
    pointerEvents: 'none',
  },
  headerTop: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalL,
    width: '100%',
    position: 'relative',
    zIndex: 4,
    '@media (max-width: 960px)': {
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: tokens.spacingVerticalS,
    },
  },
  switcherWrap: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  brandTrigger: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    padding: '4px 10px 4px 4px',
    borderRadius: tokens.borderRadiusMedium,
    border: '1px solid transparent',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    textAlign: 'left',
    minWidth: 0,
    maxWidth: '100%',
    transitionProperty: 'background-color, border-color',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorSubtleBackgroundHover,
      borderColor: tokens.colorNeutralStroke2,
    },
    ':focus-visible': {
      outline: '2px solid var(--border-focus)',
      outlineOffset: '2px',
    },
  },
  brandTriggerOpen: {
    backgroundColor: tokens.colorSubtleBackgroundHover,
    borderColor: tokens.colorNeutralStroke1,
  },
  headerIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '38px',
    height: '38px',
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: 'color-mix(in srgb, var(--path-color) 12%, var(--colorNeutralBackground2))',
    border: '1px solid color-mix(in srgb, var(--path-color) 24%, transparent)',
    color: 'var(--path-color)',
    flexShrink: 0,
  },
  headerInfo: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  headerMetaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    flexWrap: 'wrap',
  },
  headerPillarChip: {
    fontSize: tokens.fontSizeBase100,
    lineHeight: '14px',
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground3,
    backgroundColor: tokens.colorNeutralBackground2,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    padding: '0 6px',
    borderRadius: tokens.borderRadiusSmall,
    letterSpacing: '0.3px',
    textTransform: 'uppercase',
  },
  headerCertCount: {
    fontSize: tokens.fontSizeBase100,
    lineHeight: '14px',
    color: tokens.colorNeutralForeground3,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    minWidth: 0,
  },
  headerTitle: {
    fontSize: tokens.fontSizeBase500,
    lineHeight: tokens.lineHeightBase500,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground1,
    margin: 0,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    '@media (max-width: 768px)': {
      fontSize: tokens.fontSizeBase400,
      lineHeight: tokens.lineHeightBase400,
    },
  },
  switcherChevron: {
    color: tokens.colorNeutralForeground3,
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    transitionProperty: 'transform, color',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
  },
  switcherChevronOpen: {
    transform: 'rotate(180deg)',
    color: tokens.colorNeutralForeground1,
  },
  headerDesc: {
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    color: tokens.colorNeutralForeground2,
    margin: 0,
    maxWidth: '780px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    '@media (max-width: 768px)': {
      display: 'none',
    },
  },
  switcherMenu: {
    position: 'absolute',
    top: 'calc(100% + 6px)',
    left: 0,
    width: '320px',
    maxWidth: 'calc(100vw - 32px)',
    maxHeight: '420px',
    overflowY: 'auto',
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusLarge,
    boxShadow: tokens.shadow16,
    padding: tokens.spacingVerticalXS,
    zIndex: 120,
    transformOrigin: 'top left',
    boxSizing: 'border-box',
  },
  switcherMenuEnter: {
    animationDuration: '150ms',
    animationTimingFunction: MOTION_CURVE.decelerate,
    animationName: {
      from: { opacity: 0, transform: 'translateY(-6px) scale(0.97)' },
      to: { opacity: 1, transform: 'translateY(0) scale(1)' },
    },
  },
  switcherMenuExit: {
    pointerEvents: 'none',
    animationDuration: '120ms',
    animationTimingFunction: MOTION_CURVE.accelerate,
    animationFillMode: 'forwards',
    animationName: {
      from: { opacity: 1, transform: 'translateY(0) scale(1)' },
      to: { opacity: 0, transform: 'translateY(-4px) scale(0.97)' },
    },
  },
  switcherSectionLabel: {
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
    fontSize: tokens.fontSizeBase100,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground3,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  switcherItem: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusMedium,
    border: 'none',
    backgroundColor: 'transparent',
    color: tokens.colorNeutralForeground1,
    cursor: 'pointer',
    textAlign: 'left',
    transitionProperty: 'background-color, color',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  switcherItemActive: {
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1,
    fontWeight: tokens.fontWeightSemibold,
  },
  switcherItemIcon: {
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  switcherItemMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
    flex: 1,
    minWidth: 0,
  },
  switcherItemName: {
    fontSize: tokens.fontSizeBase200,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  switcherMiniTrack: {
    height: '2px',
    width: '100%',
    backgroundColor: tokens.colorNeutralStroke3,
    borderRadius: tokens.borderRadiusCircular,
    overflow: 'hidden',
  },
  switcherMiniFill: {
    height: '100%',
    borderRadius: tokens.borderRadiusCircular,
  },
  switcherItemCount: {
    fontSize: tokens.fontSizeBase100,
    fontFamily: tokens.fontFamilyMonospace,
    color: tokens.colorNeutralForeground3,
    flexShrink: 0,
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flexShrink: 0,
    flexWrap: 'wrap',
    '@media (max-width: 960px)': {
      justifyContent: 'space-between',
    },
  },
  viewToggle: {
    display: 'inline-flex',
    alignItems: 'center',
    backgroundColor: tokens.colorNeutralBackground2,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: '2px',
    gap: '2px',
  },
  viewBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    height: '26px',
    padding: `0 ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusSmall,
    border: '1px solid transparent',
    backgroundColor: 'transparent',
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightSemibold,
    cursor: 'pointer',
    touchAction: 'manipulation',
    transitionProperty: 'background-color, border-color, color, box-shadow',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorSubtleBackgroundHover,
      color: tokens.colorNeutralForeground1,
    },
  },
  viewBtnActive: {
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    boxShadow: tokens.shadow2,
    borderColor: tokens.colorNeutralStroke2,
  },
  trackBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    height: '30px',
    padding: `0 ${tokens.spacingHorizontalM}`,
    borderRadius: tokens.borderRadiusMedium,
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    fontWeight: tokens.fontWeightSemibold,
    fontFamily: 'inherit',
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color, color, transform, filter',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    border: '1px solid transparent',
    ':active': {
      transform: 'scale(0.96)',
    },
  },
  trackBtnUntracked: {
    backgroundColor: 'color-mix(in srgb, var(--path-color) 12%, transparent)',
    borderColor: 'color-mix(in srgb, var(--path-color) 30%, transparent)',
    color: 'var(--path-color)',
    ':hover': {
      backgroundColor: 'color-mix(in srgb, var(--path-color) 20%, transparent)',
      borderColor: 'var(--path-color)',
    },
  },
  trackBtnTracked: {
    backgroundColor: 'var(--path-color)',
    borderColor: 'var(--path-color)',
    color: tokens.colorNeutralBackground1,
    ':hover': {
      filter: 'brightness(1.08)',
    },
  },
  intelligenceStrip: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalM,
    flexWrap: 'wrap',
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    backgroundColor: tokens.colorNeutralBackground2,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
  },
  nextStepBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flex: 1,
    minWidth: '240px',
    cursor: 'pointer',
    backgroundColor: 'transparent',
    border: 'none',
    padding: 0,
    textAlign: 'left',
    color: 'inherit',
    ':hover .next-step-code': {
      textDecorationLine: 'underline',
    },
  },
  nextStepIcon: {
    width: '26px',
    height: '26px',
    borderRadius: tokens.borderRadiusMedium,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'color-mix(in srgb, var(--path-color) 14%, transparent)',
    color: 'var(--path-color)',
    flexShrink: 0,
  },
  nextStepIconSuccess: {
    backgroundColor: 'var(--badge-completed-bg)',
    color: 'var(--badge-completed-fg)',
  },
  nextStepIconWarning: {
    backgroundColor: 'var(--badge-retiring-bg)',
    color: 'var(--badge-retiring-fg)',
  },
  nextStepText: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    flexWrap: 'wrap',
    minWidth: 0,
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
  },
  nextStepLabel: {
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground2,
  },
  nextStepCode: {
    fontFamily: tokens.fontFamilyMonospace,
    fontWeight: tokens.fontWeightBold,
    color: 'var(--path-color)',
  },
  nextStepName: {
    color: tokens.colorNeutralForeground1,
    fontWeight: tokens.fontWeightMedium,
  },
  nextStepActions: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flexShrink: 0,
    flexWrap: 'wrap',
  },
  startNextBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    height: '26px',
    padding: `0 ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusSmall,
    border: `1px solid ${tokens.colorBrandStroke1}`,
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1,
    fontSize: tokens.fontSizeBase100,
    fontWeight: tokens.fontWeightSemibold,
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorBrandBackground2Hover,
    },
    ':active': {
      transform: 'scale(0.96)',
    },
  },
  budgetPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    height: '26px',
    padding: `0 ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusSmall,
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground2,
    whiteSpace: 'nowrap',
  },
  budgetAmount: {
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground1,
    fontFamily: tokens.fontFamilyMonospace,
  },
  headerBottom: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalM,
    borderTop: `1px solid ${tokens.colorNeutralStroke3}`,
    paddingTop: tokens.spacingVerticalS,
    flexWrap: 'wrap',
    '@media (max-width: 960px)': {
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: tokens.spacingVerticalS,
    },
  },
  branchesBar: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flex: 1,
    minWidth: 0,
    overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
    scrollbarWidth: 'none',
    '&::-webkit-scrollbar': {
      display: 'none',
    },
  },
  branchesPlaceholder: {
    flex: 1,
  },
  branchesLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: tokens.fontSizeBase100,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground3,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    flexShrink: 0,
  },
  branchesChips: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'nowrap',
  },
  branchChip: {
    display: 'inline-flex',
    alignItems: 'center',
    height: '24px',
    padding: `0 ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusSmall,
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightSemibold,
    backgroundColor: tokens.colorNeutralBackground2,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    color: tokens.colorNeutralForeground2,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transitionProperty: 'background-color, border-color, color, box-shadow, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorSubtleBackgroundHover,
      color: tokens.colorNeutralForeground1,
      borderColor: tokens.colorNeutralStroke1,
    },
    ':active': {
      transform: 'scale(0.96)',
    },
  },
  branchChipActive: {
    backgroundColor: 'color-mix(in srgb, var(--path-color) 16%, var(--colorNeutralBackground1))',
    borderColor: 'var(--path-color)',
    color: 'var(--path-color)',
  },
  headerStats: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flexShrink: 0,
    flexWrap: 'wrap',
    '@media (max-width: 960px)': {
      justifyContent: 'space-between',
    },
  },
  headerCounts: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
  },
  statPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    height: '24px',
    padding: `0 ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusSmall,
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightMedium,
    backgroundColor: tokens.colorNeutralBackground2,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    color: tokens.colorNeutralForeground2,
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color, color, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorSubtleBackgroundHover,
      color: tokens.colorNeutralForeground1,
    },
    ':active': {
      transform: 'scale(0.96)',
    },
  },
  statPillCompletedActive: {
    backgroundColor: 'var(--badge-completed-bg)',
    borderColor: 'var(--badge-completed-border)',
    color: 'var(--badge-completed-fg)',
    fontWeight: tokens.fontWeightBold,
  },
  statPillInProgressActive: {
    backgroundColor: 'var(--badge-inprogress-bg)',
    borderColor: 'var(--badge-inprogress-border)',
    color: 'var(--badge-inprogress-fg)',
    fontWeight: tokens.fontWeightBold,
  },
  statPillRemainingActive: {
    backgroundColor: tokens.colorNeutralBackground3,
    borderColor: tokens.colorNeutralStroke1,
    color: tokens.colorNeutralForeground1,
    fontWeight: tokens.fontWeightBold,
  },
  clearFiltersBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '3px',
    height: '24px',
    padding: `0 ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusSmall,
    border: 'none',
    backgroundColor: 'transparent',
    color: tokens.colorBrandForeground1,
    fontSize: tokens.fontSizeBase100,
    fontWeight: tokens.fontWeightSemibold,
    cursor: 'pointer',
    ':hover': {
      backgroundColor: tokens.colorBrandBackground2,
    },
  },
  mainContent: {
    flex: 1,
  },
  viewFade: {
    animationDuration: MOTION_DURATION.normal,
    animationTimingFunction: MOTION_CURVE.decelerate,
    animationFillMode: 'backwards',
    animationName: {
      from: {
        opacity: 0,
        transform: 'translateY(6px)',
      },
      to: {
        opacity: 1,
        transform: 'translateY(0)',
      },
    },
  },
});

const PathMap = ({ isModalOpen = false }) => {
  const c = useClasses();
  const { pathId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const path = getPathById(pathId);
  const {
    getPathProgress,
    togglePathIgnored,
    isPathIgnored,
    getStatus,
    setStatus,
    isCertIgnored,
  } = useProgressContext();
  const { currency } = useCurrency();
  const { addToast } = useToast();

  const urlCertId = searchParams.get('cert') || null;
  const [selectedCertId, setSelectedCertId] = useState(urlCertId);
  const [viewMode, setViewMode] = useState('board'); // 'board' | 'list'
  const [prevPathId, setPrevPathId] = useState(pathId);
  const [prevUrlCert, setPrevUrlCert] = useState(urlCertId);
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [switcherRendered, setSwitcherRendered] = useState(false);
  const [prevSwitcherOpen, setPrevSwitcherOpen] = useState(false);
  const switcherRef = useRef(null);
  const switcherMenuId = useId();

  if (prevPathId !== pathId) {
    setPrevPathId(pathId);
    setSelectedBranch('all');
    setStatusFilter('all');
    setSwitcherOpen(false);
    setSelectedCertId(urlCertId);
    setPrevUrlCert(urlCertId);
  } else if (prevUrlCert !== urlCertId) {
    setPrevUrlCert(urlCertId);
    setSelectedCertId(urlCertId);
  }

  if (switcherOpen !== prevSwitcherOpen) {
    setPrevSwitcherOpen(switcherOpen);
    if (switcherOpen) {
      setSwitcherRendered(true);
    }
  }

  useEffect(() => {
    if (!switcherOpen && switcherRendered) {
      const timer = setTimeout(() => {
        setSwitcherRendered(false);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [switcherOpen, switcherRendered]);

  useEffect(() => {
    if (!switcherOpen) return;
    const handleOutside = (e) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target)) {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [switcherOpen]);

  const sortedTracks = useMemo(() => {
    const active = certificationPaths
      .filter((p) => p.pillar !== PILLARS.RETIRED)
      .slice()
      .sort((a, b) => a.shortName.localeCompare(b.shortName));
    const retired = certificationPaths
      .filter((p) => p.pillar === PILLARS.RETIRED)
      .slice()
      .sort((a, b) => a.shortName.localeCompare(b.shortName));
    return { active, retired };
  }, []);

  const handleClearFilters = useCallback(() => {
    setSelectedBranch('all');
    setStatusFilter('all');
  }, []);

  const selectedCert = useMemo(() => {
    if (!path || !selectedCertId) return null;
    return path.certifications.find((item) => item.id === selectedCertId) || null;
  }, [path, selectedCertId]);

  const handleSelectCert = useCallback((cert) => {
    setSelectedCertId(cert ? cert.id : null);
  }, []);

  const pathProgress = useMemo(() => {
    if (!path) return { total: 0, completed: 0, inProgress: 0, percent: 0 };
    return getPathProgress(path.id);
  }, [path, getPathProgress]);

  const recommendedNext = useMemo(
    () => getRecommendedNextCert(path, getStatus, isCertIgnored),
    [path, getStatus, isCertIgnored]
  );

  const remainingCost = useMemo(
    () => getRemainingTrackCost(path, getStatus, isCertIgnored, currency),
    [path, getStatus, isCertIgnored, currency]
  );

  const certCodes = useMemo(() => {
    if (!path?.certifications) return '';
    return path.certifications
      .map((item) => item.examCode)
      .filter(Boolean)
      .slice(0, 10)
      .join(', ');
  }, [path]);

  const breadcrumbSchema = useMemo(() => {
    if (!path) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://skills.atozazure.com/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Certification Paths',
          item: 'https://skills.atozazure.com/',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: path.name,
          item: `https://skills.atozazure.com/path/${path.id}`,
        },
      ],
    };
  }, [path]);

  const isPathTracked = path ? !isPathIgnored(path.id) : false;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (switcherOpen) {
        e.preventDefault();
        setSwitcherOpen(false);
        return;
      }
      if (e.defaultPrevented || isModalOpen || selectedCert) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) ||
        e.target.isContentEditable
      ) {
        return;
      }
      navigate('/');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [switcherOpen, isModalOpen, selectedCert, navigate]);

  if (!path) {
    return (
      <div className={c.notFound}>
        <Icons.MapPinOff size={48} />
        <h2>Path not found</h2>
        <p>The certification path you&apos;re looking for doesn&apos;t exist.</p>
      </div>
    );
  }

  const seoTitle = selectedCert
    ? `${selectedCert.examCode}: ${selectedCert.name} Certification Guide | atozazure`
    : `${path.name} Certification Roadmap (${path.code}) | atozazure`;

  const seoDesc = selectedCert
    ? `Study guide and requirements for ${selectedCert.examCode} (${selectedCert.name}). ${selectedCert.description}`
    : `${path.description} Tiered progression roadmap and study tracking for Microsoft ${path.name} exams including ${certCodes}.`;

  const PathIcon = Icons[path.icon] || Icons.Circle;
  const hasActiveFilters = selectedBranch !== 'all' || statusFilter !== 'all';

  const renderSwitcherItem = (track) => {
    const TrackIcon = Icons[track.icon] || Icons.Circle;
    const prog = getPathProgress(track.id);
    const isCurrent = track.id === path.id;
    return (
      <button
        key={track.id}
        type="button"
        role="menuitem"
        className={mergeClasses(
          c.switcherItem,
          isCurrent && c.switcherItemActive
        )}
        onClick={() => {
          setSwitcherOpen(false);
          if (!isCurrent) {
            navigate(`/path/${track.id}`);
          }
        }}
      >
        <span className={c.switcherItemIcon} style={{ color: track.color }}>
          <TrackIcon size={18} />
        </span>
        <div className={c.switcherItemMeta}>
          <span className={c.switcherItemName}>{track.shortName}</span>
          <div className={c.switcherMiniTrack}>
            <div
              className={c.switcherMiniFill}
              style={{ width: `${prog.percent}%`, backgroundColor: track.color }}
            />
          </div>
        </div>
        <span className={c.switcherItemCount}>
          {prog.completed}/{prog.total}
        </span>
      </button>
    );
  };

  const renderNextStepIcon = () => {
    if (!recommendedNext) return null;
    if (recommendedNext.type === 'renewal') return <Icons.AlertTriangle size={15} />;
    if (recommendedNext.type === 'in_progress') return <Icons.Clock size={15} />;
    if (recommendedNext.type === 'unlocked') return <Icons.Sparkle size={15} />;
    if (recommendedNext.type === 'mastered') return <Icons.CheckCircle2 size={15} />;
    return <Icons.TrendingUp size={15} />;
  };

  return (
    <div
      className={c.page}
      style={{ '--path-color': path.color, '--path-glow': path.glowColor }}
    >
      <SEO
        title={seoTitle}
        description={seoDesc}
        keywords={`${path.name}, ${path.shortName}, ${certCodes}, Microsoft certification roadmap, Azure certifications`}
        canonical={`https://skills.atozazure.com/path/${path.id}`}
        schema={breadcrumbSchema}
      />

      {/* Modern Track Header */}
      <div className={c.headerOuter}>
        <div className={c.header}>
          <div className={c.headerAccent} aria-hidden="true" />

          {/* Upper Tier: Quick Track Switcher & Actions */}
          <div className={c.headerTop}>
            <div ref={switcherRef} className={c.switcherWrap}>
              <button
                type="button"
                className={mergeClasses(
                  c.brandTrigger,
                  switcherOpen && c.brandTriggerOpen
                )}
                onClick={() => setSwitcherOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={switcherOpen}
                aria-controls={switcherRendered ? switcherMenuId : undefined}
                title="Switch certification track"
              >
                <div className={c.headerIcon}>
                  <PathIcon size={24} />
                </div>
                <div className={c.headerInfo}>
                  <div className={c.headerMetaRow}>
                    <span className={c.headerPillarChip}>{path.pillar}</span>
                    <span className={c.headerCertCount}>
                      {path.certifications.length} Credentials
                    </span>
                  </div>
                  <div className={c.titleRow}>
                    <h1 className={c.headerTitle}>{path.name}</h1>
                    <span
                      className={mergeClasses(
                        c.switcherChevron,
                        switcherOpen && c.switcherChevronOpen
                      )}
                    >
                      <Icons.ChevronDown size={16} />
                    </span>
                  </div>
                  <p className={c.headerDesc}>{path.description}</p>
                </div>
              </button>

              {switcherRendered && (
                <div
                  id={switcherMenuId}
                  role="menu"
                  aria-label="Switch certification track"
                  className={mergeClasses(
                    c.switcherMenu,
                    switcherOpen ? c.switcherMenuEnter : c.switcherMenuExit
                  )}
                  onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget && !switcherOpen) {
                      setSwitcherRendered(false);
                    }
                  }}
                >
                  <div className={c.switcherSectionLabel}>Active Tracks</div>
                  {sortedTracks.active.map(renderSwitcherItem)}
                  {sortedTracks.retired.length > 0 && (
                    <>
                      <div className={c.switcherSectionLabel}>{PILLARS.RETIRED}</div>
                      {sortedTracks.retired.map(renderSwitcherItem)}
                    </>
                  )}
                </div>
              )}
            </div>

            <div className={c.headerActions}>
              <div className={c.viewToggle} role="tablist" aria-label="View mode">
                <button
                  type="button"
                  className={mergeClasses(c.viewBtn, viewMode === 'board' && c.viewBtnActive)}
                  onClick={() => setViewMode('board')}
                  role="tab"
                  aria-selected={viewMode === 'board'}
                  title="Tiered Progression Board"
                >
                  <Icons.Layers size={13} />
                  <span>Board</span>
                </button>
                <button
                  type="button"
                  className={mergeClasses(c.viewBtn, viewMode === 'list' && c.viewBtnActive)}
                  onClick={() => setViewMode('list')}
                  role="tab"
                  aria-selected={viewMode === 'list'}
                  title="Checklist View"
                >
                  <Icons.List size={13} />
                  <span>Checklist</span>
                </button>
              </div>

              {path.id !== 'retired-exams' && (
                <button
                  type="button"
                  className={mergeClasses(
                    c.trackBtn,
                    isPathTracked ? c.trackBtnTracked : c.trackBtnUntracked
                  )}
                  onClick={() => {
                    togglePathIgnored(path.id);
                    if (isPathTracked) {
                      addToast(`Removed ${path.shortName} from tracked learning`, 'info');
                    } else {
                      addToast(`Added ${path.shortName} to tracked learning`, 'success');
                    }
                  }}
                  title={
                    isPathTracked
                      ? 'Remove from My Tracked Learning'
                      : 'Track this entire path in My Learning'
                  }
                >
                  {isPathTracked ? (
                    <Icons.CheckCircle2 size={14} />
                  ) : (
                    <Icons.Plus size={14} />
                  )}
                  <span>{isPathTracked ? 'Tracked' : 'Track Path'}</span>
                </button>
              )}

              <ProgressRing
                percent={pathProgress.percent}
                size={34}
                strokeWidth={3}
                color={path.color}
              />
            </div>
          </div>

          {/* Intelligence Strip: Smart Next-Step & Remaining Budget */}
          {(recommendedNext || (remainingCost && remainingCost.count > 0)) && (
            <div className={c.intelligenceStrip}>
              {recommendedNext && (
                <button
                  type="button"
                  className={c.nextStepBanner}
                  onClick={() => {
                    if (recommendedNext.cert) {
                      handleSelectCert(recommendedNext.cert);
                    }
                  }}
                  disabled={!recommendedNext.cert}
                >
                  <span
                    className={mergeClasses(
                      c.nextStepIcon,
                      recommendedNext.type === 'mastered' && c.nextStepIconSuccess,
                      recommendedNext.type === 'renewal' && c.nextStepIconWarning
                    )}
                  >
                    {renderNextStepIcon()}
                  </span>
                  <span className={c.nextStepText}>
                    <span className={c.nextStepLabel}>{recommendedNext.label}:</span>
                    {recommendedNext.cert ? (
                      <>
                        <span className={mergeClasses(c.nextStepCode, 'next-step-code')}>
                          {recommendedNext.cert.examCode}
                        </span>
                        <span className={c.nextStepName}>{recommendedNext.cert.name}</span>
                      </>
                    ) : (
                      <span className={c.nextStepName}>
                        All active credentials in this track are completed
                      </span>
                    )}
                  </span>
                </button>
              )}

              <div className={c.nextStepActions}>
                {recommendedNext?.cert &&
                  getStatus(recommendedNext.cert.id) === CERT_STATUS.NOT_STARTED && (
                    <button
                      type="button"
                      className={c.startNextBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        setStatus(recommendedNext.cert.id, CERT_STATUS.IN_PROGRESS);
                        addToast(
                          `${recommendedNext.cert.examCode} marked as In Progress`,
                          'info'
                        );
                      }}
                    >
                      <Icons.Clock size={12} />
                      <span>Start {recommendedNext.cert.examCode}</span>
                    </button>
                  )}

                {remainingCost && remainingCost.count > 0 && (
                  <span
                    className={c.budgetPill}
                    title="Estimated cost of remaining exams in your selected currency"
                  >
                    <span>
                      {remainingCost.isTrackEstimate ? 'Est. track:' : 'Est. remaining:'}
                    </span>
                    <span className={c.budgetAmount}>{remainingCost.formatted}</span>
                    <span>
                      ({remainingCost.count}{' '}
                      {remainingCost.count === 1 ? 'exam' : 'exams'})
                    </span>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Lower Tier: Branch Wayfinding & Interactive Status Filters */}
          <div className={c.headerBottom}>
            {path.branches && path.branches.length > 0 ? (
              <div className={c.branchesBar}>
                <span className={c.branchesLabel}>
                  <Icons.GitBranch size={12} />
                  Focus:
                </span>
                <div className={c.branchesChips}>
                  <button
                    type="button"
                    className={mergeClasses(
                      c.branchChip,
                      selectedBranch === 'all' && c.branchChipActive
                    )}
                    onClick={() => setSelectedBranch('all')}
                  >
                    All
                  </button>
                  {path.branches.map((branch) => (
                    <button
                      key={branch.id}
                      type="button"
                      className={mergeClasses(
                        c.branchChip,
                        selectedBranch === branch.id && c.branchChipActive
                      )}
                      onClick={() =>
                        setSelectedBranch(
                          branch.id === selectedBranch ? 'all' : branch.id
                        )
                      }
                      title={branch.description}
                    >
                      {branch.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className={c.branchesPlaceholder} />
            )}

            <div className={c.headerStats}>
              <div className={c.headerCounts}>
                <button
                  type="button"
                  className={mergeClasses(
                    c.statPill,
                    statusFilter === 'completed' && c.statPillCompletedActive
                  )}
                  onClick={() =>
                    setStatusFilter(
                      statusFilter === 'completed' ? 'all' : 'completed'
                    )
                  }
                  title="Filter completed certifications"
                >
                  <Icons.CheckCircle2 size={12} />
                  <span>
                    <strong>{pathProgress.completed}</strong> Completed
                  </span>
                </button>
                <button
                  type="button"
                  className={mergeClasses(
                    c.statPill,
                    statusFilter === 'in_progress' && c.statPillInProgressActive
                  )}
                  onClick={() =>
                    setStatusFilter(
                      statusFilter === 'in_progress' ? 'all' : 'in_progress'
                    )
                  }
                  title="Filter active in-progress certifications"
                >
                  <Icons.Clock size={12} />
                  <span>
                    <strong>{pathProgress.inProgress}</strong> Active
                  </span>
                </button>
                <button
                  type="button"
                  className={mergeClasses(
                    c.statPill,
                    statusFilter === 'not_started' && c.statPillRemainingActive
                  )}
                  onClick={() =>
                    setStatusFilter(
                      statusFilter === 'not_started' ? 'all' : 'not_started'
                    )
                  }
                  title="Filter remaining certifications"
                >
                  <Icons.Circle size={12} />
                  <span>
                    <strong>
                      {Math.max(
                        0,
                        pathProgress.total -
                          pathProgress.completed -
                          pathProgress.inProgress
                      )}
                    </strong>{' '}
                    Remaining
                  </span>
                </button>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className={c.clearFiltersBtn}
                    onClick={handleClearFilters}
                  >
                    <Icons.X size={11} />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className={c.mainContent}>
        {viewMode === 'list' ? (
          <div key="list-view" className={c.viewFade}>
            <PathMapListView
              path={path}
              onSelectCert={handleSelectCert}
              selectedBranch={selectedBranch}
              statusFilter={statusFilter}
              onClearFilters={handleClearFilters}
            />
          </div>
        ) : (
          <div key="board-view" className={c.viewFade}>
            <TrackBoard
              path={path}
              onSelectCert={handleSelectCert}
              selectedBranch={selectedBranch}
              statusFilter={statusFilter}
              onClearFilters={handleClearFilters}
            />
          </div>
        )}
      </div>

      <Footer />

      <CertDetail
        cert={selectedCert}
        path={path}
        onSelectCert={handleSelectCert}
        onClose={() => handleSelectCert(null)}
      />
    </div>
  );
};

export default PathMap;
