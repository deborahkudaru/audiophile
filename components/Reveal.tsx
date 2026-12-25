"use client";

import { motion } from "framer-motion";

/** Slides its content in the first time it is scrolled to. */
export default function Reveal({
  x,
  delay,
  className,
  children,
}: {
  x: number;
  delay: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, delay }}
    >
      {children}
    </motion.div>
  );
}
