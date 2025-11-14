/**
 * Script to verify or create admin user
 * Run with: npx ts-node prisma/seeds/verify-admin.ts
 */
import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking admin user...\n');

  const adminEmail = 'admin@khanapeena.com';
  const adminPassword = 'password123';

  // Check if admin exists
  let admin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (admin) {
    console.log('✅ Admin user found!');
    console.log(`   Email: ${admin.email}`);
    console.log(`   Name: ${admin.name}`);
    console.log(`   Role: ${admin.role}`);
    console.log(`   Active: ${admin.isActive}`);
    console.log(`   Has Password: ${admin.password ? 'Yes' : 'No'}\n`);

    // Verify password
    if (admin.password) {
      const isValid = await bcrypt.compare(adminPassword, admin.password);
      console.log(`🔐 Password verification: ${isValid ? '✅ Valid' : '❌ Invalid'}\n`);

      if (!isValid) {
        console.log('⚠️  Password is invalid. Resetting password...');
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        admin = await prisma.user.update({
          where: { id: admin.id },
          data: { password: hashedPassword },
        });
        console.log('✅ Password reset successfully!\n');
      }
    } else {
      console.log('⚠️  Admin has no password. Setting password...');
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      admin = await prisma.user.update({
        where: { id: admin.id },
        data: { password: hashedPassword },
      });
      console.log('✅ Password set successfully!\n');
    }
  } else {
    console.log('❌ Admin user not found. Creating admin user...\n');
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: 'Admin User',
        role: UserRole.ADMIN,
        isActive: true,
      },
    });
    console.log('✅ Admin user created successfully!\n');
  }

  console.log('📋 Login Credentials:');
  console.log(`   Email: ${adminEmail}`);
  console.log(`   Password: ${adminPassword}\n`);
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

