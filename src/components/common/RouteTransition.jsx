import { makeStyles } from '@fluentui/react-components';
import { MOTION_DURATION, MOTION_CURVE } from '../../theme/motion';

const useStyles = makeStyles({
  root: {
    width: '100%',
    height: '100%',
    animationDuration: MOTION_DURATION.normal,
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
});

/**
 * RouteTransition Component
 *
 * Wraps route views to provide a consistent, subtle Fluent 2 entrance animation
 * on page and track transitions without retaining residual transforms.
 */
export default function RouteTransition({ routeKey, children }) {
  const styles = useStyles();

  return (
    <div key={routeKey} className={styles.root}>
      {children}
    </div>
  );
}
