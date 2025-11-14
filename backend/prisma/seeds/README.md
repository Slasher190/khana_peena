# Database Seeding System

This directory contains modular seed functions for populating the database with dummy data for development and testing.

## Structure

```
prisma/seeds/
├── index.ts              # Main seed orchestrator
├── seed-users.ts         # Seed users (customers, restaurant owners, admin)
├── seed-restaurants.ts   # Seed restaurants
├── seed-menu-items.ts    # Seed menu items for restaurants
├── seed-orders.ts        # Seed orders with order items
├── seed-ratings.ts       # Seed restaurant ratings
└── seed-complaints.ts    # Seed customer complaints
```

## Usage

### Run all seeds
```bash
npm run prisma:seed
```

Or using Prisma CLI:
```bash
npx prisma db seed
```

### Seed Order

The seeding follows a specific order to maintain database relationships:

1. **Users** - Creates customers, restaurant owners, and admin
2. **Restaurants** - Creates restaurants (depends on restaurant owners)
3. **Menu Items** - Creates menu items (depends on restaurants)
4. **Orders** - Creates orders with order items (depends on customers, restaurants, menu items)
5. **Ratings** - Creates restaurant ratings (depends on customers and restaurants)
6. **Complaints** - Creates complaints (depends on customers and orders)

## Seed Functions

### `seedUsers(prisma: PrismaClient)`
- Creates 1 admin user
- Creates 5 customer users
- Creates 5 restaurant owner users
- All passwords: `password123`
- Returns: `{ admin, customers, restaurantOwners }`

### `seedRestaurants(prisma: PrismaClient, restaurantOwners)`
- Creates 5 restaurants with different cuisines
- All restaurants are APPROVED and ONLINE
- Includes ratings and totalRatings
- Returns: Array of created restaurants

### `seedMenuItems(prisma: PrismaClient, restaurants)`
- Creates 5 menu items per restaurant
- Includes various categories (Main Course, Appetizer, Dessert, etc.)
- All items are available by default
- Returns: Array of created menu items

### `seedOrders(prisma: PrismaClient, customers, restaurants, menuItems)`
- Creates 10 orders (or less if not enough data)
- Random order statuses (mostly COMPLETED)
- Includes order items (2-4 items per order)
- Calculates total amounts correctly
- Returns: `{ orders, orderItems }`

### `seedRatings(prisma: PrismaClient, customers, restaurants)`
- Creates 2-3 ratings per restaurant
- Updates restaurant average ratings
- Returns: Array of created ratings

### `seedComplaints(prisma: PrismaClient, customers, orders)`
- Creates 3-5 complaints
- Various complaint statuses
- Links to orders and restaurants
- Returns: Array of created complaints

## Test Credentials

After seeding, you can use these credentials to login:

### Admin
- Email: `admin@khanapeena.com`
- Password: `password123`

### Customers
- Email: `customer1@example.com` to `customer5@example.com`
- Password: `password123`

### Restaurant Owners
- Email: `restaurant1@example.com` to `restaurant5@example.com`
- Password: `password123`

## Customization

Each seed function is modular and can be customized:

1. **Modify quantities**: Change the number of records in each seed function
2. **Add more data**: Extend the arrays with more dummy data
3. **Change relationships**: Adjust how entities are linked
4. **Run selectively**: Import and run individual seed functions

## Example: Running Individual Seeds

```typescript
import { PrismaClient } from '@prisma/client';
import { seedUsers } from './seed-users';
import { seedRestaurants } from './seed-restaurants';

const prisma = new PrismaClient();

async function customSeed() {
  const { restaurantOwners } = await seedUsers(prisma);
  await seedRestaurants(prisma, restaurantOwners);
}

customSeed();
```

## Notes

- All seed functions use `upsert` where appropriate to avoid duplicates
- Passwords are hashed using bcrypt (10 rounds)
- Dates are randomized for orders (within last 7 days)
- Ratings automatically update restaurant average ratings
- All relationships are properly maintained

