import React from 'react';
import { MenuItem } from '@/types';
import { Card, CardContent } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { Plus, Minus } from 'lucide-react';
import Image from 'next/image';
import { useCartStore } from '@/store/cart-store';

interface MenuItemCardProps {
  menuItem: MenuItem;
  restaurantId: string;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({
  menuItem,
  restaurantId,
}) => {
  const { items, addItem, updateQuantity } = useCartStore();
  const cartItem = items.find((item) => item.menuItem.id === menuItem.id);
  const quantity = cartItem?.quantity || 0;

  if (!menuItem.isAvailable) {
    return (
      <Card className="opacity-60">
        <CardContent className="p-4">
          <div className="flex gap-4">
            {menuItem.imageUrl && (
              <div className="relative h-24 w-24 flex-shrink-0 rounded-lg overflow-hidden">
                <Image
                  src={menuItem.imageUrl}
                  alt={menuItem.name}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900">{menuItem.name}</h4>
              {menuItem.description && (
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                  {menuItem.description}
                </p>
              )}
              <p className="text-lg font-bold text-gray-900 mt-2">
                ₹{Number(menuItem.price).toFixed(2)}
              </p>
              <span className="inline-block mt-2 px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">
                Unavailable
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {menuItem.imageUrl && (
            <div className="relative h-32 sm:h-24 w-full sm:w-24 flex-shrink-0 rounded-lg overflow-hidden">
              <Image
                src={menuItem.imageUrl}
                alt={menuItem.name}
                fill
                className="object-cover"
              />
            </div>
          )}
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900">{menuItem.name}</h4>
            {menuItem.description && (
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {menuItem.description}
              </p>
            )}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-3 gap-3">
              <p className="text-lg font-bold text-gray-900">
                ₹{Number(menuItem.price).toFixed(2)}
              </p>
              {quantity > 0 ? (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                    className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <Minus className="h-5 w-5 text-gray-600" />
                  </button>
                  <span className="font-semibold text-gray-900 w-8 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                    className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <Plus className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => addItem(menuItem, restaurantId)}
                  className="w-full sm:w-auto"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

