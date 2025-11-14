'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  withAnimation?: boolean;
  delay?: number;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  onClick,
  withAnimation = true,
  delay = 0,
}) => {
  const cardClasses = cn(
    'bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden',
    onClick && 'cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1',
    className,
  );

  if (withAnimation) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.4, ease: 'easeOut' }}
        whileHover={onClick ? { y: -4 } : undefined}
        className={cardClasses}
        onClick={onClick}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={cardClasses} onClick={onClick}>
      {children}
    </div>
  );
};

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  children,
  className,
}) => {
  return (
    <div className={cn('px-6 py-4 border-b border-gray-100', className)}>
      {children}
    </div>
  );
};

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export const CardContent: React.FC<CardContentProps> = ({
  children,
  className,
}) => {
  return <div className={cn('px-6 py-4', className)}>{children}</div>;
};

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const CardFooter: React.FC<CardFooterProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn('px-6 py-4 border-t border-gray-100 bg-gray-50', className)}
    >
      {children}
    </div>
  );
};
