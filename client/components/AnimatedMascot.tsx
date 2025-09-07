import { motion } from "framer-motion";

export default function AnimatedMascot() {
  return (
    <div className="w-48 h-48 flex items-center justify-center">
      <motion.svg
        viewBox="0 0 120 120"
        className="w-40 h-40"
        initial={{ y: 0 }}
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        role="img"
        aria-label="Animated mascot"
      >
        <defs>
          <linearGradient id="g1" x1="0" x2="1">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
        </defs>

        {/* Body */}
        <motion.g>
          <circle cx="60" cy="62" r="34" fill="url(#g1)" />
          {/* Eyes */}
          <circle cx="48" cy="54" r="4" fill="#fff" />
          <circle cx="72" cy="54" r="4" fill="#fff" />
          {/* Smile */}
          <path d="M45 70 C52 78, 68 78, 75 70" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
        </motion.g>

        {/* Waving arm */}
        <motion.g transform="translate(30,60)" initial={{ rotate: 0 }} animate={{ rotate: [0, 20, -6, 20, 0] }} transition={{ duration: 1.4, repeat: Infinity }}>
          <path d="M0 -6 C10 -10, 20 -10, 30 -6" stroke="#ffd380" strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="30" cy="-6" r="6" fill="#ffd380" />
        </motion.g>

        {/* Sparkles */}
        <motion.g initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: [0, 1, 0], scale: [0.8, 1.05, 0.8] }} transition={{ duration: 2, repeat: Infinity }}>
          <polygon points="12,18 14,24 20,24 15,28 17,34 12,30 7,34 9,28 4,24 10,24" fill="#fff3bf" opacity="0.8" transform="translate(80,18) scale(0.35)" />
        </motion.g>
      </motion.svg>
    </div>
  );
}
