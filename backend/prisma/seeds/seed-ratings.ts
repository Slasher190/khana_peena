import { PrismaClient } from '@prisma/client';

/**
 * Seed ratings for restaurants
 */
export async function seedRatings(
  prisma: PrismaClient,
  customers: Array<{ id: string }>,
  restaurants: Array<{ id: string }>,
) {
  console.log('🌱 Seeding ratings...');

  // Check if ratings already exist
  const existingRatings = await prisma.rating.findMany({
    where: {
      customerId: {
        in: customers.map((c) => c.id),
      },
    },
  });

  if (existingRatings.length > 0) {
    console.log(`ℹ️  ${existingRatings.length} ratings already exist, skipping rating seeding...`);
    return existingRatings;
  }

  const ratings: Array<unknown> = [];
  const comments = [
    'Great food and fast delivery!',
    'Amazing taste, will order again.',
    'Good quality but delivery was a bit slow.',
    'Excellent service and delicious food.',
    'The food was okay, nothing special.',
    'Best restaurant in town!',
    'Highly recommended!',
    'Food was cold when delivered.',
    'Perfect portion size and great taste.',
    'Will definitely order from here again.',
  ];

  // Create 2-3 ratings per restaurant
  for (const restaurant of restaurants) {
    const numRatings = Math.floor(Math.random() * 2) + 2;
    const selectedCustomers = customers
      .sort(() => 0.5 - Math.random())
      .slice(0, numRatings);

    for (const customer of selectedCustomers) {
      const rating = await prisma.rating.create({
        data: {
          userId: customer.id,
          restaurantId: restaurant.id,
          rating: Math.floor(Math.random() * 2) + 4, // 4 or 5 stars
          comment: comments[Math.floor(Math.random() * comments.length)],
        },
      });
      ratings.push(rating);
    }
  }

  // Update restaurant ratings
  for (const restaurant of restaurants) {
    const restaurantRatings = await prisma.rating.findMany({
      where: { restaurantId: restaurant.id },
    });

    if (restaurantRatings.length > 0) {
      const avgRating =
        restaurantRatings.reduce((sum, r) => sum + r.rating, 0) /
        restaurantRatings.length;

      await prisma.restaurant.update({
        where: { id: restaurant.id },
        data: {
          rating: avgRating,
          totalRatings: restaurantRatings.length,
        },
      });
    }
  }

  console.log(`✅ Seeded ${ratings.length} ratings`);

  return ratings;
}

