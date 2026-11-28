/**
 * Centralized Fluent 2 Motion Tokens & Helpers
 *
 * Aligns CSS/Griffel transitions and JavaScript-driven animations
 * (React Flow camera, scrollIntoView, etc.) with user motion preferences.
 */

export const MOTION_DURATION = {
  ultraFast: '50ms',
  faster: '100ms',
  fast: '150ms',
  normal: '200ms',
  gentle: '250ms',
  slow: '300ms',
  slower: '400ms',
};

export const MOTION_CURVE = {
  decelerate: 'cubic-bezier(0, 0, 0, 1)',
  accelerate: 'cubic-bezier(1, 0, 1, 1)',
  easyEase: 'cubic-bezier(0.33, 0, 0.67, 1)',
  standard: 'cubic-bezier(0.33, 1, 0.68, 1)',
};

export const MOTION_TRANSITION_PROPS = {
  interactive: 'background-color, border-color, color, box-shadow, transform',
  surface: 'transform, box-shadow, border-color, background-color',
  colors: 'background-color, border-color, color',
  transformOpacity: 'transform, opacity',
  elevated: 'transform, box-shadow, border-color, background-color, opacity',
};

/**
 * Checks whether the user currently prefers reduced motion.
 * @returns {boolean}
 */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

/**
 * Returns 0ms when reduced motion is preferred, otherwise the requested duration.
 * @param {number} ms
 * @returns {number}
 */
export const getMotionDuration = (ms) => (prefersReducedMotion() ? 0 : ms);

/**
 * Returns 'auto' when reduced motion is preferred, otherwise 'smooth'.
 * @returns {'auto' | 'smooth'}
 */
export const getScrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');
