import { PrismaClient, CuisineType, RestaurantStatus } from '@prisma/client';

interface RestaurantData {
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
  contactNumber: string;
  cuisineType: CuisineType;
  status: RestaurantStatus;
  isOnline: boolean;
  rating: number;
  totalRatings: number;
  imageUrl?: string;
  ownerId: string;
}

/**
 * Seed restaurants
 */
export async function seedRestaurants(
  prisma: PrismaClient,
  restaurantOwners: Array<{ id: string }>,
) {
  console.log('🌱 Seeding restaurants...');

  // Check if restaurants already exist
  const existingRestaurants = await prisma.restaurant.findMany({
    where: {
      ownerId: {
        in: restaurantOwners.map((owner) => owner.id),
      },
    },
  });

  if (existingRestaurants.length > 0) {
    console.log(`ℹ️  ${existingRestaurants.length} restaurants already exist, skipping restaurant seeding...`);
    return existingRestaurants as Array<{ id: string; name: string; city: string }>;
  }

  const restaurantsData: RestaurantData[] = [
    {
      name: 'Spice Garden',
      description: 'Authentic Indian cuisine with a modern twist. Serving traditional dishes from North and South India.',
      address: '123 Main Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400001',
      latitude: 19.076,
      longitude: 72.8777,
      contactNumber: '+91-9876543210',
      cuisineType: CuisineType.INDIAN,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.5,
      totalRatings: 120,
      imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
      ownerId: restaurantOwners[0]?.id || '',
    },
    {
      name: 'Dragon Palace',
      description: 'Traditional Chinese cuisine with fresh ingredients. Specializing in Szechuan and Cantonese dishes.',
      address: '456 Park Avenue',
      city: 'Delhi',
      state: 'Delhi',
      zipCode: '110001',
      latitude: 28.6139,
      longitude: 77.209,
      contactNumber: '+91-9876543211',
      cuisineType: CuisineType.CHINESE,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.3,
      totalRatings: 95,
      imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
      ownerId: restaurantOwners[1]?.id || '',
    },
    {
      name: 'Bella Italia',
      description: 'Classic Italian restaurant serving authentic pasta, pizza, and risotto. Fresh ingredients imported from Italy.',
      address: '789 Food Street',
      city: 'Bangalore',
      state: 'Karnataka',
      zipCode: '560001',
      latitude: 12.9716,
      longitude: 77.5946,
      contactNumber: '+91-9876543212',
      cuisineType: CuisineType.ITALIAN,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.7,
      totalRatings: 150,
      imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
      ownerId: restaurantOwners[2]?.id || '',
    },
    {
      name: 'Taco Fiesta',
      description: 'Mexican street food and authentic tacos. Fresh salsas, guacamole, and traditional recipes.',
      address: '321 Spice Road',
      city: 'Pune',
      state: 'Maharashtra',
      zipCode: '411001',
      latitude: 18.5204,
      longitude: 73.8567,
      contactNumber: '+91-9876543213',
      cuisineType: CuisineType.MEXICAN,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.2,
      totalRatings: 78,
      imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
      ownerId: restaurantOwners[3]?.id || '',
    },
    {
      name: 'Sushi Master',
      description: 'Premium Japanese sushi and sashimi. Fresh fish daily, traditional preparation methods.',
      address: '654 Ocean Drive',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500001',
      latitude: 17.385,
      longitude: 78.4867,
      contactNumber: '+91-9876543214',
      cuisineType: CuisineType.JAPANESE,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.6,
      totalRatings: 110,
      imageUrl: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800',
      ownerId: restaurantOwners[4]?.id || '',
    },
  ];

  const createdRestaurants: Array<{ id: string; name: string; city: string }> = [];
  for (const restaurantData of restaurantsData) {
    if (!restaurantData.ownerId) continue;

    const restaurant = await prisma.restaurant.upsert({
      where: { ownerId: restaurantData.ownerId },
      update: {},
      create: restaurantData,
    });
    createdRestaurants.push(restaurant);
  }

  console.log(`✅ Seeded ${createdRestaurants.length} restaurants`);

  return createdRestaurants;
}

