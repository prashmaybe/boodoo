// =====================================================================
// BOODOO JS — View Transitions API Helper
// Progressive-enhancement wrapper around document.startViewTransition
// with prefers-reduced-motion compliance and graceful fallback.
// =====================================================================

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export async function startViewTransition(callback, options = {}) {
  if (typeof callback !== 'function') return null;

  const { element = null, name = null } = options;
  if (element && name) {
    element.style.viewTransitionName = name;
  }

  const cleanup = () => {
    if (element && name) {
      element.style.viewTransitionName = '';
    }
  };

  if (
    typeof document === 'undefined' ||
    typeof document.startViewTransition !== 'function' ||
    prefersReducedMotion()
  ) {
    try {
      return await callback();
    } finally {
      cleanup();
    }
  }

  const transition = document.startViewTransition(callback);
  try {
    await transition.finished;
  } finally {
    cleanup();
  }
  return transition;
}

export const ViewTransition = {
  start: startViewTransition,
  prefersReducedMotion,
};

export default ViewTransition;
