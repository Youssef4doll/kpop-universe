import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

interface AnimatedTextProps {
  text: string;
  className?: string;
  once?: boolean;
  delay?: number;
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({ 
  text, 
  className = '',
  once = true,
  delay = 0 
}) => {
  const words = text.split(' ');
  const { ref, inView } = useInView({
    threshold: 0.2,
    triggerOnce: once,
  });

  const container = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: { 
        staggerChildren: 0.12, 
        delayChildren: delay + 0.04 * i,
        ease: "easeOut"
      },
    }),
  };

  const child = {
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 100,
        duration: 0.5,
      },
    },
    hidden: {
      opacity: 0,
      y: 20,
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 100,
        duration: 0.5,
      },
    },
  };

  return (
    <motion.div
      ref={ref}
      style={{ 
        overflow: 'hidden', 
        display: 'flex', 
        flexWrap: 'wrap', 
        justifyContent: 'center' 
      }}
      variants={container}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      className={className}
    >
      {words.map((word, index) => (
        <motion.span
          variants={child}
          style={{ 
            marginRight: '0.25em', 
            marginLeft: '0.25em',
            display: 'inline-block'
          }}
          key={index}
          className="relative"
        >
          {word}
          <motion.span
            className="absolute bottom-0 left-0 w-full h-[2px]"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: inView ? 1 : 0 }}
            transition={{ 
              delay: delay + 0.5 + index * 0.1,
              duration: 0.6,
              ease: "easeOut"
            }}
          />
        </motion.span>
      ))}
    </motion.div>
  );
};