import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  makeStyles,
  shorthands,
  tokens,
  mergeClasses,
} from '@fluentui/react-components';
import { IconMap as Icons } from '../common/IconMap';
import SlideOverDrawer from '../common/SlideOverDrawer';
import Badge from '../common/Badge';
import { useProgressContext } from '../../context/ProgressContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useToast } from '../../context/ToastContext';
import {
  CERT_STATUS,
  getCertById,
  getCertificationsRequiring,
  doesCertExpire,
} from '../../data/certificationPaths';
import {
  APPLIED_SKILL_STATUS,
  getAppliedSkillsForCert,
} from '../../data/appliedSkills.js';
import { isRetiring, isRetired, formatDate, getBadgeUrl } from '../../utils/helpers';
import { getFormattedExamCost, CURRENCIES } from '../../utils/pricing';
import { MOTION_DURATION, MOTION_CURVE } from '../../theme/motion';

const useStyles = makeStyles({
  /* ─── Modern Hero Header ─────────────────────────────────────────────── */
  header: {
    position: 'relative',
    flexShrink: 0,
    ...shorthands.padding(
      tokens.spacingVerticalL,
      tokens.spacingHorizontalXL,
      tokens.spacingVerticalM
    ),
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: tokens.colorNeutralStroke3,
    backgroundColor: tokens.colorNeutralBackground1,
    backgroundImage:
      'linear-gradient(135deg, color-mix(in srgb, var(--detail-color, var(--colorBrandBackground)) 7%, transparent) 0%, transparent 65%)',
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  headerTop: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: tokens.spacingHorizontalM,
  },
  badgeFrame: {
    width: '52px',
    height: '52px',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--detail-color, var(--colorBrandForeground1))',
  },
  badgeIcon: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    filter: 'drop-shadow(0 3px 8px rgba(0, 0, 0, 0.2))',
  },
  titleCol: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  codeStateRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
  },
  examCode: {
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    fontWeight: tokens.fontWeightBold,
    color: 'var(--detail-color, var(--colorBrandForeground1))',
    fontFamily: tokens.fontFamilyMonospace,
    whiteSpace: 'nowrap',
  },
  name: {
    margin: 0,
    fontSize: tokens.fontSizeBase500,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground1,
    lineHeight: tokens.lineHeightBase500,
  },
  closeBtn: {
    width: '32px',
    height: '32px',
    ...shorthands.padding(0),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border('none'),
    backgroundColor: 'transparent',
    color: tokens.colorNeutralForeground3,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transitionProperty: 'background-color, color, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorSubtleBackgroundHover,
      color: tokens.colorNeutralForeground1,
    },
    ':active': {
      transform: 'scale(0.94)',
    },
  },
  badgesRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    alignItems: 'center',
  },
  roleChipBtn: {
    backgroundColor: 'transparent',
    ...shorthands.border('none'),
    ...shorthands.padding(0),
    cursor: 'pointer',
    display: 'inline-flex',
    borderRadius: tokens.borderRadiusMedium,
    transitionProperty: 'transform, opacity',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      opacity: 0.85,
      transform: 'translateY(-1px)',
    },
    ':active': {
      transform: 'scale(0.97)',
    },
  },

  /* ─── Scrollable Body ────────────────────────────────────────────────── */
  body: {
    flexGrow: 1,
    overflowY: 'auto',
    ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL),
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXL,
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
  },
  sectionTitle: {
    margin: 0,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground1,
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
  },
  sectionMeta: {
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
    fontFamily: tokens.fontFamilyMonospace,
  },
  shortcutChip: {
    fontSize: tokens.fontSizeBase100,
    lineHeight: 1,
    fontWeight: tokens.fontWeightSemibold,
    fontFamily: tokens.fontFamilyMonospace,
    color: tokens.colorNeutralForeground3,
    backgroundColor: tokens.colorNeutralBackground3,
    ...shorthands.border('1px', 'solid', tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    ...shorthands.padding('2px', '5px'),
  },

  /* ─── Progress & Tracking Card ───────────────────────────────────────── */
  progressCard: {
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.border('1px', 'solid', tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusLarge),
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  statusTrack: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '3px',
    backgroundColor: tokens.colorNeutralBackground3,
    ...shorthands.border('1px', 'solid', tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.padding('3px'),
  },
  statusBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '5px',
    height: '32px',
    ...shorthands.padding(0, tokens.spacingHorizontalS),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    ...shorthands.border('1px', 'solid', 'transparent'),
    backgroundColor: 'transparent',
    color: tokens.colorNeutralForeground2,
    cursor: 'pointer',
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightMedium,
    whiteSpace: 'nowrap',
    transitionProperty: 'background-color, border-color, color, box-shadow, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      color: tokens.colorNeutralForeground1,
      backgroundColor: tokens.colorSubtleBackgroundHover,
    },
    ':active': {
      transform: 'scale(0.97)',
    },
  },
  statusBtnActive: {
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    fontWeight: tokens.fontWeightSemibold,
    boxShadow: tokens.shadow2,
    ...shorthands.borderColor(tokens.colorNeutralStroke2),
  },
  statusBtnInProgress: {
    backgroundColor: 'var(--badge-inprogress-bg)',
    color: 'var(--badge-inprogress-fg)',
    ...shorthands.borderColor('var(--badge-inprogress-border)'),
  },
  statusBtnCompleted: {
    backgroundColor: 'var(--badge-completed-bg)',
    color: 'var(--badge-completed-fg)',
    ...shorthands.borderColor('var(--badge-completed-border)'),
  },
  statusBtnRenewal: {
    backgroundColor: 'var(--badge-retiring-bg)',
    color: 'var(--badge-retiring-fg)',
    ...shorthands.borderColor('var(--badge-retiring-border)'),
  },
  dateCollapse: {
    display: 'grid',
    gridTemplateRows: '0fr',
    opacity: 0,
    transitionProperty: 'grid-template-rows, opacity',
    transitionDuration: MOTION_DURATION.normal,
    transitionTimingFunction: MOTION_CURVE.standard,
  },
  dateCollapseOpen: {
    gridTemplateRows: '1fr',
    opacity: 1,
  },
  dateCollapseInner: {
    overflow: 'hidden',
    minHeight: 0,
  },
  dateRow: {
    paddingTop: tokens.spacingVerticalS,
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: tokens.colorNeutralStroke3,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalM,
    flexWrap: 'wrap',
  },
  dateFieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  dateLabel: {
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground3,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  dateInput: {
    height: '30px',
    ...shorthands.padding(0, tokens.spacingHorizontalS),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke1),
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    fontSize: tokens.fontSizeBase200,
    outlineStyle: 'none',
  },
  expiryBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground2,
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border('1px', 'solid', tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.padding('5px', '10px'),
  },
  trackRow: {
    paddingTop: tokens.spacingVerticalS,
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: tokens.colorNeutralStroke3,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalM,
  },
  trackRowText: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    minWidth: 0,
  },
  trackRowTitle: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  trackRowHint: {
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
    lineHeight: tokens.lineHeightBase100,
  },
  trackBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    height: '30px',
    ...shorthands.padding(0, tokens.spacingHorizontalM),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke1),
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    cursor: 'pointer',
    fontWeight: tokens.fontWeightSemibold,
    fontSize: tokens.fontSizeBase200,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    transitionProperty: 'background-color, border-color, color, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
    ':active': {
      transform: 'scale(0.96)',
    },
  },
  trackBtnActive: {
    backgroundColor: 'color-mix(in srgb, var(--detail-color, var(--colorBrandBackground)) 12%, var(--colorNeutralBackground1))',
    ...shorthands.borderColor('color-mix(in srgb, var(--detail-color, var(--colorBrandStroke1)) 45%, transparent)'),
    color: 'var(--detail-color, var(--colorBrandForeground1))',
    ':hover': {
      backgroundColor: 'color-mix(in srgb, var(--detail-color, var(--colorBrandBackground)) 18%, var(--colorNeutralBackground1))',
    },
  },

  /* ─── Alerts ─────────────────────────────────────────────────────────── */
  alert: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: tokens.spacingHorizontalM,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border(tokens.strokeWidthThin, 'solid', 'transparent'),
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
  },
  alertWarning: {
    backgroundColor: tokens.colorPaletteDarkOrangeBackground1,
    ...shorthands.borderColor(tokens.colorPaletteDarkOrangeBorder1),
    color: tokens.colorPaletteDarkOrangeForeground1,
  },
  alertDanger: {
    backgroundColor: tokens.colorPaletteRedBackground1,
    ...shorthands.borderColor(tokens.colorPaletteRedBorderActive),
    color: tokens.colorPaletteRedForeground1,
  },
  renewBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    marginTop: tokens.spacingVerticalS,
    height: '30px',
    ...shorthands.padding(0, tokens.spacingHorizontalM),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border('none'),
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
    cursor: 'pointer',
    fontWeight: tokens.fontWeightSemibold,
    fontSize: tokens.fontSizeBase200,
    transitionProperty: 'background-color, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorBrandBackgroundHover,
    },
    ':active': {
      transform: 'scale(0.96)',
    },
  },

  /* ─── Bento Metrics Grid ─────────────────────────────────────────────── */
  metaGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: tokens.spacingHorizontalM,
    '@media (max-width: 440px)': {
      gridTemplateColumns: '1fr',
    },
  },
  metaCard: {
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.border('1px', 'solid', tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  metaCardTop: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalXS,
  },
  metaLabel: {
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    color: tokens.colorNeutralForeground3,
    textTransform: 'uppercase',
    fontWeight: tokens.fontWeightBold,
    letterSpacing: '0.04em',
  },
  currencySelect: {
    height: '22px',
    ...shorthands.padding('0', '6px'),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke1),
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    fontSize: tokens.fontSizeBase100,
    fontWeight: tokens.fontWeightSemibold,
    outlineStyle: 'none',
    cursor: 'pointer',
  },
  costAmount: {
    fontSize: tokens.fontSizeBase500,
    lineHeight: tokens.lineHeightBase500,
    fontWeight: tokens.fontWeightBold,
    color: 'var(--detail-color, var(--colorBrandForeground1))',
    fontFamily: tokens.fontFamilyMonospace,
  },
  metaSubtext: {
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    color: tokens.colorNeutralForeground3,
  },
  validityValueRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    marginTop: '2px',
  },

  /* ─── Overview & Skills Measured ─────────────────────────────────────── */
  description: {
    margin: 0,
    fontSize: tokens.fontSizeBase300,
    color: tokens.colorNeutralForeground2,
    lineHeight: tokens.lineHeightBase300,
  },
  skillsList: {
    margin: 0,
    ...shorthands.padding(0),
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  skillRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalM,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.border('1px', 'solid', tokens.colorNeutralStroke3),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
  },
  skillLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    minWidth: 0,
    flex: 1,
  },
  skillDot: {
    width: '6px',
    height: '6px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: 'var(--detail-color, var(--colorBrandBackground))',
    flexShrink: 0,
  },
  skillText: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground1,
    lineHeight: tokens.lineHeightBase200,
  },
  skillWeight: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground2,
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border('1px', 'solid', tokens.colorNeutralStroke2),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    ...shorthands.padding('2px', '6px'),
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },

  /* ─── Interactive Prerequisite Rows & Choice Gate Cards ──────────────── */
  prereqsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  prereqGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    ...shorthands.borderRadius(tokens.borderRadiusLarge),
    ...shorthands.border('1px', 'solid', tokens.colorNeutralStroke2),
    backgroundColor: tokens.colorNeutralBackground2,
  },
  prereqGroupSatisfied: {
    ...shorthands.borderColor('var(--badge-completed-border)'),
    backgroundColor:
      'color-mix(in srgb, var(--status-completed) 4%, var(--colorNeutralBackground2))',
  },
  prereqGroupHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
  },
  prereqGroupLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground2,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  prereqList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  prereqItemBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalM,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke2),
    backgroundColor: tokens.colorNeutralBackground1,
    cursor: 'pointer',
    textAlign: 'left',
    boxSizing: 'border-box',
    transitionProperty: 'background-color, border-color, box-shadow, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      ...shorthands.borderColor('var(--detail-color, var(--colorBrandStroke1))'),
      boxShadow: tokens.shadow2,
      transform: 'translateX(2px)',
    },
    ':active': {
      transform: 'scale(0.99)',
    },
  },
  prereqItemPassed: {
    ...shorthands.borderColor('var(--badge-completed-border)'),
  },
  prereqLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    minWidth: 0,
    flex: 1,
  },
  prereqStatusIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: tokens.colorNeutralForeground3,
  },
  prereqStatusPassed: {
    color: 'var(--status-completed)',
  },
  prereqStatusInProgress: {
    color: 'var(--status-in-progress)',
  },
  prereqName: {
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    fontWeight: tokens.fontWeightMedium,
    color: tokens.colorNeutralForeground1,
    minWidth: 0,
  },
  prereqRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexShrink: 0,
  },
  prereqCodeChip: {
    fontSize: tokens.fontSizeBase100,
    lineHeight: tokens.lineHeightBase100,
    fontFamily: tokens.fontFamilyMonospace,
    fontWeight: tokens.fontWeightBold,
    color: 'var(--detail-color, var(--colorBrandForeground1))',
    backgroundColor: 'color-mix(in srgb, var(--detail-color, var(--colorBrandBackground)) 10%, var(--colorNeutralBackground2))',
    ...shorthands.border('1px', 'solid', 'color-mix(in srgb, var(--detail-color, var(--colorBrandStroke1)) 24%, transparent)'),
    ...shorthands.borderRadius(tokens.borderRadiusSmall),
    ...shorthands.padding('2px', '7px'),
    whiteSpace: 'nowrap',
  },
  prereqChevron: {
    color: tokens.colorNeutralForeground3,
    display: 'flex',
    alignItems: 'center',
  },
  groupCollapse: {
    display: 'grid',
    gridTemplateRows: '0fr',
    opacity: 0,
    transitionProperty: 'grid-template-rows, opacity',
    transitionDuration: MOTION_DURATION.normal,
    transitionTimingFunction: MOTION_CURVE.standard,
    pointerEvents: 'none',
  },
  groupCollapseOpen: {
    gridTemplateRows: '1fr',
    opacity: 1,
    pointerEvents: 'auto',
  },
  groupCollapseInner: {
    overflow: 'hidden',
    minHeight: 0,
  },
  groupExtraList: {
    paddingTop: '6px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  expandGroupBtn: {
    alignSelf: 'flex-start',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    height: '28px',
    ...shorthands.padding(0, tokens.spacingHorizontalS),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border('1px', 'solid', tokens.colorNeutralStroke2),
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorBrandForeground1,
    fontSize: tokens.fontSizeBase100,
    fontWeight: tokens.fontWeightSemibold,
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorBrandBackground2,
      ...shorthands.borderColor(tokens.colorBrandStroke1),
    },
  },
  expandChevron: {
    display: 'flex',
    alignItems: 'center',
    transitionProperty: 'transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
  },
  expandChevronOpen: {
    transform: 'rotate(180deg)',
  },

  /* ─── Hands-on Applied Skills Labs ───────────────────────────────────── */
  appliedSkillsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  appliedSkillItem: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke2),
    backgroundColor: tokens.colorNeutralBackground2,
    textDecorationLine: 'none',
    color: 'inherit',
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      ...shorthands.borderColor('var(--detail-color, var(--colorBrandStroke1))'),
      transform: 'translateX(2px)',
    },
  },
  appliedSkillIcon: {
    width: '34px',
    height: '34px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1,
    flexShrink: 0,
  },
  appliedSkillContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
    flexGrow: 1,
    minWidth: 0,
  },
  appliedSkillTitle: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    lineHeight: tokens.lineHeightBase200,
  },
  appliedSkillMetaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
  },
  appliedSkillMeta: {
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
  },

  /* ─── Sticky Footer ──────────────────────────────────────────────────── */
  footer: {
    flexShrink: 0,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalXL),
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: tokens.colorNeutralStroke3,
    backgroundColor: tokens.colorNeutralBackground1,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  learnBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingHorizontalS,
    height: '40px',
    ...shorthands.padding(0, tokens.spacingHorizontalL),
    ...shorthands.borderRadius(tokens.borderRadiusMedium),
    ...shorthands.border('none'),
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
    fontWeight: tokens.fontWeightSemibold,
    fontSize: tokens.fontSizeBase300,
    textDecorationLine: 'none',
    cursor: 'pointer',
    transitionProperty: 'background-color, transform',
    transitionDuration: MOTION_DURATION.fast,
    transitionTimingFunction: MOTION_CURVE.easyEase,
    ':hover': {
      backgroundColor: tokens.colorBrandBackgroundHover,
      color: tokens.colorNeutralForegroundOnBrand,
    },
    ':active': {
      transform: 'scale(0.98)',
    },
  },
  footerShortcuts: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingHorizontalM,
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
    paddingTop: '2px',
    '@media (max-width: 768px), (pointer: coarse)': {
      display: 'none',
    },
  },
  footerShortcutItem: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
  },
});

