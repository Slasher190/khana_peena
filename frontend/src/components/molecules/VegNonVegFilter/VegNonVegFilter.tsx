'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FoodType } from '@/types';
import { Button } from '@/components/atoms/Button';
import { Leaf, Utensils } from 'lucide-react';

interface VegNonVegFilterProps {
  selectedFilter: FoodType | 'ALL';
  onFilterChange: (filter: FoodType | 'ALL') => void;
}

export const VegNonVegFilter: React.FC<VegNonVegFilterProps> = ({
  selectedFilter,
  onFilterChange,
}) => {
  const filters: Array<{ value: FoodType | 'ALL'; label: string; icon: React.ReactNode; color: string }> = [
    {
      value: 'ALL',
      label: 'All',
      icon: <Utensils className="h-4 w-4" />,
      color: 'gray',
    },
    {
      value: FoodType.VEG,
      label: 'Veg Only',
      icon: <Leaf className="h-4 w-4" />,
      color: 'green',
    },
    {
      value: FoodType.NON_VEG,
      label: 'Non-Veg',
      icon: <Utensils className="h-4 w-4" />,
      color: 'red',
    },
  ];

  return (
    <div className="flex flex-wrap gap-3 mb-6">
      {filters.map((filter) => {
        const isActive = selectedFilter === filter.value;
        return (
          <motion.div
            key={filter.value}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant={isActive ? 'primary' : 'outline'}
              size="sm"
              onClick={() => onFilterChange(filter.value)}
              className={`flex items-center gap-2 ${
                isActive
                  ? filter.color === 'green'
                    ? 'bg-green-600 hover:bg-green-700 border-green-600'
                    : filter.color === 'red'
                    ? 'bg-red-600 hover:bg-red-700 border-red-600'
                    : ''
                  : ''
              }`}
            >
              {filter.icon}
              {filter.label}
            </Button>
          </motion.div>
        );
      })}
    </div>
  );
};

