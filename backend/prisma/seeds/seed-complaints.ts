import { PrismaClient, ComplaintStatus } from '@prisma/client';

/**
 * Seed complaints
 */
export async function seedComplaints(
  prisma: PrismaClient,
  customers: Array<{ id: string }>,
  orders: Array<{ id: string; restaurantId: string }>,
) {
  console.log('🌱 Seeding complaints...');

  // Check if complaints already exist
  const existingComplaints = await prisma.complaint.findMany({
    where: {
      customerId: {
        in: customers.map((c) => c.id),
      },
    },
  });

  if (existingComplaints.length > 0) {
    console.log(`ℹ️  ${existingComplaints.length} complaints already exist, skipping complaint seeding...`);
    return existingComplaints;
  }

  const complaints: Array<unknown> = [];
  const complaintSubjects = [
    'Late Delivery',
    'Wrong Order',
    'Food Quality Issue',
    'Missing Items',
    'Poor Packaging',
    'Cold Food',
    'Incorrect Bill',
    'Rude Delivery Person',
  ];

  const complaintDescriptions = [
    'Order was delivered 30 minutes late than expected.',
    'Received wrong items in my order.',
    'The food quality was not as expected.',
    'Some items were missing from my order.',
    'Food packaging was damaged.',
    'Food was cold when delivered.',
    'The bill amount was incorrect.',
    'The delivery person was rude and unprofessional.',
  ];

  // Create 3-5 complaints
  const numComplaints = Math.floor(Math.random() * 3) + 3;
  const selectedCustomers = customers
    .sort(() => 0.5 - Math.random())
    .slice(0, numComplaints);

  for (let i = 0; i < selectedCustomers.length && i < orders.length; i++) {
    const customer = selectedCustomers[i];
    const order = orders[i];
    const subjectIndex = Math.floor(Math.random() * complaintSubjects.length);

    const statuses: ComplaintStatus[] = [
      ComplaintStatus.PENDING,
      ComplaintStatus.IN_PROGRESS,
      ComplaintStatus.RESOLVED,
    ];
    const status = statuses[Math.floor(Math.random() * statuses.length)];

    const complaint = await prisma.complaint.create({
      data: {
        userId: customer.id,
        orderId: order.id,
        restaurantId: order.restaurantId,
        subject: complaintSubjects[subjectIndex],
        description: complaintDescriptions[subjectIndex],
        status,
        adminResponse:
          status === ComplaintStatus.RESOLVED
            ? 'Thank you for your feedback. We have resolved this issue and provided a refund.'
            : null,
      },
    });
    complaints.push(complaint);
  }

  console.log(`✅ Seeded ${complaints.length} complaints`);

  return complaints;
}

