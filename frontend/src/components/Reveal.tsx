import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** The site's one entrance: a short fade with a slight rise, once, as content comes into view. */
export default function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  if (useReducedMotion()) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className}
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some', margin: '0px 0px -40px' }}
      transition={{ duration: 0.38, ease: 'easeOut' }}>
      {children}
    </motion.div>
  );
}
