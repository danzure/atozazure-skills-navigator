import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  makeStyles,
  shorthands,
  tokens,
  mergeClasses,
} from '@fluentui/react-components';
import {
  Certificate20Regular,
  CheckmarkCircle20Regular,
  Clock20Regular,
  Sparkle20Regular,
  ChevronRight16Regular,
  Warning16Regular,
  BookOpen16Regular,
  Add16Regular,
  ArrowTrending24Regular,
  Checkmark16Regular,
  Dismiss16Regular,
} from '@fluentui/react-icons';
import {
  certificationPaths,
  CERT_STATUS,
  PILLARS,
  getCertificationsRequiring,
} from '../../data/certificationPaths';
import { APPLIED_SKILL_STATUS, getAllAppliedSkills } from '../../data/appliedSkills';
import { useProgressContext } from '../../context/ProgressContext';
import { useToast } from '../../context/ToastContext';
import { MOTION_DURATION, MOTION_CURVE, getScrollBehavior } from '../../theme/motion';
import { formatDate, getBadgeUrl } from '../../utils/helpers';
import Badge from '../common/Badge';
import SEO from '../common/SEO';
import { IconMap as Icons } from '../common/IconMap';
import Footer from '../Layout/Footer';

const useStyles = makeStyles({
  page: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100%',
    width: '100%',
    alignItems: 'stretch',
  },
  dashboard: {
    maxWidth: '1440px',
    width: '100%',
    margin: '0 auto',
    ...shorthands.padding(tokens.spacingVerticalXXL, tokens.spacingHorizontalXL),
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXL,
    boxSizing: 'border-box',
  },
  srOnly: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    ...shorthands.padding(0),
    ...shorthands.margin('-1px'),
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    ...shorthands.borderWidth(0),
  },
  heroGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
  },
  hero: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXL,
    '@media (min-width: 1024px)': {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
  },
  heroMain: {
    flexGrow: 1,
  },
  title: {
    fontSize: tokens.fontSizeHero700,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground1,
    marginBottom: tokens.spacingVerticalS,
    letterSpacing: '-0.02em',
    lineHeight: tokens.lineHeightHero700,
  },
  subtitle: {
    fontSize: tokens.fontSizeBase400,
    color: tokens.colorNeutralForeground2,
    maxWidth: '620px',
    lineHeight: tokens.lineHeightBase400,
    marginTop: 0,
  },
  updateLinksRow: {
    marginTop: tokens.spacingVerticalL,
    display: 'flex',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalS,
  },
  updateBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    height: '32px',
    ...shorthands.padding(0, tokens.spacingHorizontalM),
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke1),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    textDecorationLine: 'none',
    boxShadow: tokens.shadow2,
    transitionProperty: 'background-color, border-color, box-shadow',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      ...shorthands.borderColor(tokens.colorNeutralStroke1Hover),
      boxShadow: tokens.shadow4,
    },
  },
  heroOverview: {
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke1),
    ...shorthands.borderRadius(tokens.borderRadiusXLarge),
    ...shorthands.padding(tokens.spacingVerticalL),
    boxShadow: tokens.shadow4,
    width: '100%',
    maxWidth: '480px',
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
    boxSizing: 'border-box',
    flexShrink: 0,
  },
  heroProgress: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  heroProgressHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroProgressLabel: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground2,
  },
  heroProgressPercent: {
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorBrandForeground1,
  },
  heroProgressTrack: {
    height: '8px',
    backgroundColor: tokens.colorNeutralBackground3,
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    overflow: 'hidden',
  },
  heroProgressFill: {
    height: '100%',
    backgroundColor: tokens.colorBrandBackground,
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    transitionProperty: 'width',
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
  },
  heroStatsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: tokens.spacingHorizontalS,
  },
  statMini: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalS),
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke2),
    boxSizing: 'border-box',
  },
  statMiniClickable: {
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      ...shorthands.borderColor(tokens.colorBrandStroke1),
    },
  },
  statMiniIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: tokens.colorBrandForeground1,
  },
  statMiniInfo: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    minWidth: 0,
  },
  statMiniValue: {
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground1,
    lineHeight: 1.2,
  },
  statMiniLabel: {
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
    whiteSpace: 'nowrap',
  },
  actionCenter: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: tokens.spacingHorizontalL,
    '@media (min-width: 768px)': {
      gridTemplateColumns: 'repeat(2, 1fr)',
    },
  },
  activityPanel: {
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke1),
    ...shorthands.borderRadius(tokens.borderRadiusLarge),
    ...shorthands.padding(tokens.spacingVerticalL),
    boxShadow: tokens.shadow2,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  activityPanelWarning: {
    ...shorthands.borderColor(tokens.colorPaletteDarkOrangeBorder1),
    backgroundColor: tokens.colorPaletteDarkOrangeBackground1,
  },
  activityTitle: {
    margin: 0,
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  activityCount: {
    marginLeft: 'auto',
    fontSize: tokens.fontSizeBase100,
    ...shorthands.padding('2px', tokens.spacingHorizontalS),
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground2,
    fontWeight: tokens.fontWeightBold,
  },
  activityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  activityItem: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      ...shorthands.borderColor(tokens.colorBrandStroke1),
      transform: 'translateX(2px)',
    },
  },
  activityItemIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: tokens.colorBrandForeground1,
  },
  activityItemContent: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    minWidth: 0,
  },
  activityItemName: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightMedium,
    color: tokens.colorNeutralForeground1,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  activityItemCode: {
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    color: tokens.colorNeutralForeground3,
    fontFamily: tokens.fontFamilyMonospace,
  },
  sectionWrap: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  sectionHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
  },
  sectionTitle: {
    margin: 0,
    fontSize: tokens.fontSizeBase500,
    lineHeight: tokens.lineHeightBase500,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground1,
  },
  sectionDesc: {
    margin: 0,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
    color: tokens.colorNeutralForeground2,
  },
  pathsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: tokens.spacingHorizontalL,
    '@media (min-width: 1200px)': {
      gridTemplateColumns: 'repeat(4, 1fr)',
    },
  },
  pathCard: {
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusLarge),
    ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalL),
    boxShadow: tokens.shadow2,
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: '230px',
    boxSizing: 'border-box',
    transitionProperty: 'transform, box-shadow, border-color, background-color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    position: 'relative',
    overflow: 'hidden',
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
    ':hover': {
      boxShadow: tokens.shadow8,
      transform: 'translateY(-3px)',
      ...shorthands.borderColor('color-mix(in srgb, var(--card-accent, var(--colorBrandStroke1)) 40%, var(--colorNeutralStroke1))'),
    },
    '&:hover .path-card-accent': {
      height: '5px',
      opacity: 1,
    },
    '&:hover .path-card-icon': {
      transform: 'scale(1.06)',
      ...shorthands.borderColor('color-mix(in srgb, var(--card-accent, var(--colorBrandStroke1)) 45%, transparent)'),
    },
    '&:hover .path-card-chevron': {
      transform: 'translateX(4px)',
    },
    ':active': {
      transform: 'scale(0.99)',
    },
    ':focus-visible': {
      outlineWidth: '2px',
      outlineStyle: 'solid',
      outlineColor: tokens.colorStrokeFocus2,
      outlineOffset: '2px',
    },
  },
  pathCardIgnored: {
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.borderColor(tokens.colorNeutralStroke2),
  },
  pathCardAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '3px',
    backgroundColor: 'var(--card-accent, var(--colorBrandBackground))',
    opacity: 0.9,
    transitionProperty: 'height, opacity',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
  },
  pathCardMetaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  pathCardBadges: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  pathCodeChip: {
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightSemibold,
    fontFamily: tokens.fontFamilyMonospace,
    color: tokens.colorNeutralForeground3,
    backgroundColor: tokens.colorNeutralBackground3,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke3),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    ...shorthands.padding('1px', '6px'),
    letterSpacing: '0.04em',
  },
  pathTrackBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXXS,
    height: '24px',
    ...shorthands.padding(0, tokens.spacingHorizontalS),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke2),
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    fontWeight: tokens.fontWeightSemibold,
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    ':hover': {
      backgroundColor: tokens.colorBrandBackground2,
      color: tokens.colorBrandForeground1,
      ...shorthands.borderColor(tokens.colorBrandStroke2),
      transform: 'scale(1.02)',
    },
    ':active': {
      transform: 'scale(0.96)',
    },
  },
  pathTrackedBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXXS,
    height: '24px',
    ...shorthands.padding(0, tokens.spacingHorizontalS),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    ...shorthands.border(tokens.strokeWidthThin, 'solid', 'color-mix(in srgb, var(--card-accent, var(--colorBrandStroke1)) 35%, transparent)'),
    backgroundColor: 'color-mix(in srgb, var(--card-accent, var(--colorBrandBackground2)) 10%, var(--colorNeutralBackground1))',
    color: tokens.colorNeutralForeground1,
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    fontWeight: tokens.fontWeightSemibold,
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    ':hover': {
      backgroundColor: tokens.colorPaletteDarkOrangeBackground1,
      ...shorthands.borderColor(tokens.colorPaletteDarkOrangeBorder1),
      color: tokens.colorPaletteDarkOrangeForeground1,
      transform: 'scale(1.02)',
    },
    ':active': {
      transform: 'scale(0.96)',
    },
  },
  pathIdentityRow: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    marginTop: tokens.spacingVerticalS,
  },
  pathIconContainer: {
    width: '42px',
    height: '42px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    backgroundColor: 'color-mix(in srgb, var(--card-accent, var(--colorBrandBackground)) 10%, var(--colorNeutralBackground2))',
    ...shorthands.border(tokens.strokeWidthThin, 'solid', 'color-mix(in srgb, var(--card-accent, var(--colorBrandStroke1)) 22%, transparent)'),
    color: 'var(--card-accent, var(--colorBrandForeground1))',
    flexShrink: 0,
    transitionProperty: 'transform, border-color, background-color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
  },
  pathTitleGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
    flexGrow: 1,
    minWidth: 0,
  },
  pathName: {
    margin: 0,
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground1,
    lineHeight: tokens.lineHeightBase400,
  },
  pathMetaSubtitle: {
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    color: tokens.colorNeutralForeground3,
  },
  pathCardBody: {
    marginTop: tokens.spacingVerticalM,
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  pathDesc: {
    margin: 0,
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground2,
    lineHeight: tokens.lineHeightBase300,
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  pathCardFooter: {
    marginTop: 'auto',
    paddingTop: tokens.spacingVerticalM,
    borderTopWidth: tokens.strokeWidthThin,
    borderTopStyle: 'solid',
    borderTopColor: tokens.colorNeutralStroke3,
  },
  pathProgressSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
  },
  pathProgressStats: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
  },
  pathProgressText: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground2,
  },
  pathProgressCounts: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  pathProgCompleted: {
    color: tokens.colorPaletteGreenForeground1,
    fontWeight: tokens.fontWeightSemibold,
  },
  pathProgInProgress: {
    color: tokens.colorPaletteDarkOrangeForeground1,
    fontWeight: tokens.fontWeightSemibold,
  },
  pathProgressContainer: {
    height: '4px',
    backgroundColor: tokens.colorNeutralBackground3,
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    overflow: 'hidden',
    marginTop: '4px',
  },
  pathProgressFill: {
    height: '100%',
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    transitionProperty: 'width',
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
  },
  pathExploreAffordance: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    color: tokens.colorBrandForeground1,
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    fontWeight: tokens.fontWeightSemibold,
  },
  pathExploreLabel: {
    display: 'flex',
    alignItems: 'center',
  },
  pathExploreChevron: {
    color: tokens.colorBrandForeground1,
    transitionProperty: 'transform',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    ...shorthands.padding(tokens.spacingVerticalXXL, tokens.spacingHorizontalL),
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border(tokens.strokeWidthThin, 'dashed', tokens.colorNeutralStroke1),
    ...shorthands.borderRadius(tokens.borderRadiusLarge),
    textAlign: 'center',
    color: tokens.colorNeutralForeground3,
    gap: tokens.spacingVerticalS,
  },
  catalogGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  statMiniActive: {
    backgroundColor: tokens.colorBrandBackground2,
    ...shorthands.borderColor(tokens.colorBrandStroke1),
  },
  quickActions: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    flexShrink: 0,
  },
  quickActionBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingHorizontalXXS,
    height: '24px',
    ...shorthands.padding(0, tokens.spacingHorizontalS),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke1),
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    fontSize: tokens.fontSizeBase100,
    fontWeight: tokens.fontWeightSemibold,
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    ':hover': {
      backgroundColor: tokens.colorBrandBackground2,
      color: tokens.colorBrandForeground1,
      ...shorthands.borderColor(tokens.colorBrandStroke1),
    },
  },
  quickActionBtnSuccess: {
    ':hover': {
      backgroundColor: tokens.colorPaletteGreenBackground1,
      color: tokens.colorPaletteGreenForeground1,
      ...shorthands.borderColor(tokens.colorPaletteGreenBorder1),
    },
  },
  quickActionBtnIcon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    ...shorthands.padding(0),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    ...shorthands.border(tokens.strokeWidthThin, 'solid', 'transparent'),
    backgroundColor: 'transparent',
    color: tokens.colorNeutralForeground3,
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    ':hover': {
      backgroundColor: tokens.colorPaletteRedBackground1,
      color: tokens.colorPaletteRedForeground1,
      ...shorthands.borderColor(tokens.colorPaletteRedBorder1),
    },
  },
  earnedCollapse: {
    display: 'grid',
    gridTemplateRows: '0fr',
    opacity: 0,
    transitionProperty: 'grid-template-rows, opacity',
    transitionDuration: MOTION_DURATION.gentle,
    transitionTimingFunction: MOTION_CURVE.standard,
    pointerEvents: 'none',
  },
  earnedCollapseOpen: {
    gridTemplateRows: '1fr',
    opacity: 1,
    pointerEvents: 'auto',
  },
  earnedCollapseInner: {
    overflow: 'hidden',
    minHeight: 0,
  },
  earnedPanel: {
    marginTop: tokens.spacingVerticalXL,
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke1),
    ...shorthands.borderRadius(tokens.borderRadiusLarge),
    ...shorthands.padding(tokens.spacingVerticalL),
    boxShadow: tokens.shadow4,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  earnedHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalM,
  },
  earnedGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: tokens.spacingHorizontalM,
  },
  earnedBadgeImg: {
    width: '28px',
    height: '28px',
    objectFit: 'contain',
    flexShrink: 0,
  },
});

