'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { restaurantDashboardService } from '@/services';
import { ApiService } from '@/services';
import { Restaurant, MenuItem } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/atoms/Card';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';

const menuItemSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price: z.number().min(0.01, 'Price must be greater than 0'),
  category: z.string().min(1, 'Category is required'),
  imageUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  isAvailable: z.boolean().default(true),
});

type MenuItemFormData = z.infer<typeof menuItemSchema>;

export default function MenuManagementPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<MenuItemFormData>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: {
      isAvailable: true,
    },
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'RESTAURANT') {
      router.push('/auth/login?redirect=/restaurant/menu');
      return;
    }
    loadMenu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user, router]);

  const loadMenu = async () => {
    try {
      setLoading(true);
      const restaurants = await ApiService.getRestaurants<Restaurant[]>({});
      const myRestaurant = restaurants.find((r) => r.ownerId === user?.id);

      if (myRestaurant) {
        setRestaurant(myRestaurant);
        const restaurantData = await ApiService.getRestaurantById<
          Restaurant & { menuItems: MenuItem[] }
        >(myRestaurant.id);
        setMenuItems(restaurantData.menuItems || []);
      }
    } catch (error) {
      console.error('Error loading menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: MenuItemFormData) => {
    if (!restaurant) return;

    try {
      if (editingItem) {
        await restaurantDashboardService.updateMenuItem(editingItem.id, data);
      } else {
        await restaurantDashboardService.createMenuItem(restaurant.id, data);
      }
      reset();
      setShowForm(false);
      setEditingItem(null);
      loadMenu();
    } catch (error) {
      console.error('Error saving menu item:', error);
      alert('Failed to save menu item. Please try again.');
    }
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setValue('name', item.name);
    setValue('description', item.description || '');
    setValue('price', Number(item.price));
    setValue('category', item.category);
    setValue('imageUrl', item.imageUrl || '');
    setValue('isAvailable', item.isAvailable);
    setShowForm(true);
  };

  const handleDelete = async (itemId: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    try {
      await restaurantDashboardService.deleteMenuItem(itemId);
      loadMenu();
    } catch (error) {
      console.error('Error deleting menu item:', error);
      alert('Failed to delete menu item. Please try again.');
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    try {
      await restaurantDashboardService.updateMenuItem(item.id, {
        isAvailable: !item.isAvailable,
      });
      loadMenu();
    } catch (error) {
      console.error('Error updating availability:', error);
    }
  };

  const menuByCategory = menuItems.reduce(
    (acc, item) => {
      const category = item.category || 'Other';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(item);
      return acc;
    },
    {} as Record<string, MenuItem[]>,
  );

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">Restaurant not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Menu Management</h1>
            <p className="text-gray-600 mt-1">{restaurant.name}</p>
          </div>
          <Button
            variant="primary"
            onClick={() => {
              setEditingItem(null);
              reset();
              setShowForm(!showForm);
            }}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4 mr-2" />
            {showForm ? 'Cancel' : 'Add Menu Item'}
          </Button>
        </div>

      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <h2 className="text-xl font-bold text-gray-900">
              {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
            </h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Item Name"
                  placeholder="e.g., Margherita Pizza"
                  {...register('name')}
                  error={errors.name?.message}
                  required
                />
                <Input
                  label="Category"
                  placeholder="e.g., Main Course, Appetizer"
                  {...register('category')}
                  error={errors.category?.message}
                  required
                />
              </div>
              <Input
                label="Description"
                placeholder="Describe the item..."
                {...register('description')}
                error={errors.description?.message}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  type="number"
                  step="0.01"
                  label="Price (₹)"
                  placeholder="0.00"
                  {...register('price', { valueAsNumber: true })}
                  error={errors.price?.message}
                  required
                />
                <Input
                  type="url"
                  label="Image URL (Optional)"
                  placeholder="https://example.com/image.jpg"
                  {...register('imageUrl')}
                  error={errors.imageUrl?.message}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isAvailable"
                  {...register('isAvailable')}
                  className="h-4 w-4 text-orange-500 rounded"
                />
                <label htmlFor="isAvailable" className="text-sm text-gray-700">
                  Available for ordering
                </label>
              </div>
              <div className="flex gap-3">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isSubmitting}
                >
                  {editingItem ? 'Update Item' : 'Add Item'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setEditingItem(null);
                    reset();
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {Object.keys(menuByCategory).length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-500 text-lg mb-4">No menu items yet</p>
            <Button variant="primary" onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Menu Item
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(menuByCategory).map(([category, items]) => (
            <div key={category}>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                {category}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((item) => (
                  <Card key={item.id}>
                    <div className="relative h-48 w-full overflow-hidden">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400 text-4xl">🍽️</span>
                        </div>
                      )}
                      {!item.isAvailable && (
                        <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
                          Unavailable
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-gray-900 text-lg mb-1">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                      <p className="text-lg font-bold text-gray-900 mb-4">
                        ₹{Number(item.price).toFixed(2)}
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(item)}
                          className="flex-1 sm:flex-none"
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleAvailability(item)}
                          className="flex-1 sm:flex-none"
                        >
                          {item.isAvailable ? (
                            <>
                              <EyeOff className="h-4 w-4 mr-1" />
                              Hide
                            </>
                          ) : (
                            <>
                              <Eye className="h-4 w-4 mr-1" />
                              Show
                            </>
                          )}
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(item.id)}
                          className="w-full sm:w-auto"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

