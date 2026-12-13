export const MOTION_DURATIONS = Object.freeze({
  quietFade: 1.15,
  portalApproach: 1.3,
  signalReveal: 1,
});

const EASE_OUT = [0.23, 1, 0.32, 1];

export const MOTION_VARIANTS = {
  quietFade: {
    scene: {
      initial: { scale: 1.025, opacity: 0.8 },
      animate: { scale: 1, opacity: 1 },
      transition: { duration: 1.15, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
    title: {
      initial: { y: '105%' },
      animate: { y: '0%' },
      transition: { duration: 0.9, delay: 0.12, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
    line: {
      initial: { scaleX: 0, opacity: 0.25 },
      animate: { scaleX: 1, opacity: 1 },
      transition: { duration: 0.75, delay: 0.35, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
  },
  portalApproach: {
    scene: {
      initial: { scale: 1.06, opacity: 0.65 },
      animate: { scale: 1, opacity: 1 },
      transition: { duration: 1.3, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
    title: {
      initial: { scale: 0.94, y: 12, opacity: 0.2 },
      animate: { scale: 1, y: 0, opacity: 1 },
      transition: { duration: 1.05, delay: 0.1, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
    line: {
      initial: { scale: 0.94, opacity: 0.15 },
      animate: { scale: 1, opacity: 1 },
      transition: { duration: 0.8, delay: 0.3, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
  },
  signalReveal: {
    scene: {
      initial: { opacity: 0.55 },
      animate: { opacity: 1 },
      transition: { duration: 1, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
    title: {
      initial: { clipPath: 'inset(0 100% 0 0)', opacity: 0.65 },
      animate: { clipPath: 'inset(0 0% 0 0)', opacity: 1 },
      transition: { duration: 0.95, delay: 0.1, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
    line: {
      initial: { clipPath: 'inset(0 100% 0 0)', opacity: 0.35 },
      animate: { clipPath: 'inset(0 0% 0 0)', opacity: 1 },
      transition: { duration: 0.75, delay: 0.25, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
  },
};

export function getMotionProps(part, reducedMotion) {
  return {
    initial: reducedMotion ? false : part.initial,
    animate: part.animate,
    transition: reducedMotion ? part.reduced : part.transition,
  };
}
