import { PrismaClient, OrderStatus, PaymentStatus } from '@prisma/client';

/**
 * Seed orders with order items
 */
export async function seedOrders(
  prisma: PrismaClient,
  customers: Array<{ id: string }>,
  restaurants: Array<{ id: string; city: string }>,
  menuItems: Array<{ id: string; restaurantId: string; price: { toNumber: () => number } }>,
) {
  console.log('🌱 Seeding orders...');

  // Check if orders already exist
  const existingOrders = await prisma.order.findMany({
    where: {
      customerId: {
        in: customers.map((c) => c.id),
      },
    },
  });

  if (existingOrders.length > 0) {
    console.log(`ℹ️  ${existingOrders.length} orders already exist, skipping order seeding...`);
    const orderItems = await prisma.orderItem.findMany({
      where: {
        orderId: {
          in: existingOrders.map((o) => o.id),
        },
      },
    });
    return { orders: existingOrders, orderItems };
  }

  const orders: Array<{ id: string; restaurantId: string }> = [];
  const orderItems: Array<unknown> = [];

  // Create orders for different customers
  for (let i = 0; i < Math.min(10, customers.length); i++) {
    const customer = customers[i];
    const restaurant = restaurants[i % restaurants.length];
    const restaurantMenuItems = menuItems.filter(
      (item) => item.restaurantId === restaurant.id,
    );

    if (restaurantMenuItems.length === 0) continue;

    // Select 2-4 random menu items for this order
    const selectedItems = restaurantMenuItems
      .sort(() => 0.5 - Math.random())
      .slice(0, Math.floor(Math.random() * 3) + 2);

    // Calculate total amount
    const totalAmount = selectedItems.reduce(
      (sum, item) => sum + item.price.toNumber() * (Math.floor(Math.random() * 2) + 1),
      0,
    );

    // Random order status (mostly completed or ready)
    const statuses: OrderStatus[] = [
      OrderStatus.COMPLETED,
      OrderStatus.COMPLETED,
      OrderStatus.READY,
      OrderStatus.PREPARING,
      OrderStatus.ACCEPTED,
      OrderStatus.PLACED,
    ];
    const status = statuses[Math.floor(Math.random() * statuses.length)];

    // Payment status based on order status
    const paymentStatus =
      status === OrderStatus.COMPLETED
        ? PaymentStatus.COMPLETED
        : status === OrderStatus.CANCELLED
          ? PaymentStatus.REFUNDED
          : PaymentStatus.PENDING;

    const order = await prisma.order.create({
      data: {
        customerId: customer.id,
        restaurantId: restaurant.id,
        status,
        paymentStatus,
        totalAmount,
        deliveryAddress: `${Math.floor(Math.random() * 100) + 1} Street, ${restaurant.city}`,
        paymentMethod: paymentStatus === PaymentStatus.COMPLETED ? 'UPI' : null,
        paymentTransactionId:
          paymentStatus === PaymentStatus.COMPLETED
            ? `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`
            : null,
        notes: i % 3 === 0 ? 'Please deliver quickly' : null,
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Random date in last 7 days
      },
    });

    orders.push(order);

    // Create order items
    for (const menuItem of selectedItems) {
      const quantity = Math.floor(Math.random() * 2) + 1;
      const orderItem = await prisma.orderItem.create({
        data: {
          orderId: order.id,
          menuItemId: menuItem.id,
          quantity,
          price: menuItem.price.toNumber(),
        },
      });
      orderItems.push(orderItem);
    }
  }

  console.log(`✅ Seeded ${orders.length} orders with ${orderItems.length} order items`);

  return { orders, orderItems };
}

