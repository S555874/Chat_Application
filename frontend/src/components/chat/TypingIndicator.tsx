import React from 'react';
import { motion } from 'framer-motion';

interface TypingIndicatorProps {
  userIds: string[];
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ userIds }) => {
  if (userIds.length === 0) return null;

  return (
    <div className="flex items-center gap-2 px-4 py-1">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className="flex items-center gap-1 px-3 py-2 bg-white dark:bg-gray-700 rounded-2xl rounded-bl-md shadow-sm"
      >
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1.5 h-1.5 bg-gray-400 rounded-full"
              animate={{ y: [0, -4, 0] }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.15,
              }}
            />
          ))}
        </div>
        <span className="text-xs text-gray-400 ml-1">typing</span>
      </motion.div>
    </div>
  );
};

export default TypingIndicator;
