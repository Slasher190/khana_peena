import { PrismaClient } from '@prisma/client';

interface MenuItemData {
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isAvailable: boolean;
  restaurantId: string;
}

/**
 * Seed menu items for restaurants
 */
export async function seedMenuItems(
  prisma: PrismaClient,
  restaurants: Array<{ id: string; name: string }>,
) {
  console.log('🌱 Seeding menu items...');

  const menuItemsByRestaurant: Record<string, MenuItemData[]> = {
    'Spice Garden': [
      {
        name: 'Butter Chicken',
        description: 'Creamy tomato-based curry with tender chicken pieces',
        price: 350,
        category: 'Main Course',
        imageUrl: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Biryani',
        description: 'Fragrant basmati rice cooked with spices and your choice of meat',
        price: 280,
        category: 'Main Course',
        imageUrl: 'https://images.unsplash.com/photo-1563379091339-03246963d96a?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Paneer Tikka',
        description: 'Grilled cottage cheese marinated in spices',
        price: 220,
        category: 'Appetizer',
        imageUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Gulab Jamun',
        description: 'Sweet milk dumplings in sugar syrup',
        price: 120,
        category: 'Dessert',
        imageUrl: 'https://images.unsplash.com/photo-1589301760014-28b5d0618f0b?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Naan',
        description: 'Freshly baked leavened flatbread',
        price: 50,
        category: 'Bread',
        imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70946?w=400',
        isAvailable: true,
        restaurantId: '',
      },
    ],
    'Dragon Palace': [
      {
        name: 'Kung Pao Chicken',
        description: 'Spicy stir-fried chicken with peanuts and vegetables',
        price: 320,
        category: 'Main Course',
        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Sweet and Sour Pork',
        description: 'Crispy pork in tangy sweet and sour sauce',
        price: 340,
        category: 'Main Course',
        imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Spring Rolls',
        description: 'Crispy vegetable spring rolls with dipping sauce',
        price: 180,
        category: 'Appetizer',
        imageUrl: 'https://images.unsplash.com/photo-1615367427256-7a67f7e2ae30?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Fried Rice',
        description: 'Wok-fried rice with vegetables and choice of protein',
        price: 200,
        category: 'Main Course',
        imageUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Mango Pudding',
        description: 'Creamy mango-flavored pudding',
        price: 150,
        category: 'Dessert',
        imageUrl: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400',
        isAvailable: true,
        restaurantId: '',
      },
    ],
    'Bella Italia': [
      {
        name: 'Margherita Pizza',
        description: 'Classic pizza with tomato, mozzarella, and basil',
        price: 450,
        category: 'Pizza',
        imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Spaghetti Carbonara',
        description: 'Creamy pasta with bacon, eggs, and parmesan cheese',
        price: 380,
        category: 'Pasta',
        imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Caesar Salad',
        description: 'Fresh romaine lettuce with caesar dressing and croutons',
        price: 280,
        category: 'Salad',
        imageUrl: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Tiramisu',
        description: 'Classic Italian dessert with coffee and mascarpone',
        price: 250,
        category: 'Dessert',
        imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Garlic Bread',
        description: 'Toasted bread with garlic butter and herbs',
        price: 120,
        category: 'Appetizer',
        imageUrl: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400',
        isAvailable: true,
        restaurantId: '',
      },
    ],
    'Taco Fiesta': [
      {
        name: 'Beef Tacos',
        description: 'Three soft shell tacos with seasoned beef, lettuce, and cheese',
        price: 280,
        category: 'Tacos',
        imageUrl: 'https://images.unsplash.com/photo-1565299585323-38174c3a6c5e?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Chicken Quesadilla',
        description: 'Grilled tortilla with chicken, cheese, and vegetables',
        price: 320,
        category: 'Main Course',
        imageUrl: 'https://images.unsplash.com/photo-1618040996337-56904b7850b9?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Guacamole',
        description: 'Fresh avocado dip with tomatoes, onions, and cilantro',
        price: 150,
        category: 'Appetizer',
        imageUrl: 'https://images.unsplash.com/photo-1589164668412-a2080b0b2e0e?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Nachos Supreme',
        description: 'Crispy nachos topped with cheese, jalapeños, and sour cream',
        price: 200,
        category: 'Appetizer',
        imageUrl: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Churros',
        description: 'Fried dough pastries with cinnamon sugar',
        price: 180,
        category: 'Dessert',
        imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400',
        isAvailable: true,
        restaurantId: '',
      },
    ],
    'Sushi Master': [
      {
        name: 'Salmon Sashimi',
        description: 'Fresh raw salmon slices, premium quality',
        price: 450,
        category: 'Sashimi',
        imageUrl: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'California Roll',
        description: 'Crab, avocado, and cucumber roll',
        price: 320,
        category: 'Sushi Rolls',
        imageUrl: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Dragon Roll',
        description: 'Eel and cucumber topped with avocado',
        price: 380,
        category: 'Sushi Rolls',
        imageUrl: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Miso Soup',
        description: 'Traditional Japanese soup with tofu and seaweed',
        price: 120,
        category: 'Soup',
        imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400',
        isAvailable: true,
        restaurantId: '',
      },
      {
        name: 'Green Tea Ice Cream',
        description: 'Creamy matcha-flavored ice cream',
        price: 180,
        category: 'Dessert',
        imageUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400',
        isAvailable: true,
        restaurantId: '',
      },
    ],
  };

  const createdMenuItems: Array<{ id: string; restaurantId: string; price: { toNumber: () => number } }> = [];
  for (const restaurant of restaurants) {
    // Check if menu items already exist for this restaurant
    const existingMenuItems = await prisma.menuItem.findMany({
      where: { restaurantId: restaurant.id },
    });

    if (existingMenuItems.length > 0) {
      console.log(`ℹ️  Menu items already exist for ${restaurant.name}, skipping...`);
      createdMenuItems.push(...existingMenuItems);
      continue;
    }

    const menuItems = menuItemsByRestaurant[restaurant.name] || [];
    for (const item of menuItems) {
      const menuItem = await prisma.menuItem.create({
        data: {
          ...item,
          restaurantId: restaurant.id,
        },
      });
      createdMenuItems.push(menuItem);
    }
  }

  console.log(`✅ Seeded ${createdMenuItems.length} menu items`);

  return createdMenuItems;
}

