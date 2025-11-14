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
    // Indian Cuisine - Various Ratings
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
      name: 'Green Leaf Pure Veg',
      description: '100% vegetarian restaurant serving authentic South Indian and North Indian dishes. Pure veg, no eggs.',
      address: '456 Veg Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400002',
      latitude: 19.075,
      longitude: 72.878,
      contactNumber: '+91-9876543215',
      cuisineType: CuisineType.SOUTH_INDIAN,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.8,
      totalRatings: 200,
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800',
      ownerId: restaurantOwners[5]?.id || '',
    },
    {
      name: 'Royal Biryani House',
      description: 'Authentic Hyderabadi biryani and Mughlai cuisine. Specializing in non-vegetarian dishes.',
      address: '789 Non-Veg Lane',
      city: 'Delhi',
      state: 'Delhi',
      zipCode: '110002',
      latitude: 28.614,
      longitude: 77.210,
      contactNumber: '+91-9876543216',
      cuisineType: CuisineType.NORTH_INDIAN,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.6,
      totalRatings: 180,
      imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800',
      ownerId: restaurantOwners[6]?.id || '',
    },
    {
      name: 'Dosa Corner',
      description: 'Pure vegetarian South Indian restaurant. Famous for crispy dosas, idlis, and vadas.',
      address: '321 Breakfast Road',
      city: 'Bangalore',
      state: 'Karnataka',
      zipCode: '560002',
      latitude: 12.972,
      longitude: 77.595,
      contactNumber: '+91-9876543217',
      cuisineType: CuisineType.SOUTH_INDIAN,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.3,
      totalRatings: 95,
      imageUrl: 'https://images.unsplash.com/photo-1563379091339-03246963d29a?w=800',
      ownerId: restaurantOwners[7]?.id || '',
    },
    // Chinese Cuisine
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
      name: 'Golden Dragon',
      description: 'Premium Chinese restaurant with authentic flavors. Specializing in non-vegetarian Chinese dishes.',
      address: '654 China Town',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400003',
      latitude: 19.074,
      longitude: 72.879,
      contactNumber: '+91-9876543218',
      cuisineType: CuisineType.CHINESE,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.0,
      totalRatings: 85,
      imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800',
      ownerId: restaurantOwners[8]?.id || '',
    },
    // Italian Cuisine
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
      name: 'Pizza Express',
      description: 'Authentic Italian pizzeria with wood-fired ovens. Vegetarian and non-vegetarian options available.',
      address: '987 Pizza Lane',
      city: 'Pune',
      state: 'Maharashtra',
      zipCode: '411002',
      latitude: 18.521,
      longitude: 73.857,
      contactNumber: '+91-9876543219',
      cuisineType: CuisineType.ITALIAN,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.4,
      totalRatings: 110,
      imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800',
      ownerId: restaurantOwners[9]?.id || '',
    },
    // Mexican Cuisine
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
    // Japanese Cuisine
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
    // Korean Cuisine
    {
      name: 'Seoul Kitchen',
      description: 'Authentic Korean BBQ and traditional dishes. Kimchi, bibimbap, and Korean fried chicken.',
      address: '123 K-Town',
      city: 'Delhi',
      state: 'Delhi',
      zipCode: '110003',
      latitude: 28.615,
      longitude: 77.211,
      contactNumber: '+91-9876543220',
      cuisineType: CuisineType.KOREAN,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.5,
      totalRatings: 130,
      imageUrl: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=800',
      ownerId: restaurantOwners[10]?.id || '',
    },
    // Thai Cuisine
    {
      name: 'Thai Orchid',
      description: 'Authentic Thai cuisine with bold flavors. Pad Thai, green curry, and tom yum soup.',
      address: '456 Thai Street',
      city: 'Bangalore',
      state: 'Karnataka',
      zipCode: '560003',
      latitude: 12.973,
      longitude: 77.596,
      contactNumber: '+91-9876543221',
      cuisineType: CuisineType.THAI,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.4,
      totalRatings: 100,
      imageUrl: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800',
      ownerId: restaurantOwners[11]?.id || '',
    },
    // Fast Food
    {
      name: 'Burger King',
      description: 'Classic American burgers, fries, and shakes. Fast food favorites with vegetarian and non-vegetarian options.',
      address: '789 Fast Food Avenue',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400004',
      latitude: 19.073,
      longitude: 72.880,
      contactNumber: '+91-9876543222',
      cuisineType: CuisineType.FAST_FOOD,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 3.8,
      totalRatings: 250,
      imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800',
      ownerId: restaurantOwners[12]?.id || '',
    },
    // Desserts
    {
      name: 'Sweet Dreams',
      description: 'Pure vegetarian dessert parlor. Cakes, pastries, ice creams, and traditional Indian sweets.',
      address: '321 Sweet Street',
      city: 'Pune',
      state: 'Maharashtra',
      zipCode: '411003',
      latitude: 18.522,
      longitude: 73.858,
      contactNumber: '+91-9876543223',
      cuisineType: CuisineType.DESSERTS,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.6,
      totalRatings: 140,
      imageUrl: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800',
      ownerId: restaurantOwners[13]?.id || '',
    },
    // Bakery
    {
      name: 'Bread & Butter',
      description: 'Fresh baked goods daily. Breads, croissants, muffins, and more. All vegetarian.',
      address: '654 Bakery Lane',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500002',
      latitude: 17.386,
      longitude: 78.487,
      contactNumber: '+91-9876543224',
      cuisineType: CuisineType.BAKERY,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.2,
      totalRatings: 90,
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800',
      ownerId: restaurantOwners[14]?.id || '',
    },
    // Beverages
    {
      name: 'Coffee House',
      description: 'Premium coffee, tea, and beverages. Freshly brewed daily with vegetarian snacks.',
      address: '987 Beverage Road',
      city: 'Delhi',
      state: 'Delhi',
      zipCode: '110004',
      latitude: 28.616,
      longitude: 77.212,
      contactNumber: '+91-9876543225',
      cuisineType: CuisineType.BEVERAGES,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.1,
      totalRatings: 75,
      imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800',
      ownerId: restaurantOwners[15]?.id || '',
    },
    // Continental
    {
      name: 'Continental Delight',
      description: 'European continental cuisine. Steaks, grilled chicken, and vegetarian options.',
      address: '123 Continental Avenue',
      city: 'Bangalore',
      state: 'Karnataka',
      zipCode: '560004',
      latitude: 12.974,
      longitude: 77.597,
      contactNumber: '+91-9876543226',
      cuisineType: CuisineType.CONTINENTAL,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 4.3,
      totalRatings: 105,
      imageUrl: 'https://images.unsplash.com/photo-1558030006-450675393462?w=800',
      ownerId: restaurantOwners[16]?.id || '',
    },
    // American
    {
      name: 'American Diner',
      description: 'Classic American comfort food. Burgers, wings, and BBQ. Non-vegetarian specialties.',
      address: '456 USA Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400005',
      latitude: 19.072,
      longitude: 72.881,
      contactNumber: '+91-9876543227',
      cuisineType: CuisineType.AMERICAN,
      status: RestaurantStatus.APPROVED,
      isOnline: true,
      rating: 3.9,
      totalRatings: 88,
      imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800',
      ownerId: restaurantOwners[17]?.id || '',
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