const statusOptions = [
  { value: CERT_STATUS.NOT_STARTED, label: 'Not Started', icon: Icons.Circle },
  { value: CERT_STATUS.IN_PROGRESS, label: 'In Progress', icon: Icons.Clock },
  { value: CERT_STATUS.COMPLETED, label: 'Passed', icon: Icons.CheckCircle2 },
];

const INITIAL_GROUP_LIMIT = 4;

/**
 * Splits a skillsMeasured string into objective label and optional trailing weight pill.
 */
function parseSkillObjective(text) {
  const match = text.match(/^(.*?)\s*\((\d+[–-]\d+%|\d+%)\)$/);
  if (!match) {
    return { label: text, weight: null };
  }
  return { label: match[1].trim(), weight: match[2] };
}

/**
 * CertDetail Component
 *
 * Redesigned Fluent 2 slide-over flyout panel matching the Tiered Progression Board
 * and AppliedSkillDetail architecture. Features a track-tinted hero header, prioritized
 * progress/tracking card, at-a-glance cost & validity bento grid, interactive
 * prerequisite navigation with collapsible large choice groups, and live Applied Skills status.
 */
export default function CertDetail({ cert, path, onClose, onSelectCert }) {
  const styles = useStyles();
  const navigate = useNavigate();
  const bodyRef = useRef(null);

  const {
    getStatus,
    setStatus,
    toggleCertIgnored,
    isCertIgnored,
    isPathIgnored,
    completionDates,
    setCompletionDate,
    getAppliedSkillStatus,
  } = useProgressContext();
  const { currency, setCurrency } = useCurrency();
  const { addToast } = useToast();

  const isOpen = Boolean(cert && path);
  const [cachedPair, setCachedPair] = useState({ cert, path });
  const [prevCertId, setPrevCertId] = useState(cert?.id || null);
  const [expandedGroups, setExpandedGroups] = useState({});

  if (cert && path && (cachedPair.cert !== cert || cachedPair.path !== path)) {
    setCachedPair({ cert, path });
  }

  const displayCert = cert || cachedPair.cert;
  const displayPath = path || cachedPair.path;

  if ((displayCert?.id || null) !== prevCertId) {
    setPrevCertId(displayCert?.id || null);
    setExpandedGroups({});
  }

  const status = displayCert ? getStatus(displayCert.id) : CERT_STATUS.NOT_STARTED;
  const retiring = displayCert ? isRetiring(displayCert) : false;
  const retired = displayCert ? isRetired(displayCert) : false;
  const isRetiredExam = retiring || retired;
  const isPathExcluded = displayPath ? isPathIgnored(displayPath.id) : false;
  const certIgnored =
    displayCert && displayPath
      ? !isRetiredExam && isCertIgnored(displayCert.id, displayPath.id)
      : false;

  const completionDateStr = displayCert ? completionDates?.[displayCert.id] : undefined;
  const expires = displayCert ? doesCertExpire(displayCert.level) : false;

  let expiryDate = null;
  if (expires && completionDateStr) {
    expiryDate = new Date(completionDateStr);
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);
  }

  const levelVariant = displayCert
    ? {
        Fundamentals: 'fundamentals',
        Associate: 'associate',
        Expert: 'expert',
      }[displayCert.level] || 'default'
    : 'default';

  const prerequisiteFor = useMemo(
    () => (displayCert ? getCertificationsRequiring(displayCert.id) : []),
    [displayCert]
  );

  const relatedAppliedSkills = useMemo(
    () => (displayCert ? getAppliedSkillsForCert(displayCert.id) : []),
    [displayCert]
  );

  useEffect(() => {
    if (!isOpen || !displayCert || !displayPath) return;

    const handleKeyDown = (e) => {
      if (
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) ||
        e.target.isContentEditable
      ) {
        return;
      }

      if (e.key === 'Escape') {
        onClose();
      } else if (
        e.key.toLowerCase() === 'e' &&
        !isRetiredExam &&
        status === CERT_STATUS.NOT_STARTED
      ) {
        const wasTracked = !isCertIgnored(displayCert.id, displayPath.id);
        toggleCertIgnored(displayCert.id, displayPath.id);
        if (!isPathExcluded) {
          addToast(
            !wasTracked
              ? `${displayCert.examCode} included in ${displayPath.shortName}`
              : `${displayCert.examCode} excluded from ${displayPath.shortName}`,
            !wasTracked ? 'success' : 'info'
          );
        } else {
          addToast(
            !wasTracked
              ? `${displayCert.examCode} added to Planned Exams`
              : `${displayCert.examCode} removed from Planned Exams`,
            !wasTracked ? 'success' : 'info'
          );
        }
      } else if (e.key.toLowerCase() === 's') {
        const statuses = [
          CERT_STATUS.NOT_STARTED,
          CERT_STATUS.IN_PROGRESS,
          CERT_STATUS.COMPLETED,
        ];
        const currentIndex = statuses.indexOf(status);
        const nextIndex = (currentIndex + 1) % statuses.length;
        const newStatus = statuses[nextIndex];
        setStatus(displayCert.id, newStatus);

        const statusLabel =
          statusOptions.find((opt) => opt.value === newStatus)?.label || newStatus;
        addToast(`${displayCert.examCode} marked as ${statusLabel}`, 'info');
      } else if (e.key === 'Enter') {
        window.open(displayCert.learnUrl, '_blank', 'noopener,noreferrer');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    onClose,
    displayCert,
    displayPath,
    status,
    certIgnored,
    isPathExcluded,
    isRetiredExam,
    isCertIgnored,
    toggleCertIgnored,
    setStatus,
    addToast,
  ]);

  if (!displayCert || !displayPath) return null;

  const badgeUrl = getBadgeUrl(displayCert.level, displayCert.id);
  const isCompletedOrRenewal =
    status === CERT_STATUS.COMPLETED || status === CERT_STATUS.NEEDS_RENEWAL;

  const handleNavigateToCert = (targetCertId) => {
    const target = getCertById(targetCertId);
    if (!target) return;
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
    if (target.path.id === displayPath.id && onSelectCert) {
      onSelectCert(target.cert);
    } else {
      onClose?.();
      navigate(`/path/${target.path.id}?cert=${target.cert.id}`);
    }
  };

  const renderExamRow = (exam) => {
    const examStatus = getStatus(exam.id);
    const passed =
      examStatus === CERT_STATUS.COMPLETED ||
      examStatus === CERT_STATUS.NEEDS_RENEWAL;
    const inProgress = examStatus === CERT_STATUS.IN_PROGRESS;

    return (
      <button
        key={exam.id}
        type="button"
        className={mergeClasses(
          styles.prereqItemBtn,
          passed && styles.prereqItemPassed
        )}
        onClick={() => handleNavigateToCert(exam.id)}
        title={`Open ${exam.examCode}: ${exam.name}`}
      >
        <div className={styles.prereqLeft}>
          <span
            className={mergeClasses(
              styles.prereqStatusIcon,
              passed && styles.prereqStatusPassed,
              inProgress && styles.prereqStatusInProgress
            )}
          >
            {passed ? (
              <Icons.CheckCircle2 size={15} />
            ) : inProgress ? (
              <Icons.Clock size={15} />
            ) : (
              <Icons.Circle size={15} />
            )}
          </span>
          <span className={styles.prereqName}>{exam.name}</span>
        </div>
        <div className={styles.prereqRight}>
          <span className={styles.prereqCodeChip}>{exam.examCode}</span>
          <span className={styles.prereqChevron}>
            <Icons.ChevronRight size={14} />
          </span>
        </div>
      </button>
    );
  };

  return (
    <SlideOverDrawer
      open={isOpen}
      onClose={onClose}
      width="520px"
      ariaLabel={`${displayCert.examCode}: ${displayCert.name}`}
      id="cert-detail-panel"
      accentColor={displayPath.color}
      closeOnEscape={false}
    >
      <div
        style={{
          '--detail-color': displayPath.color,
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          minHeight: 0,
        }}
      >
        {/* Modern Hero Header */}
        <header className={styles.header}>
          <div className={styles.headerTop}>
            <div className={styles.badgeFrame}>
              {badgeUrl ? (
                <img
                  src={badgeUrl}
                  alt={`${displayCert.level} Badge`}
                  className={styles.badgeIcon}
                  loading="lazy"
                />
              ) : (
                <Icons.Award size={32} />
              )}
            </div>

            <div className={styles.titleCol}>
              <div className={styles.codeStateRow}>
                <span className={styles.examCode}>{displayCert.examCode}</span>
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
                {displayCert.isNew && (
                  <Badge variant="new" small>
                    New
                  </Badge>
                )}
                {displayCert.isUpdated && (
                  <Badge variant="updated" small>
                    Updated
                  </Badge>
                )}
                {displayCert.isBeta && (
                  <Badge variant="beta" small>
                    {typeof displayCert.isBeta === 'string'
                      ? displayCert.isBeta
                      : 'Beta'}
                  </Badge>
                )}
                {displayCert.isComingSoon && (
                  <Badge variant="default" small>
                    Coming soon
                  </Badge>
                )}
              </div>

              <h2 className={styles.name}>{displayCert.name}</h2>
            </div>

            <button
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="Close detail panel"
            >
              <Icons.X size={18} />
            </button>
          </div>

          <div className={styles.badgesRow}>
            <Badge variant={levelVariant} small>
              {displayCert.level}
            </Badge>
            <Badge color={displayPath.color} outline small>
              {displayPath.shortName}
            </Badge>
            {displayCert.roleData
              ? displayCert.roleData.map((r, i) => {
                  const RoleIcon = r.icon ? Icons[r.icon] : null;
                  return (
                    <button
                      key={`role-${i}`}
                      type="button"
                      className={styles.roleChipBtn}
                      onClick={() => {
                        onClose?.();
                        navigate('/career-paths');
                      }}
                      title={`Explore ${r.title} career roadmap`}
                    >
                      <Badge color={r.color} outline small>
                        {RoleIcon && <RoleIcon size={11} />}
                        {r.title}
                      </Badge>
                    </button>
                  );
                })
              : displayCert.role && (
                  <Badge variant="default" outline small>
                    {displayCert.role}
                  </Badge>
                )}
          </div>
        </header>

        {/* Scrollable Content */}
        <div ref={bodyRef} className={styles.body}>
          {/* 1. Prioritized Progress & Tracking Card */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>Your Progress</h3>
              <span
                className={mergeClasses(
                  styles.shortcutChip,
                  'cert-detail__shortcut-hint'
                )}
              >
                Press S
              </span>
            </div>

            <div className={styles.progressCard}>
              <div className={styles.statusTrack}>
                {statusOptions.map((opt) => {
                  const isActive =
                    status === opt.value ||
                    (status === CERT_STATUS.NEEDS_RENEWAL &&
                      opt.value === CERT_STATUS.COMPLETED);
                  const isRenewal =
                    status === CERT_STATUS.NEEDS_RENEWAL &&
                    opt.value === CERT_STATUS.COMPLETED;
                  const OptIcon = isRenewal ? Icons.RefreshCw : opt.icon;

                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={mergeClasses(
                        styles.statusBtn,
                        isActive && styles.statusBtnActive,
                        isActive &&
                          opt.value === CERT_STATUS.IN_PROGRESS &&
                          styles.statusBtnInProgress,
                        isActive &&
                          opt.value === CERT_STATUS.COMPLETED &&
                          (isRenewal
                            ? styles.statusBtnRenewal
                            : styles.statusBtnCompleted)
                      )}
                      onClick={() => {
                        setStatus(displayCert.id, opt.value);
                        if (
                          opt.value === CERT_STATUS.COMPLETED &&
                          prerequisiteFor?.length > 0
                        ) {
                          const nextCert = prerequisiteFor.find(
                            (c) => getStatus(c.id) === CERT_STATUS.NOT_STARTED
                          );
                          if (nextCert) {
                            addToast(
                              `🎉 You've unlocked ${nextCert.examCode}!`,
                              'success',
                              {
                                action: {
                                  label: 'Start it',
                                  onClick: () => {
                                    setStatus(
                                      nextCert.id,
                                      CERT_STATUS.IN_PROGRESS
                                    );
                                    addToast(
                                      `${nextCert.examCode} marked as In Progress`,
                                      'info'
                                    );
                                  },
                                },
                              }
                            );
                            return;
                          }
                        }
                        addToast(
                          `${displayCert.examCode} marked as ${opt.label}`,
                          opt.value === CERT_STATUS.COMPLETED ? 'success' : 'info'
                        );
                      }}
                    >
                      <OptIcon size={14} />
                      <span>{isRenewal ? 'Renewal' : opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Smoothly Revealed Completion Date & 1-Year Expiry */}
              <div
                className={mergeClasses(
                  styles.dateCollapse,
                  isCompletedOrRenewal && styles.dateCollapseOpen
                )}
                aria-hidden={!isCompletedOrRenewal}
                inert={!isCompletedOrRenewal}
              >
                <div className={styles.dateCollapseInner}>
                  <div className={styles.dateRow}>
                    <div className={styles.dateFieldGroup}>
                      <label
                        className={styles.dateLabel}
                        htmlFor={`cert-date-${displayCert.id}`}
                      >
                        Completion Date
                      </label>
                      <input
                        id={`cert-date-${displayCert.id}`}
                        type="date"
                        className={styles.dateInput}
                        value={
                          completionDateStr ? completionDateStr.split('T')[0] : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            setCompletionDate(
                              displayCert.id,
                              new Date(e.target.value).toISOString()
                            );
                          }
                        }}
                      />
                    </div>
                    {expiryDate && (
                      <div className={styles.expiryBadge}>
                        <Icons.Calendar size={14} />
                        <span>
                          Expires{' '}
                          <strong>{formatDate(expiryDate.toISOString())}</strong>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Tracking / Dashboard Planning Row */}
              {!isRetiredExam && status === CERT_STATUS.NOT_STARTED && (
                <div className={styles.trackRow}>
                  <div className={styles.trackRowText}>
                    <span className={styles.trackRowTitle}>
                      {!isPathExcluded
                        ? 'Path Inclusion'
                        : 'Dashboard Planning'}
                    </span>
                    <span className={styles.trackRowHint}>
                      {!isPathExcluded
                        ? !certIgnored
                          ? `Included in ${displayPath.shortName} totals`
                          : `Excluded from ${displayPath.shortName} totals`
                        : !certIgnored
                        ? 'Saved in Planned Individual Exams'
                        : 'Pin this exam to your Dashboard'}
                    </span>
                  </div>

                  <button
                    type="button"
                    className={mergeClasses(
                      styles.trackBtn,
                      !certIgnored && styles.trackBtnActive
                    )}
                    onClick={() => {
                      const wasTracked = !isCertIgnored(
                        displayCert.id,
                        displayPath.id
                      );
                      toggleCertIgnored(displayCert.id, displayPath.id);
                      if (!isPathExcluded) {
                        addToast(
                          !wasTracked
                            ? `${displayCert.examCode} included in ${displayPath.shortName}`
                            : `${displayCert.examCode} excluded from ${displayPath.shortName}`,
                          !wasTracked ? 'success' : 'info'
                        );
                      } else {
                        addToast(
                          !wasTracked
                            ? `${displayCert.examCode} added to Planned Exams`
                            : `${displayCert.examCode} removed from Planned Exams`,
                          !wasTracked ? 'success' : 'info'
                        );
                      }
                    }}
                  >
                    {!certIgnored ? (
                      <Icons.Eye size={15} />
                    ) : (
                      <Icons.EyeOff size={15} />
                    )}
                    <span>
                      {!isPathExcluded
                        ? !certIgnored
                          ? 'Included'
                          : 'Excluded'
                        : !certIgnored
                        ? 'Planned'
                        : 'Plan Exam'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* High-Visibility Lifecycle Alerts */}
          {retiring && (
            <div className={mergeClasses(styles.alert, styles.alertWarning)}>
              <Icons.AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Retirement Notice</strong>
                <p style={{ margin: '4px 0 0' }}>
                  This certification retires on{' '}
                  {formatDate(displayCert.retirementDate)}. Consider transitioning
                  to its replacement.
                </p>
              </div>
            </div>
          )}

          {status === CERT_STATUS.NEEDS_RENEWAL && (
            <div className={mergeClasses(styles.alert, styles.alertDanger)}>
              <Icons.AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Needs Renewal</strong>
                <p style={{ margin: '4px 0 0' }}>
                  This certification has expired or is nearing expiration. Complete
                  the free renewal assessment on Microsoft Learn.
                </p>
                <button
                  type="button"
                  className={styles.renewBtn}
                  onClick={() => {
                    setCompletionDate(displayCert.id, new Date().toISOString());
                    addToast(`${displayCert.examCode} marked as Renewed`, 'success');
                  }}
                >
                  <Icons.RefreshCw size={14} />
                  <span>Mark as Renewed</span>
                </button>
              </div>
            </div>
          )}

          {/* 2. At-a-Glance Bento Metrics */}
          <section className={styles.metaGrid} aria-label="Certification Metadata">
            <div className={styles.metaCard}>
              <div className={styles.metaCardTop}>
                <span className={styles.metaLabel}>Exam Fee</span>
                <select
                  className={styles.currencySelect}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  aria-label="Select exam cost currency"
                >
                  {Object.entries(CURRENCIES).map(([code, data]) => (
                    <option key={code} value={code}>
                      {data.label}
                    </option>
                  ))}
                </select>
              </div>
              <span className={styles.costAmount}>
                {getFormattedExamCost(displayCert.level, currency)}
              </span>
              <span className={styles.metaSubtext}>
                Standard pricing • Taxes vary by region
              </span>
            </div>

            <div className={styles.metaCard}>
              <span className={styles.metaLabel}>Validity & Renewal</span>
              <div className={styles.validityValueRow}>
                {displayCert.level === 'Fundamentals' ? (
                  <>
                    <Icons.Award size={16} style={{ color: displayPath.color, flexShrink: 0 }} />
                    <span>Does not expire</span>
                  </>
                ) : (
                  <>
                    <Icons.Calendar size={16} style={{ color: displayPath.color, flexShrink: 0 }} />
                    <span>1-Year Validity</span>
                  </>
                )}
              </div>
              <span className={styles.metaSubtext}>
                {displayCert.level === 'Fundamentals'
                  ? 'Lifetime credential once earned'
                  : 'Free online renewal every 12 months'}
              </span>
            </div>
          </section>

          {/* 3. Overview */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Overview</h3>
            <p className={styles.description}>{displayCert.description}</p>
          </section>

          {/* 4. Skills Measured Blueprint */}
          {displayCert.skillsMeasured && displayCert.skillsMeasured.length > 0 && (
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h3 className={styles.sectionTitle}>Skills Measured</h3>
                <span className={styles.sectionMeta}>
                  {displayCert.skillsMeasured.length} domains
                </span>
              </div>
              <ul className={styles.skillsList}>
                {displayCert.skillsMeasured.map((skill, index) => {
                  const { label, weight } = parseSkillObjective(skill);
                  return (
                    <li key={index} className={styles.skillRow}>
                      <div className={styles.skillLeft}>
                        <span className={styles.skillDot} aria-hidden="true" />
                        <span className={styles.skillText}>{label}</span>
                      </div>
                      {weight && <span className={styles.skillWeight}>{weight}</span>}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* 5. Prerequisites (Interactive + Collapsible Choice Groups) */}
          {displayCert.prerequisites && displayCert.prerequisites.length > 0 && (
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Prerequisites</h3>
              <div className={styles.prereqsContainer}>
                {displayCert.prerequisites.map((preItem, i) => {
                  if (Array.isArray(preItem)) {
                    const resolvedGroup = preItem
                      .map((subId) => getCertById(subId)?.cert)
                      .filter(Boolean)
                      .sort((a, b) =>
                        (a.examCode || a.id).localeCompare(b.examCode || b.id)
                      );

                    const satisfiedExams = resolvedGroup.filter((c) => {
                      const s = getStatus(c.id);
                      return (
                        s === CERT_STATUS.COMPLETED ||
                        s === CERT_STATUS.NEEDS_RENEWAL
                      );
                    });
                    const isGroupSatisfied = satisfiedExams.length > 0;
                    const needsCollapse =
                      resolvedGroup.length > INITIAL_GROUP_LIMIT;
                    const isGroupExpanded = Boolean(expandedGroups[i]);
                    const visibleItems = needsCollapse
                      ? resolvedGroup.slice(0, INITIAL_GROUP_LIMIT)
                      : resolvedGroup;
                    const extraItems = needsCollapse
                      ? resolvedGroup.slice(INITIAL_GROUP_LIMIT)
                      : [];

                    return (
                      <div
                        key={`group-${i}`}
                        className={mergeClasses(
                          styles.prereqGroup,
                          isGroupSatisfied && styles.prereqGroupSatisfied
                        )}
                      >
                        <div className={styles.prereqGroupHeader}>
                          <span className={styles.prereqGroupLabel}>
                            {isGroupSatisfied ? (
                              <Icons.CheckCircle2
                                size={13}
                                style={{ color: 'var(--status-completed)' }}
                              />
                            ) : (
                              <Icons.Lock size={13} />
                            )}
                            <span>
                              Requires 1 of {resolvedGroup.length} eligible exams
                            </span>
                          </span>
                          <Badge
                            variant={isGroupSatisfied ? 'completed' : 'default'}
                            small
                          >
                            {isGroupSatisfied
                              ? `Satisfied by ${satisfiedExams[0].examCode}`
                              : `0 / 1 Completed`}
                          </Badge>
                        </div>

                        <div className={styles.prereqList}>
                          {visibleItems.map(renderExamRow)}
                        </div>

                        {needsCollapse && (
                          <>
                            <div
                              className={mergeClasses(
                                styles.groupCollapse,
                                isGroupExpanded && styles.groupCollapseOpen
                              )}
                              aria-hidden={!isGroupExpanded}
                              inert={!isGroupExpanded}
                            >
                              <div className={styles.groupCollapseInner}>
                                <div className={styles.groupExtraList}>
                                  {extraItems.map(renderExamRow)}
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              className={styles.expandGroupBtn}
                              onClick={() =>
                                setExpandedGroups((prev) => ({
                                  ...prev,
                                  [i]: !prev[i],
                                }))
                              }
                            >
                              <span>
                                {isGroupExpanded
                                  ? 'Show fewer options'
                                  : `Show all ${resolvedGroup.length} eligible exams (+${extraItems.length})`}
                              </span>
                              <span
                                className={mergeClasses(
                                  styles.expandChevron,
                                  isGroupExpanded && styles.expandChevronOpen
                                )}
                              >
                                <Icons.ChevronDown size={13} />
                              </span>
                            </button>
                          </>
                        )}
                      </div>
                    );
                  }

                  const preCert = getCertById(preItem)?.cert;
                  if (!preCert) return null;
                  return renderExamRow(preCert);
                })}
              </div>
            </section>
          )}

          {/* 6. Recommended Before Taking */}
          {displayCert.recommendedPrereqs &&
            displayCert.recommendedPrereqs.length > 0 && (
              <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Recommended Before Taking</h3>
                <div className={styles.prereqList}>
                  {displayCert.recommendedPrereqs
                    .map((preId) => getCertById(preId)?.cert)
                    .filter(Boolean)
                    .sort((a, b) =>
                      (a.examCode || a.id).localeCompare(b.examCode || b.id)
                    )
                    .map(renderExamRow)}
                </div>
              </section>
            )}

          {/* 7. Prerequisite For */}
          {prerequisiteFor && prerequisiteFor.length > 0 && (
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Prerequisite For</h3>
              <div className={styles.prereqList}>
                {[...prerequisiteFor]
                  .sort((a, b) =>
                    (a.examCode || a.id).localeCompare(b.examCode || b.id)
                  )
                  .map(renderExamRow)}
              </div>
            </section>
          )}

          {/* 8. Hands-on Applied Skills Labs */}
          {relatedAppliedSkills && relatedAppliedSkills.length > 0 && (
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h3 className={styles.sectionTitle}>
                  Hands-on Applied Skills Labs
                </h3>
                <span className={styles.sectionMeta}>
                  {relatedAppliedSkills.length}{' '}
                  {relatedAppliedSkills.length === 1 ? 'lab' : 'labs'}
                </span>
              </div>
              <div className={styles.appliedSkillsList}>
                {relatedAppliedSkills.map((skill) => {
                  const labStatus = getAppliedSkillStatus(skill.id);
                  return (
                    <a
                      key={skill.id}
                      href={skill.learnUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.appliedSkillItem}
                      title={skill.summary}
                    >
                      <div className={styles.appliedSkillIcon}>
                        <Icons.Sparkle size={16} />
                      </div>
                      <div className={styles.appliedSkillContent}>
                        <div className={styles.appliedSkillTitle}>
                          {skill.title}
                        </div>
                        <div className={styles.appliedSkillMetaRow}>
                          <span className={styles.appliedSkillMeta}>
                            {skill.focus} • {skill.level} • {skill.duration} • Free
                          </span>
                          {labStatus === APPLIED_SKILL_STATUS.COMPLETED && (
                            <Badge variant="completed" small>
                              Earned
                            </Badge>
                          )}
                          {labStatus === APPLIED_SKILL_STATUS.IN_PROGRESS && (
                            <Badge variant="in-progress" small>
                              In Progress
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Icons.ExternalLink
                        size={15}
                        style={{ flexShrink: 0, opacity: 0.65 }}
                      />
                    </a>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Footer */}
        <footer className={styles.footer}>
          <a
            href={displayCert.learnUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.learnBtn}
          >
            <Icons.Microsoft size={16} />
            <span>View on Microsoft Learn</span>
            <Icons.ExternalLink size={15} />
          </a>
          <div
            className={mergeClasses(
              styles.footerShortcuts,
              'cert-detail__shortcut-hint'
            )}
          >
            <span className={styles.footerShortcutItem}>
              <span className={styles.shortcutChip}>S</span> Status
            </span>
            {!isRetiredExam && status === CERT_STATUS.NOT_STARTED && (
              <span className={styles.footerShortcutItem}>
                <span className={styles.shortcutChip}>E</span> Track
              </span>
            )}
            <span className={styles.footerShortcutItem}>
              <span className={styles.shortcutChip}>Enter</span> Learn
            </span>
            <span className={styles.footerShortcutItem}>
              <span className={styles.shortcutChip}>Esc</span> Close
            </span>
          </div>
        </footer>
      </div>
    </SlideOverDrawer>
  );
}
