import { useRef } from 'react';
import {
  makeStyles,
  shorthands,
  tokens,
  mergeClasses,
  Tooltip,
} from '@fluentui/react-components';
import {
  WeatherSunny16Regular,
  WeatherSunny16Filled,
  Desktop16Regular,
  Desktop16Filled,
  WeatherMoon16Regular,
  WeatherMoon16Filled,
} from '@fluentui/react-icons';
import { m } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { motionDurations, motionCurves } from '../../theme/motion';

const useStyles = makeStyles({
  track: {
    position: 'relative',
    height: '2rem',
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    ...shorthands.padding(tokens.spacingHorizontalXXS),
    gap: tokens.spacingHorizontalXXS,
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    boxSizing: 'border-box',
    transitionProperty: 'background-color, border-color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
  },
  trackLight: {
    backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 14%, transparent)`,
    ...shorthands.border(
      tokens.strokeWidthThin,
      'solid',
      `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 22%, transparent)`
    ),
  },
  trackDark: {
    backgroundColor: tokens.colorNeutralBackground3,
    ...shorthands.border(
      tokens.strokeWidthThin,
      'solid',
      tokens.colorNeutralStroke2
    ),
  },
  segment: {
    position: 'relative',
    zIndex: 1,
    width: '1.625rem',
    height: '1.625rem',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    ...shorthands.padding('0'),
    ...shorthands.border('none'),
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    backgroundColor: 'transparent',
    cursor: 'pointer',
    userSelect: 'none',
    boxSizing: 'border-box',
    transitionProperty: 'background-color, color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
    ':focus-visible': {
      outlineWidth: tokens.strokeWidthThin,
      outlineStyle: 'solid',
      outlineColor: tokens.colorStrokeFocus2,
      outlineOffset: tokens.strokeWidthThick,
    },
  },
  segmentLight: {
    color: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 78%, transparent)`,
    ':hover': {
      color: tokens.colorNeutralForegroundOnBrand,
      backgroundColor: `color-mix(in srgb, ${tokens.colorNeutralForegroundOnBrand} 14%, transparent)`,
    },
  },
  segmentDark: {
    color: tokens.colorNeutralForeground3,
    ':hover': {
      color: tokens.colorNeutralForeground1,
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  segmentLightActive: {
    color: tokens.colorBrandForeground1,
    ':hover': {
      backgroundColor: 'transparent',
      color: tokens.colorBrandForeground1,
    },
  },
  segmentDarkActive: {
    color: tokens.colorBrandForeground1,
    ':hover': {
      backgroundColor: 'transparent',
      color: tokens.colorBrandForeground1,
    },
  },
  activeThumb: {
    position: 'absolute',
    top: tokens.spacingHorizontalXXS,
    left: tokens.spacingHorizontalXXS,
    width: '1.625rem',
    height: '1.625rem',
    boxSizing: 'border-box',
    ...shorthands.borderRadius(tokens.borderRadiusCircular),
    zIndex: 0,
    pointerEvents: 'none',
    transitionProperty: 'transform, background-color, border-color',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveDecelerateMax,
  },
  thumbLight: {
    backgroundColor: tokens.colorNeutralForegroundOnBrand,
    boxShadow: tokens.shadow2,
  },
  thumbDark: {
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border(
      tokens.strokeWidthThin,
      'solid',
      tokens.colorNeutralStroke1
    ),
    boxShadow: tokens.shadow2,
  },
  iconLayer: {
    position: 'relative',
    zIndex: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 0,
  },
});

const iconTransition = {
  duration: motionDurations.normal,
  ease: motionCurves.decelerateMax,
};

function getIconAnimate(id, isSelected) {
  if (id === 'light') {
    return { rotate: isSelected ? 0 : -20, scale: isSelected ? 1 : 0.94 };
  }
  if (id === 'dark') {
    return { rotate: isSelected ? 0 : 18, scale: isSelected ? 1 : 0.94 };
  }
  return { scale: isSelected ? 1 : 0.94 };
}

/**
 * 3-Way Segmented Pill ThemeToggle
 *
 * Allows switching between Light, System, and Dark modes with a gliding
 * active thumb, Framer Motion icon micro-animation, and View Transition reveal.
 * Remains visible at all viewport widths.
 */
export default function ThemeToggle() {
  const { isDarkMode, themePref, setTheme, systemPrefersDark } = useTheme();
  const styles = useStyles();
  const buttonRefs = useRef([]);

  const options = [
    {
      id: 'light',
      tooltip: 'Light theme',
      RegularIcon: WeatherSunny16Regular,
      FilledIcon: WeatherSunny16Filled,
    },
    {
      id: 'system',
      tooltip: `Sync with system (${systemPrefersDark ? 'Dark' : 'Light'})`,
      RegularIcon: Desktop16Regular,
      FilledIcon: Desktop16Filled,
    },
    {
      id: 'dark',
      tooltip: 'Dark theme',
      RegularIcon: WeatherMoon16Regular,
      FilledIcon: WeatherMoon16Filled,
    },
  ];

  const selectOption = (optionId, buttonEl) => {
    const rect = buttonEl?.getBoundingClientRect();
    const origin = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : undefined;
    setTheme(optionId, origin);
  };

  const handleKeyDown = (e) => {
    const currentIndex = options.findIndex((opt) => opt.id === themePref);
    const activeIndex = currentIndex >= 0 ? currentIndex : 1;
    let nextIndex;

    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = (activeIndex + 1) % options.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = (activeIndex - 1 + options.length) % options.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = options.length - 1;
        break;
      default:
        return;
    }

    e.preventDefault();
    const nextOption = options[nextIndex];
    const nextButton = buttonRefs.current[nextIndex];
    nextButton?.focus();
    selectOption(nextOption.id, nextButton);
  };

  const matchedIndex = options.findIndex((opt) => opt.id === themePref);
  const activeIndex = matchedIndex >= 0 ? matchedIndex : 1;

  return (
    <div
      role="radiogroup"
      aria-label="Theme preference"
      className={mergeClasses(
        styles.track,
        isDarkMode ? styles.trackDark : styles.trackLight
      )}
      onKeyDown={handleKeyDown}
    >
      <span
        aria-hidden="true"
        className={mergeClasses(
          styles.activeThumb,
          isDarkMode ? styles.thumbDark : styles.thumbLight
        )}
        style={{
          transform: `translateX(calc(${activeIndex} * (1.625rem + ${tokens.spacingHorizontalXXS})))`,
        }}
      />
      {options.map((option, index) => {
        const isSelected = themePref === option.id;
        const IconComponent = isSelected
          ? option.FilledIcon
          : option.RegularIcon;

        return (
          <Tooltip
            key={option.id}
            content={option.tooltip}
            relationship="label"
            positioning="below"
            withArrow
          >
            <button
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={option.tooltip}
              tabIndex={isSelected ? 0 : -1}
              onClick={(e) => selectOption(option.id, e.currentTarget)}
              className={mergeClasses(
                styles.segment,
                isDarkMode ? styles.segmentDark : styles.segmentLight,
                isSelected &&
                  (isDarkMode
                    ? styles.segmentDarkActive
                    : styles.segmentLightActive)
              )}
            >
              <m.span
                className={styles.iconLayer}
                initial={false}
                animate={getIconAnimate(option.id, isSelected)}
                transition={iconTransition}
              >
                <IconComponent />
              </m.span>
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}
