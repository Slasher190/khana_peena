import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

/**
 * Seed users (customers, restaurant owners, admin)
 */
export async function seedUsers(prisma: PrismaClient) {
  console.log('🌱 Seeding users...');

  // Check if admin already exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'admin@khanapeena.com' },
  });

  if (existingAdmin) {
    console.log('ℹ️  Admin user already exists, skipping user seeding...');
    const customers = await prisma.user.findMany({
      where: { role: UserRole.CUSTOMER },
    });
    const restaurantOwners = await prisma.user.findMany({
      where: { role: UserRole.RESTAURANT },
    });
    return {
      admin: existingAdmin,
      customers,
      restaurantOwners,
    };
  }

  const hashedPassword = await bcrypt.hash('password123', SALT_ROUNDS);

  // Admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@khanapeena.com' },
    update: {},
    create: {
      email: 'admin@khanapeena.com',
      password: hashedPassword,
      name: 'Admin User',
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  // Customer users
  const customers = [
    {
      email: 'customer1@example.com',
      name: 'John Doe',
      password: hashedPassword,
      role: UserRole.CUSTOMER,
    },
    {
      email: 'customer2@example.com',
      name: 'Jane Smith',
      password: hashedPassword,
      role: UserRole.CUSTOMER,
    },
    {
      email: 'customer3@example.com',
      name: 'Bob Johnson',
      password: hashedPassword,
      role: UserRole.CUSTOMER,
    },
    {
      email: 'customer4@example.com',
      name: 'Alice Williams',
      password: hashedPassword,
      role: UserRole.CUSTOMER,
    },
    {
      email: 'customer5@example.com',
      name: 'Charlie Brown',
      password: hashedPassword,
      role: UserRole.CUSTOMER,
    },
  ];

  const createdCustomers: Array<{ id: string }> = [];
  for (const customer of customers) {
    const user = await prisma.user.upsert({
      where: { email: customer.email },
      update: {},
      create: customer,
    });
    createdCustomers.push(user);
  }

  // Restaurant owner users
  const restaurantOwners = [
    {
      email: 'restaurant1@example.com',
      name: 'Rajesh Kumar',
      password: hashedPassword,
      role: UserRole.RESTAURANT,
    },
    {
      email: 'restaurant2@example.com',
      name: 'Priya Sharma',
      password: hashedPassword,
      role: UserRole.RESTAURANT,
    },
    {
      email: 'restaurant3@example.com',
      name: 'Amit Patel',
      password: hashedPassword,
      role: UserRole.RESTAURANT,
    },
    {
      email: 'restaurant4@example.com',
      name: 'Sneha Reddy',
      password: hashedPassword,
      role: UserRole.RESTAURANT,
    },
    {
      email: 'restaurant5@example.com',
      name: 'Vikram Singh',
      password: hashedPassword,
      role: UserRole.RESTAURANT,
    },
  ];

  const createdRestaurantOwners: Array<{ id: string }> = [];
  for (const owner of restaurantOwners) {
    const user = await prisma.user.upsert({
      where: { email: owner.email },
      update: {},
      create: owner,
    });
    createdRestaurantOwners.push(user);
  }

  console.log(`✅ Seeded ${createdCustomers.length} customers, ${createdRestaurantOwners.length} restaurant owners, and 1 admin`);

  return {
    admin,
    customers: createdCustomers,
    restaurantOwners: createdRestaurantOwners,
  };
}

