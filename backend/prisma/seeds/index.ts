import { PrismaClient } from '@prisma/client';
import { seedUsers } from './seed-users';
import { seedRestaurants } from './seed-restaurants';
import { seedMenuItems } from './seed-menu-items';
import { seedOrders } from './seed-orders';
import { seedRatings } from './seed-ratings';
import { seedComplaints } from './seed-complaints';

const prisma = new PrismaClient();

/**
 * Main seed function
 * Seeds all data in the correct order to maintain relationships
 */
async function main() {
  console.log('🚀 Starting database seeding...\n');

  try {
    // 1. Seed users first (customers, restaurant owners, admin)
    const { customers, restaurantOwners, admin } = await seedUsers(prisma);
    console.log('');

    // 2. Seed restaurants (depends on restaurant owners)
    const restaurants = await seedRestaurants(prisma, restaurantOwners);
    console.log('');

    // 3. Seed menu items (depends on restaurants)
    const menuItems = await seedMenuItems(prisma, restaurants);
    console.log('');

    // 4. Seed orders (depends on customers, restaurants, menu items)
    const { orders } = await seedOrders(prisma, customers, restaurants, menuItems);
    console.log('');

    // 5. Seed ratings (depends on customers and restaurants)
    const ratings = await seedRatings(prisma, customers, restaurants);
    console.log('');

    // 6. Seed complaints (depends on customers and orders)
    const complaints = await seedComplaints(prisma, customers, orders);
    console.log('');

    console.log('✨ Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Users: ${customers.length + restaurantOwners.length + 1}`);
    console.log(`   - Restaurants: ${restaurants.length}`);
    console.log(`   - Menu Items: ${menuItems.length}`);
    console.log(`   - Orders: ${orders.length}`);
    console.log(`   - Ratings: ${ratings.length}`);
    console.log(`   - Complaints: ${complaints.length}`);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

