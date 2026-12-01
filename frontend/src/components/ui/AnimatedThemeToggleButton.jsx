import React, { useCallback, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MoonIcon, SunIcon } from 'lucide-react';

const AnimatedThemeToggleButton = ({
  theme,
  onToggle,
  className = '',
}) => {
  const isDark = theme === 'dark';
  const shouldReduceMotion = useReducedMotion();
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  const fallbackTimer = useRef(null);

  const handleToggle = useCallback(() => {
    const nextTheme = isDark ? 'light' : 'dark';
    if (shouldReduceMotion) {
      onToggle(nextTheme);
      return;
    }

    const root = document.documentElement;
    root.classList.add('theme-transitioning');
    window.clearTimeout(fallbackTimer.current);
    fallbackTimer.current = window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
      fallbackTimer.current = null;
    }, 220);
    onToggle(nextTheme);
  }, [fallbackTimer, isDark, onToggle, shouldReduceMotion]);

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      onClick={handleToggle}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? 'sun' : 'moon'}
          className={`theme-toggle-icon ${isDark ? 'theme-toggle-icon-sun' : 'theme-toggle-icon-moon'}`}
          initial={shouldReduceMotion ? false : {
            opacity: 0,
            scale: 0.7,
            rotate: isDark ? 15 : -15,
          }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: 'easeOut' }}
        >
          {isDark
            ? <SunIcon size={18} aria-hidden="true" />
            : <MoonIcon size={18} aria-hidden="true" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
};

export default AnimatedThemeToggleButton;
