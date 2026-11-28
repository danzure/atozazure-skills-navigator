import { useEffect, useState } from 'react';
import { makeStyles, mergeClasses, shorthands, tokens } from '@fluentui/react-components';
import { MOTION_CURVE } from '../../theme/motion';

const useStyles = makeStyles({
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'var(--bg-overlay, rgba(0, 0, 0, 0.45))',
    backdropFilter: 'blur(4px)',
    zIndex: 499,
  },
  overlayEnter: {
    animationDuration: '200ms',
    animationTimingFunction: MOTION_CURVE.decelerate,
    animationName: {
      from: { opacity: 0 },
      to: { opacity: 1 },
    },
  },
  overlayExit: {
    animationDuration: '180ms',
    animationTimingFunction: MOTION_CURVE.accelerate,
    animationFillMode: 'forwards',
    pointerEvents: 'none',
    animationName: {
      from: { opacity: 1 },
      to: { opacity: 0 },
    },
  },
  drawer: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    maxWidth: '480px',
    zIndex: 500,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.borderLeft(tokens.strokeWidthThin, 'solid', tokens.colorNeutralStroke1),
    boxShadow: tokens.shadow64,
    boxSizing: 'border-box',
  },
  drawerEnter: {
    animationDuration: '240ms',
    animationTimingFunction: MOTION_CURVE.decelerate,
    animationName: {
      from: {
        transform: 'translateX(100%)',
        opacity: 0.92,
      },
      to: {
        transform: 'translateX(0)',
        opacity: 1,
      },
    },
  },
  drawerExit: {
    animationDuration: '180ms',
    animationTimingFunction: MOTION_CURVE.accelerate,
    animationFillMode: 'forwards',
    pointerEvents: 'none',
    animationName: {
      from: {
        transform: 'translateX(0)',
        opacity: 1,
      },
      to: {
        transform: 'translateX(100%)',
        opacity: 0.92,
      },
    },
  },
  accentStrip: {
    flexShrink: 0,
    height: '4px',
    width: '100%',
  },
});

/**
 * SlideOverDrawer Component
 *
 * Shared Fluent 2 slide-over drawer primitive with synchronized backdrop blur fade,
 * right-edge slide enter/exit animations, body scroll locking, and Escape dismissal.
 *
 * @param {Object} props
 * @param {boolean} props.open - Whether the drawer is open
 * @param {Function} props.onClose - Callback to close the drawer
 * @param {string} [props.width='480px'] - Maximum drawer width on desktop
 * @param {string} [props.ariaLabel] - Accessible dialog label
 * @param {string} [props.id] - Optional DOM id for the drawer panel
 * @param {string} [props.accentColor] - Optional 4px top accent strip color
 * @param {boolean} [props.closeOnEscape=true] - Whether pressing Escape triggers onClose
 * @param {React.ReactNode} props.children - Drawer content
 */
export default function SlideOverDrawer({
  open,
  onClose,
  width = '480px',
  ariaLabel,
  id,
  accentColor,
  closeOnEscape = true,
  children,
}) {
  const styles = useStyles();
  const [rendered, setRendered] = useState(open);
  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setRendered(true);
    }
  }

  useEffect(() => {
    if (!open && rendered) {
      const timer = setTimeout(() => {
        setRendered(false);
      }, 260);
      return () => clearTimeout(timer);
    }
  }, [open, rendered]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !closeOnEscape) return;
    const handleKeyDown = (e) => {
      if (
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) ||
        e.target.isContentEditable
      ) {
        return;
      }
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, closeOnEscape, onClose]);

  if (!rendered) return null;

  return (
    <>
      <div
        className={mergeClasses(
          styles.overlay,
          open ? styles.overlayEnter : styles.overlayExit
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        className={mergeClasses(
          styles.drawer,
          open ? styles.drawerEnter : styles.drawerExit
        )}
        style={{ maxWidth: width }}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget && !open) {
            setRendered(false);
          }
        }}
      >
        {accentColor && (
          <div
            className={styles.accentStrip}
            style={{ backgroundColor: accentColor }}
          />
        )}
        {children}
      </aside>
    </>
  );
}
