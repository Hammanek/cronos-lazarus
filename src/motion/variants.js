export const MOTION_DURATIONS = Object.freeze({
  quietFade: 1.15,
  portalApproach: 1.4,
  signalReveal: 1.3,
});

const EASE_OUT = [0.23, 1, 0.32, 1];

export const MOTION_VARIANTS = {
  quietFade: {
    scene: {
      initial: { scale: 1.07, opacity: 0.55 },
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
      initial: { scale: 1.26, opacity: 0.25 },
      animate: { scale: 1, opacity: 1 },
      transition: { duration: 1.4, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
    title: {
      initial: { scale: 0.76, y: 48, opacity: 0 },
      animate: { scale: 1, y: 0, opacity: 1 },
      transition: { duration: 1.15, delay: 0.1, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
    line: {
      initial: { scaleX: 0.2, opacity: 0 },
      animate: { scaleX: 1, opacity: 1 },
      transition: { duration: 0.9, delay: 0.4, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
  },
  signalReveal: {
    scene: {
      initial: { x: -48, opacity: 0 },
      animate: { x: 0, opacity: 1 },
      transition: { duration: 1.25, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
    title: {
      initial: { x: 42, clipPath: 'inset(0 100% 0 0)', opacity: 0.3 },
      animate: { x: 0, clipPath: 'inset(0 0% 0 0)', opacity: 1 },
      transition: { duration: 1.1, delay: 0.1, ease: EASE_OUT },
      reduced: { duration: 0 },
    },
    line: {
      initial: { scaleX: 0, opacity: 0 },
      animate: { scaleX: 1, opacity: 1 },
      transition: { duration: 0.9, delay: 0.25, ease: EASE_OUT },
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