/**
 * Dashboard Component
 *
 * Provides an overview of the user's certification tracking progress.
 * Displays total statistics, an action center for active/expiring certs,
 * tracked paths, and an explore catalog for untracked paths.
 * Built with @fluentui/react-components and makeStyles.
 */
export default function Dashboard() {
  const styles = useStyles();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [showEarnedCerts, setShowEarnedCerts] = useState(false);

  const {
    getOverallProgress,
    getPathProgress,
    getCustomPlaylistProgress,
    getStatus,
    setStatus,
    togglePathIgnored,
    isPathIgnored,
    toggleCertIgnored,
    isCertIgnored,
    customPlaylist,
    completionDates,
    getAppliedSkillStatus,
    setAppliedSkillStatus,
    getAppliedSkillsProgress,
  } = useProgressContext();

  const overall = useMemo(() => getOverallProgress(), [getOverallProgress]);
  const customProg = useMemo(
    () => getCustomPlaylistProgress(),
    [getCustomPlaylistProgress]
  );
  const appliedSkillsStats = useMemo(
    () => getAppliedSkillsProgress(),
    [getAppliedSkillsProgress]
  );

  const { inProgressCerts, needsRenewalCerts, completedCerts } = useMemo(() => {
    const inProgress = [];
    const needsRenewal = [];
    const completed = [];
    const seenInProgress = new Set();
    const seenRenewal = new Set();
    const seenCompleted = new Set();

    certificationPaths.forEach((path) => {
      path.certifications.forEach((cert) => {
        const stat = getStatus(cert.id);
        if (stat === CERT_STATUS.IN_PROGRESS && !seenInProgress.has(cert.id)) {
          inProgress.push({
            ...cert,
            pathName: path.shortName,
            pathColor: path.color,
            pathId: path.id,
          });
          seenInProgress.add(cert.id);
        } else if (
          stat === CERT_STATUS.NEEDS_RENEWAL &&
          !seenRenewal.has(cert.id)
        ) {
          const item = {
            ...cert,
            pathName: path.shortName,
            pathColor: path.color,
            pathId: path.id,
            status: stat,
          };
          needsRenewal.push(item);
          seenRenewal.add(cert.id);
          if (!seenCompleted.has(cert.id)) {
            completed.push(item);
            seenCompleted.add(cert.id);
          }
        } else if (
          stat === CERT_STATUS.COMPLETED &&
          !seenCompleted.has(cert.id)
        ) {
          completed.push({
            ...cert,
            pathName: path.shortName,
            pathColor: path.color,
            pathId: path.id,
            status: stat,
          });
          seenCompleted.add(cert.id);
        }
      });
    });

    completed.sort((a, b) => (a.examCode || a.id).localeCompare(b.examCode || b.id));

    return {
      inProgressCerts: inProgress,
      needsRenewalCerts: needsRenewal,
      completedCerts: completed,
    };
  }, [getStatus]);

  const inProgressSkills = useMemo(() => {
    return getAllAppliedSkills().filter(
      (s) => getAppliedSkillStatus(s.id) === APPLIED_SKILL_STATUS.IN_PROGRESS
    );
  }, [getAppliedSkillStatus]);

  const trackedPaths = useMemo(
    () => certificationPaths.filter((p) => !isPathIgnored(p.id)),
    [isPathIgnored]
  );
  const ignoredPaths = useMemo(
    () => certificationPaths.filter((p) => isPathIgnored(p.id)),
    [isPathIgnored]
  );

  // Planned Individual Exams: strictly unstarted exams explicitly bookmarked outside of tracked paths
  // (In-progress exams live in Action Center -> Continue Learning; Passed exams live in Earned Certifications)
  const individuallyTrackedCerts = useMemo(() => {
    const certs = [];
    const seen = new Set();

    const certsInTrackedPaths = new Set();
    certificationPaths.forEach((path) => {
      if (!isPathIgnored(path.id)) {
        path.certifications.forEach((c) => certsInTrackedPaths.add(c.id));
      }
    });

    certificationPaths.forEach((path) => {
      path.certifications.forEach((cert) => {
        const stat = getStatus(cert.id);

        // Only unstarted (pending/planned) exams appear in Planned Individual Exams
        if (stat !== CERT_STATUS.NOT_STARTED) return;

        const isBookmarked = !isCertIgnored(cert.id, path.id);

        if (
          isBookmarked &&
          !certsInTrackedPaths.has(cert.id) &&
          !seen.has(cert.id)
        ) {
          certs.push({
            ...cert,
            pathName: path.shortName,
            pathColor: path.color,
            pathId: path.id,
          });
          seen.add(cert.id);
        }
      });
    });
    return certs;
  }, [isPathIgnored, isCertIgnored, getStatus]);

  const handleQuickPassCert = (cert, e) => {
    e.stopPropagation();
    setStatus(cert.id, CERT_STATUS.COMPLETED);

    const prerequisiteFor = getCertificationsRequiring(cert.id);
    if (prerequisiteFor?.length > 0) {
      const nextCert = prerequisiteFor.find(
        (c) => getStatus(c.id) === CERT_STATUS.NOT_STARTED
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
  };

  const handleQuickStartCert = (cert, e) => {
    e.stopPropagation();
    setStatus(cert.id, CERT_STATUS.IN_PROGRESS);
    addToast(`${cert.examCode} moved to Continue Learning`, 'info');
  };

  const handleQuickUntrackCert = (cert, e) => {
    e.stopPropagation();
    toggleCertIgnored(cert.id, cert.pathId);
    addToast(`${cert.examCode} removed from Planned Exams`, 'info');
  };

  const handleQuickCompleteSkill = (skill, e) => {
    e.stopPropagation();
    setAppliedSkillStatus(skill.id, APPLIED_SKILL_STATUS.COMPLETED);
    addToast(`Applied Skill marked as Completed`, 'success');
  };

  const activeIgnoredPaths = useMemo(
    () =>
      [...ignoredPaths.filter((p) => p.pillar !== PILLARS.RETIRED)].sort(
        (a, b) =>
          (a.shortName || a.name).localeCompare(b.shortName || b.name)
      ),
    [ignoredPaths]
  );
  const retiredIgnoredPaths = useMemo(
    () =>
      [...ignoredPaths.filter((p) => p.pillar === PILLARS.RETIRED)].sort(
        (a, b) =>
          (a.shortName || a.name).localeCompare(b.shortName || b.name)
      ),
    [ignoredPaths]
  );

  const renderPathCard = (path, isIgnored, index = 0) => {
    const prog = getPathProgress(path.id);
    const Icon = Icons[path.icon] || Icons.Circle;
    const branches = path.branches || [];

    return (
      <div
        key={path.id}
        className={mergeClasses(
          styles.pathCard,
          isIgnored && styles.pathCardIgnored
        )}
        onClick={() => navigate(`/path/${path.id}`)}
        role="button"
        tabIndex={0}
        aria-label={`Open ${path.shortName} certification roadmap`}
        onKeyDown={(e) => {
          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            navigate(`/path/${path.id}`);
          }
        }}
        id={`dashboard-path-${path.id}`}
        style={{
          '--card-accent': path.color,
          '--card-glow': path.glowColor || 'var(--colorBrandBackground2)',
          animationDelay: `${Math.min(index, 7) * 30}ms`,
        }}
      >
        {/* Top Accent Strip */}
        <div className={mergeClasses(styles.pathCardAccentBar, 'path-card-accent')} />

        {/* Card Header Meta Row */}
        <div className={styles.pathCardMetaRow}>
          <div className={styles.pathCardBadges}>
            <Badge color={path.color} small>
              {path.pillar}
            </Badge>
            {path.code && (
              <span className={styles.pathCodeChip}>
                {path.code}
              </span>
            )}
          </div>

          {path.id !== 'retired-exams' && (
            <button
              type="button"
              className={isIgnored ? styles.pathTrackBtn : styles.pathTrackedBtn}
              onClick={(e) => {
                e.stopPropagation();
                togglePathIgnored(path.id);
              }}
              title={
                isIgnored
                  ? `Track ${path.shortName} in My Learning`
                  : `Remove ${path.shortName} from My Learning`
              }
              aria-label={
                isIgnored
                  ? `Track ${path.shortName}`
                  : `Remove ${path.shortName} from tracked learning`
              }
            >
              {isIgnored ? (
                <>
                  <Add16Regular />
                  <span>Track</span>
                </>
              ) : (
                <>
                  <Checkmark16Regular style={{ color: tokens.colorPaletteGreenForeground1 }} />
                  <span>Tracked</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Card Identity: Branded Icon + Title + Subtitle */}
        <div className={styles.pathIdentityRow}>
          <div className={mergeClasses(styles.pathIconContainer, 'path-card-icon')}>
            <Icon size={24} />
          </div>
          <div className={styles.pathTitleGroup}>
            <h2 className={styles.pathName}>{path.shortName}</h2>
            <div className={styles.pathMetaSubtitle}>
              {path.id === 'retired-exams' ? (
                <span>{prog.total} archived certifications</span>
              ) : (
                <span>
                  {prog.total} certifications
                  {branches.length > 0 && ` • ${branches.length} specializations`}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Card Body: Reworked Description */}
        <div className={styles.pathCardBody}>
          <p className={styles.pathDesc}>{path.description}</p>
        </div>

        {/* Card Footer: Progress (Tracked) OR Roadmap link (Untracked) */}
        <div className={styles.pathCardFooter}>
          {!isIgnored && path.id !== 'retired-exams' ? (
            <div className={styles.pathProgressSection}>
              <div className={styles.pathProgressStats}>
                <span className={styles.pathProgressText}>
                  {prog.percent}% complete
                </span>
                <div className={styles.pathProgressCounts}>
                  {prog.completed > 0 && (
                    <span className={styles.pathProgCompleted} title="Completed">
                      ✓ {prog.completed}
                    </span>
                  )}
                  {prog.inProgress > 0 && (
                    <span className={styles.pathProgInProgress} title="In Progress">
                      ◐ {prog.inProgress}
                    </span>
                  )}
                </div>
              </div>
              <div className={styles.pathProgressContainer}>
                <div
                  className={styles.pathProgressFill}
                  style={{
                    width: `${prog.percent}%`,
                    backgroundColor: path.color,
                  }}
                />
              </div>
            </div>
          ) : (
            <div className={styles.pathExploreAffordance}>
              <span className={styles.pathExploreLabel}>
                {path.id === 'retired-exams' ? 'View Archived Exams' : 'Explore Metro Roadmap'}
              </span>
              <ChevronRight16Regular className={mergeClasses(styles.pathExploreChevron, 'path-card-chevron')} />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.dashboard} id="dashboard">
      <SEO
        title="Microsoft Skills Navigator & Certification Roadmap | atozazure"
        description="Interactive Microsoft Skills Navigator: visualize certification prerequisites on an interactive metro map, plan role-based career pathways, track exam completion dates, and manage annual renewals across 11 technology tracks."
        canonical="https://skills.atozazure.com/"
      />

      {/* Hero Overview Panel & Collapsible Earned Shelf */}
      <div className={styles.heroGroup}>
      <div className={styles.hero}>
        <div className={styles.heroMain}>
          <h1 className={styles.title}>
            Microsoft Skills Navigator & Certification Roadmap
          </h1>
          <p className={styles.subtitle}>
            Your interactive guide to the Microsoft certification ecosystem.
            Visualize prerequisite paths on a metro-style map, build role-tailored
            career journeys, track exam completions and annual renewals, and
            budget with real-time exam pricing across {certificationPaths.length}{' '}
            technology paths.
          </p>
          <div className={styles.updateLinksRow}>
            <a
              href="https://techcommunity.microsoft.com/category/skills-hub/blog/skills-hub-blog"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.updateBtn}
            >
              <Icons.Microsoft size={16} />
              Skills & Certifications Updates
            </a>
            <a
              href="https://arch-center.azureedge.net/Credentials/Certification-Poster_en-us.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.updateBtn}
            >
              <Icons.Microsoft size={16} />
              Official Certification Poster
            </a>
            <a
              href="https://arch-center.azureedge.net/Credentials/microsoft-applied-skills-poster.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.updateBtn}
            >
              <Icons.AppliedSkills size={16} />
              Official Applied Skills Poster
            </a>
          </div>
        </div>

        <div className={styles.heroOverview}>
          <div className={styles.heroProgress}>
            <div className={styles.heroProgressHeader}>
              <span className={styles.heroProgressLabel}>Overall Progress</span>
              <span className={styles.heroProgressPercent}>
                {overall.percent}%
              </span>
            </div>
            <div className={styles.heroProgressTrack}>
              <div
                className={styles.heroProgressFill}
                style={{ width: `${overall.percent}%` }}
              />
            </div>
          </div>

          <div className={styles.heroStatsRow}>
            <div
              className={mergeClasses(
                styles.statMini,
                styles.statMiniClickable
              )}
              onClick={() =>
                document
                  .getElementById('my-tracked-learning')
                  ?.scrollIntoView({ behavior: getScrollBehavior() })
              }
              title="View Tracked Learning"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  document
                    .getElementById('my-tracked-learning')
                    ?.scrollIntoView({ behavior: getScrollBehavior() });
                }
              }}
            >
              <div className={styles.statMiniIcon}>
                <Certificate20Regular />
              </div>
              <div className={styles.statMiniInfo}>
                <span className={styles.statMiniValue}>{overall.total}</span>
                <span className={styles.statMiniLabel}>Total Exams</span>
              </div>
            </div>

            <div
              className={mergeClasses(
                styles.statMini,
                completedCerts.length > 0 && styles.statMiniClickable,
                showEarnedCerts && styles.statMiniActive
              )}
              onClick={() => {
                if (completedCerts.length > 0) {
                  setShowEarnedCerts((prev) => !prev);
                }
              }}
              title={
                completedCerts.length > 0
                  ? showEarnedCerts
                    ? 'Hide Earned Certifications'
                    : 'View Earned Certifications'
                  : 'No completed certifications yet'
              }
              role={completedCerts.length > 0 ? 'button' : undefined}
              tabIndex={completedCerts.length > 0 ? 0 : undefined}
              onKeyDown={(e) => {
                if (
                  completedCerts.length > 0 &&
                  (e.key === 'Enter' || e.key === ' ')
                ) {
                  e.preventDefault();
                  setShowEarnedCerts((prev) => !prev);
                }
              }}
            >
              <div className={styles.statMiniIcon}>
                <CheckmarkCircle20Regular />
              </div>
              <div className={styles.statMiniInfo}>
                <span className={styles.statMiniValue}>{overall.completed}</span>
                <span className={styles.statMiniLabel}>Completed</span>
              </div>
              {completedCerts.length > 0 && (
                <ChevronRight16Regular
                  style={{
                    color: tokens.colorNeutralForeground3,
                    transform: showEarnedCerts ? 'rotate(90deg)' : 'none',
                    transition: 'transform 150ms ease',
                  }}
                />
              )}
            </div>

            <div
              className={mergeClasses(
                styles.statMini,
                (overall.inProgress > 0 || inProgressSkills.length > 0) &&
                  styles.statMiniClickable
              )}
              onClick={() => {
                if (overall.inProgress > 0 || inProgressSkills.length > 0) {
                  document
                    .getElementById('action-center')
                    ?.scrollIntoView({ behavior: getScrollBehavior() });
                }
              }}
              title={
                overall.inProgress > 0 || inProgressSkills.length > 0
                  ? 'Jump to Continue Learning'
                  : 'No exams or labs currently in progress'
              }
              role={
                overall.inProgress > 0 || inProgressSkills.length > 0
                  ? 'button'
                  : undefined
              }
              tabIndex={
                overall.inProgress > 0 || inProgressSkills.length > 0
                  ? 0
                  : undefined
              }
              onKeyDown={(e) => {
                if (
                  (overall.inProgress > 0 || inProgressSkills.length > 0) &&
                  (e.key === 'Enter' || e.key === ' ')
                ) {
                  e.preventDefault();
                  document
                    .getElementById('action-center')
                    ?.scrollIntoView({ behavior: getScrollBehavior() });
                }
              }}
            >
              <div className={styles.statMiniIcon}>
                <Clock20Regular />
              </div>
              <div className={styles.statMiniInfo}>
                <span className={styles.statMiniValue}>
                  {overall.inProgress + inProgressSkills.length}
                </span>
                <span className={styles.statMiniLabel}>In Progress</span>
              </div>
            </div>

            <div
              className={mergeClasses(
                styles.statMini,
                styles.statMiniClickable
              )}
              onClick={() => navigate('/applied-skills')}
              title="Open Applied Skills Hub"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/applied-skills');
                }
              }}
            >
              <div className={styles.statMiniIcon}>
                <Sparkle20Regular />
              </div>
              <div className={styles.statMiniInfo}>
                <span className={styles.statMiniValue}>
                  {appliedSkillsStats.completed}/{appliedSkillsStats.total}
                </span>
                <span className={styles.statMiniLabel}>Applied Skills</span>
              </div>
              <ChevronRight16Regular style={{ color: tokens.colorNeutralForeground3 }} />
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Earned Certifications Shelf */}
      {completedCerts.length > 0 && (
        <div
          className={mergeClasses(
            styles.earnedCollapse,
            showEarnedCerts && styles.earnedCollapseOpen
          )}
          aria-hidden={!showEarnedCerts}
          inert={!showEarnedCerts}
        >
          <div className={styles.earnedCollapseInner}>
            <div className={styles.earnedPanel}>
              <div className={styles.earnedHeader}>
                <h2 className={styles.activityTitle} style={{ margin: 0 }}>
                  <CheckmarkCircle20Regular
                    style={{ color: tokens.colorPaletteGreenForeground1 }}
                  />
                  My Earned Certifications
                  <span className={styles.activityCount}>
                    {completedCerts.length}
                  </span>
                </h2>
                <button
                  type="button"
                  className={styles.quickActionBtn}
                  onClick={() => setShowEarnedCerts(false)}
                >
                  Hide
                </button>
              </div>
              <div className={styles.earnedGrid}>
                {completedCerts.map((cert) => {
                  const badgeUrl = getBadgeUrl(cert.level, cert.id);
                  const completedDate = completionDates[cert.id];
                  return (
                    <div
                      key={cert.id}
                      className={styles.activityItem}
                      onClick={() => navigate(`/path/${cert.pathId}?cert=${cert.id}`)}
                    >
                      {badgeUrl ? (
                        <img
                          src={badgeUrl}
                          alt={`${cert.examCode} badge`}
                          className={styles.earnedBadgeImg}
                          loading="lazy"
                        />
                      ) : (
                        <div className={styles.activityItemIcon}>
                          <Certificate20Regular />
                        </div>
                      )}
                      <div className={styles.activityItemContent}>
                        <span className={styles.activityItemName}>
                          {cert.name}
                        </span>
                        <span className={styles.activityItemCode}>
                          {cert.examCode}
                          {completedDate ? ` • Passed ${formatDate(completedDate)}` : ''}
                        </span>
                      </div>
                      <Badge color={cert.pathColor} small>
                        {cert.pathName}
                      </Badge>
                      <ChevronRight16Regular />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
      </div>

      {/* Action Center */}
      {(inProgressCerts.length > 0 ||
        inProgressSkills.length > 0 ||
        needsRenewalCerts.length > 0) && (
        <div className={styles.actionCenter} id="action-center">
          {needsRenewalCerts.length > 0 && (
            <div
              className={mergeClasses(
                styles.activityPanel,
                styles.activityPanelWarning
              )}
            >
              <h2 className={styles.activityTitle}>
                <Warning16Regular />
                Needs Renewal
                <span className={styles.activityCount}>
                  {needsRenewalCerts.length}
                </span>
              </h2>
              <div className={styles.activityList}>
                {needsRenewalCerts.map((cert) => (
                  <div
                    key={cert.id}
                    className={styles.activityItem}
                    onClick={() => navigate(`/path/${cert.pathId}?cert=${cert.id}`)}
                  >
                    <div className={styles.activityItemIcon}>
                      <Warning16Regular />
                    </div>
                    <div className={styles.activityItemContent}>
                      <span className={styles.activityItemName}>
                        {cert.name}
                      </span>
                      <span className={styles.activityItemCode}>
                        {cert.examCode}
                      </span>
                    </div>
                    <Badge color={cert.pathColor} small>
                      {cert.pathName}
                    </Badge>
                    <div className={styles.quickActions}>
                      <button
                        type="button"
                        className={mergeClasses(
                          styles.quickActionBtn,
                          styles.quickActionBtnSuccess
                        )}
                        onClick={(e) => handleQuickPassCert(cert, e)}
                        title={`Mark ${cert.examCode} as Renewed`}
                      >
                        <Checkmark16Regular />
                        <span>Renew</span>
                      </button>
                    </div>
                    <ChevronRight16Regular />
                  </div>
                ))}
              </div>
            </div>
          )}

          {(inProgressCerts.length > 0 || inProgressSkills.length > 0) && (
            <div className={styles.activityPanel}>
              <h2 className={styles.activityTitle}>
                <Clock20Regular />
                Continue Learning
                <span className={styles.activityCount}>
                  {inProgressCerts.length + inProgressSkills.length}
                </span>
              </h2>
              <div className={styles.activityList}>
                {inProgressCerts.map((cert) => (
                  <div
                    key={cert.id}
                    className={styles.activityItem}
                    onClick={() => navigate(`/path/${cert.pathId}?cert=${cert.id}`)}
                  >
                    <div className={styles.activityItemIcon}>
                      <BookOpen16Regular />
                    </div>
                    <div className={styles.activityItemContent}>
                      <span className={styles.activityItemName}>
                        {cert.name}
                      </span>
                      <span className={styles.activityItemCode}>
                        {cert.examCode}
                      </span>
                    </div>
                    <Badge color={cert.pathColor} small>
                      {cert.pathName}
                    </Badge>
                    <div className={styles.quickActions}>
                      <button
                        type="button"
                        className={mergeClasses(
                          styles.quickActionBtn,
                          styles.quickActionBtnSuccess
                        )}
                        onClick={(e) => handleQuickPassCert(cert, e)}
                        title={`Mark ${cert.examCode} as Passed`}
                      >
                        <Checkmark16Regular />
                        <span>Passed</span>
                      </button>
                    </div>
                    <ChevronRight16Regular />
                  </div>
                ))}
                {inProgressSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className={styles.activityItem}
                    onClick={() => navigate('/applied-skills')}
                  >
                    <div className={styles.activityItemIcon}>
                      <Sparkle20Regular />
                    </div>
                    <div className={styles.activityItemContent}>
                      <span className={styles.activityItemName}>
                        {skill.title}
                      </span>
                      <span className={styles.activityItemCode}>
                        Applied Skill • {skill.duration}
                      </span>
                    </div>
                    <Badge variant="technical" small>
                      {skill.pillar}
                    </Badge>
                    <div className={styles.quickActions}>
                      <button
                        type="button"
                        className={mergeClasses(
                          styles.quickActionBtn,
                          styles.quickActionBtnSuccess
                        )}
                        onClick={(e) => handleQuickCompleteSkill(skill, e)}
                        title="Mark Applied Skill as Completed"
                      >
                        <Checkmark16Regular />
                        <span>Done</span>
                      </button>
                    </div>
                    <ChevronRight16Regular />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* My Tracked Learning */}
      <div className={styles.sectionWrap} id="my-tracked-learning">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>My Tracked Learning</h2>
        </div>

        {trackedPaths.length === 0 &&
        individuallyTrackedCerts.length === 0 &&
        (!customPlaylist || customPlaylist.length === 0) ? (
          <div className={styles.emptyState}>
            <ArrowTrending24Regular />
            <p style={{ margin: 0 }}>
              You aren't tracking any paths or individual exams yet. Explore the
              catalog below to start your journey.
            </p>
          </div>
        ) : (
          <>
            {(trackedPaths.length > 0 ||
              (customPlaylist && customPlaylist.length > 0)) && (
              <div className={styles.pathsGrid}>
                {customPlaylist && customPlaylist.length > 0 && (
                  <div
                    className={styles.pathCard}
                    onClick={() => navigate('/career-paths?role=custom')}
                    role="button"
                    tabIndex={0}
                    aria-label="Open Custom Career roadmap"
                    onKeyDown={(e) => {
                      if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        navigate('/career-paths?role=custom');
                      }
                    }}
                    style={{
                      '--card-accent': 'var(--colorBrandForeground1)',
                      '--card-glow': 'var(--glow-azure)',
                    }}
                  >
                    <div className={mergeClasses(styles.pathCardAccentBar, 'path-card-accent')} />
                    <div className={styles.pathCardMetaRow}>
                      <div className={styles.pathCardBadges}>
                        <Badge color="var(--colorBrandForeground1)" small>
                          Custom Track
                        </Badge>
                        <span className={styles.pathCodeChip}>CUSTOM</span>
                      </div>
                    </div>

                    <div className={styles.pathIdentityRow}>
                      <div className={mergeClasses(styles.pathIconContainer, 'path-card-icon')}>
                        <Icons.SettingsColor size={24} />
                      </div>
                      <div className={styles.pathTitleGroup}>
                        <h2 className={styles.pathName}>Your Custom Career</h2>
                        <div className={styles.pathMetaSubtitle}>
                          <span>{customPlaylist.length} certifications in roadmap</span>
                        </div>
                      </div>
                    </div>

                    <div className={styles.pathCardBody}>
                      <p className={styles.pathDesc}>
                        A personalized playlist of {customPlaylist.length} certifications
                        tailored to your unique career goals and sequence.
                      </p>
                    </div>

                    <div className={styles.pathCardFooter}>
                      <div className={styles.pathProgressSection}>
                        <div className={styles.pathProgressStats}>
                          <span className={styles.pathProgressText}>
                            {customProg.percent}% complete
                          </span>
                          <div className={styles.pathProgressCounts}>
                            {customProg.completed > 0 && (
                              <span
                                className={styles.pathProgCompleted}
                                title="Completed"
                              >
                                ✓ {customProg.completed}
                              </span>
                            )}
                            {customProg.inProgress > 0 && (
                              <span
                                className={styles.pathProgInProgress}
                                title="In Progress"
                              >
                                ◐ {customProg.inProgress}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className={styles.pathProgressContainer}>
                          <div
                            className={styles.pathProgressFill}
                            style={{
                              width: `${customProg.percent}%`,
                              backgroundColor: 'var(--colorBrandForeground1)',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {trackedPaths.map((path, idx) => renderPathCard(path, false, idx))}
              </div>
            )}

            {individuallyTrackedCerts.length > 0 && (
              <div
                style={{
                  marginTop:
                    trackedPaths.length > 0 ||
                    (customPlaylist && customPlaylist.length > 0)
                      ? '24px'
                      : '0',
                }}
              >
                <h3
                  className={styles.sectionTitle}
                  style={{ marginBottom: 'var(--space-4, 16px)' }}
                >
                  Planned Individual Exams
                </h3>
                <div className={styles.activityList}>
                  {individuallyTrackedCerts.map((cert) => (
                    <div
                      key={cert.id}
                      className={styles.activityItem}
                      onClick={() => navigate(`/path/${cert.pathId}?cert=${cert.id}`)}
                    >
                      <div className={styles.activityItemIcon}>
                        <Certificate20Regular />
                      </div>
                      <div className={styles.activityItemContent}>
                        <span className={styles.activityItemName}>
                          {cert.name}
                        </span>
                        <span className={styles.activityItemCode}>
                          {cert.examCode}
                        </span>
                      </div>
                      <Badge color={cert.pathColor} small>
                        {cert.pathName}
                      </Badge>
                      <div className={styles.quickActions}>
                        <button
                          type="button"
                          className={styles.quickActionBtn}
                          onClick={(e) => handleQuickStartCert(cert, e)}
                          title={`Start studying ${cert.examCode}`}
                        >
                          <Clock20Regular style={{ width: '14px', height: '14px' }} />
                          <span>Start</span>
                        </button>
                        <button
                          type="button"
                          className={styles.quickActionBtnIcon}
                          onClick={(e) => handleQuickUntrackCert(cert, e)}
                          title={`Remove ${cert.examCode} from Planned Exams`}
                          aria-label={`Remove ${cert.examCode} from Planned Exams`}
                        >
                          <Dismiss16Regular />
                        </button>
                      </div>
                      <ChevronRight16Regular />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Explore Catalog */}
      {ignoredPaths.length > 0 && (
        <div className={styles.sectionWrap}>
          {activeIgnoredPaths.length > 0 && (
            <div className={styles.catalogGroup}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Explore Certification Tracks</h2>
                <p className={styles.sectionDesc}>
                  Discover official Microsoft certification roadmaps across cloud, AI, data,
                  security, and business applications. Track entire paths or explore interactive metro maps.
                </p>
              </div>

              <div className={styles.pathsGrid}>
                {activeIgnoredPaths.map((path, idx) => renderPathCard(path, true, idx))}
              </div>
            </div>
          )}

          {retiredIgnoredPaths.length > 0 && (
            <div
              className={styles.catalogGroup}
              style={{
                marginTop: activeIgnoredPaths.length > 0 ? '40px' : '0',
              }}
            >
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Archived & Retiring Exams</h2>
                <p className={styles.sectionDesc}>
                  Historical certification paths and scheduled exam retirements across the Microsoft ecosystem.
                </p>
              </div>

              <div className={styles.pathsGrid}>
                {retiredIgnoredPaths.map((path, idx) => renderPathCard(path, true, idx))}
              </div>
            </div>
          )}
        </div>
      )}
      </div>
      <Footer />
    </div>
  );
}
