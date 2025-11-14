'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CuisineType } from '@/types';
import { Card, CardContent } from '@/components/atoms/Card';

interface CuisineCardProps {
  cuisine: CuisineType;
  onClick: () => void;
  delay?: number;
  isActive?: boolean;
}

const cuisineIcons: Record<CuisineType, string> = {
  INDIAN: '🍛',
  SOUTH_INDIAN: '🍛',
  NORTH_INDIAN: '🍛',
  CHINESE: '🥢',
  ITALIAN: '🍝',
  MEXICAN: '🌮',
  JAPANESE: '🍣',
  KOREAN: '🍜',
  THAI: '🍲',
  AMERICAN: '🍔',
  CONTINENTAL: '🥩',
  FAST_FOOD: '🍟',
  DESSERTS: '🍰',
  BAKERY: '🥐',
  BEVERAGES: '🥤',
};

const cuisineLabels: Record<CuisineType, string> = {
  INDIAN: 'Indian',
  SOUTH_INDIAN: 'South Indian',
  NORTH_INDIAN: 'North Indian',
  CHINESE: 'Chinese',
  ITALIAN: 'Italian',
  MEXICAN: 'Mexican',
  JAPANESE: 'Japanese',
  KOREAN: 'Korean',
  THAI: 'Thai',
  AMERICAN: 'American',
  CONTINENTAL: 'Continental',
  FAST_FOOD: 'Fast Food',
  DESSERTS: 'Desserts',
  BAKERY: 'Bakery',
  BEVERAGES: 'Beverages',
};

export const CuisineCard: React.FC<CuisineCardProps> = ({
  cuisine,
  onClick,
  delay = 0,
  isActive = false,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.3 }}
      whileHover={{ scale: 1.05, y: -4 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="cursor-pointer"
    >
      <Card
        className={`transition-all duration-300 ${
          isActive
            ? 'bg-gradient-to-br from-orange-100 to-red-100 border-2 border-orange-500 shadow-lg'
            : 'hover:shadow-lg'
        }`}
        withAnimation={false}
      >
        <CardContent className="p-6 text-center">
          <div className="text-5xl mb-3">{cuisineIcons[cuisine]}</div>
          <h3
            className={`font-semibold text-lg ${
              isActive ? 'text-orange-700' : 'text-gray-900'
            }`}
          >
            {cuisineLabels[cuisine]}
          </h3>
        </CardContent>
      </Card>
    </motion.div>
  );
};

