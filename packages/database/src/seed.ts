import { PrismaClient, Role, KycStatus, KycProvider, VehicleType, OrderStatus, DeliveryType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  await prisma.$transaction([
    prisma.auditLog.deleteMany(),
    prisma.supportTicket.deleteMany(),
    prisma.device.deleteMany(),
    prisma.review.deleteMany(),
    prisma.rating.deleteMany(),
    prisma.payout.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.delivery.deleteMany(),
    prisma.assignment.deleteMany(),
    prisma.orderEvent.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),
    prisma.address.deleteMany(),
    prisma.product.deleteMany(),
    prisma.location.deleteMany(),
    prisma.merchantStaff.deleteMany(),
    prisma.merchant.deleteMany(),
    prisma.courierProfile.deleteMany(),
    prisma.consumerProfile.deleteMany(),
    prisma.kyc.deleteMany(),
    prisma.user.deleteMany(),
    prisma.featureFlag.deleteMany(),
    prisma.market.deleteMany(),
  ]);

  // Create Markets
  const sfMarket = await prisma.market.create({
    data: {
      code: 'SF',
      name: 'San Francisco',
      state: 'CA',
      timezone: 'America/Los_Angeles',
      isActive: true,
      deliveryRadius: 15,
      minOrderAmount: 25,
      deliveryFee: 4.99,
      serviceFeeRate: 12,
      taxRate: 8.75,
      operatingHours: {
        monday: { open: '08:00', close: '22:00' },
        tuesday: { open: '08:00', close: '22:00' },
        wednesday: { open: '08:00', close: '22:00' },
        thursday: { open: '08:00', close: '22:00' },
        friday: { open: '08:00', close: '23:00' },
        saturday: { open: '09:00', close: '23:00' },
        sunday: { open: '10:00', close: '21:00' },
      },
      geofence: {
        type: 'Polygon',
        coordinates: [[
          [-122.5155, 37.7097],
          [-122.3544, 37.7097],
          [-122.3544, 37.8324],
          [-122.5155, 37.8324],
          [-122.5155, 37.7097],
        ]],
      },
      ageLimit: 21,
      requiresSignature: true,
      allowsScheduled: true,
    },
  });

  // Create Users
  const passwordHash = await bcrypt.hash('test123', 10);

  // Admin User
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      passwordHash,
      role: Role.ADMIN,
      firstName: 'Admin',
      lastName: 'User',
      isEmailVerified: true,
      termsAcceptedAt: new Date(),
      privacyAcceptedAt: new Date(),
    },
  });

  // Consumer (21+, KYC Approved)
  const consumer1 = await prisma.user.create({
    data: {
      email: 'john@example.com',
      phone: '+14155551234',
      passwordHash,
      role: Role.CONSUMER,
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: new Date('1998-03-15'),
      isEmailVerified: true,
      isPhoneVerified: true,
      termsAcceptedAt: new Date(),
      privacyAcceptedAt: new Date(),
      ageVerifiedAt: new Date(),
      consumerProfile: {
        create: {
          preferredCategories: ['disposables', 'pods'],
          loyaltyPoints: 150,
          referralCode: 'JOHN123',
        },
      },
      kyc: {
        create: {
          provider: KycProvider.MOCK,
          status: KycStatus.APPROVED,
          documentType: 'drivers_license',
          documentNumber: 'D1234567',
          livenessScore: 0.95,
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
      },
      addresses: {
        create: {
          label: 'Home',
          addressLine1: '123 Market St',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94102',
          lat: 37.7749,
          lng: -122.4194,
          isDefault: true,
          isVerified: true,
        },
      },
    },
  });

  // Consumer (Under 21, KYC Rejected)
  const consumer2 = await prisma.user.create({
    data: {
      email: 'jane@example.com',
      passwordHash,
      role: Role.CONSUMER,
      firstName: 'Jane',
      lastName: 'Smith',
      dateOfBirth: new Date('2005-06-20'),
      isEmailVerified: true,
      termsAcceptedAt: new Date(),
      privacyAcceptedAt: new Date(),
      consumerProfile: {
        create: {
          referralCode: 'JANE456',
        },
      },
      kyc: {
        create: {
          provider: KycProvider.MOCK,
          status: KycStatus.REJECTED,
          documentType: 'drivers_license',
          rejectionReason: 'Under minimum age requirement',
        },
      },
    },
  });

  // Courier
  const courier = await prisma.user.create({
    data: {
      email: 'driver@example.com',
      phone: '+14155555678',
      passwordHash,
      role: Role.COURIER,
      firstName: 'Mike',
      lastName: 'Wilson',
      dateOfBirth: new Date('1993-11-10'),
      isEmailVerified: true,
      isPhoneVerified: true,
      termsAcceptedAt: new Date(),
      privacyAcceptedAt: new Date(),
      ageVerifiedAt: new Date(),
      courierProfile: {
        create: {
          vehicleType: VehicleType.CAR,
          vehicleMake: 'Toyota',
          vehicleModel: 'Camry',
          vehicleYear: 2020,
          vehiclePlate: 'ABC123',
          driverLicenseNumber: 'D9876543',
          isAvailable: true,
          currentLat: 37.7749,
          currentLng: -122.4194,
          acceptanceRate: 92,
          completionRate: 98,
          avgRating: 4.8,
          totalDeliveries: 342,
          totalEarnings: 8750.50,
        },
      },
      kyc: {
        create: {
          provider: KycProvider.MOCK,
          status: KycStatus.APPROVED,
          documentType: 'drivers_license',
          documentNumber: 'D9876543',
          livenessScore: 0.98,
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
      },
    },
  });

  // Merchant Owner
  const merchantOwner = await prisma.user.create({
    data: {
      email: 'store@example.com',
      passwordHash,
      role: Role.MERCHANT_OWNER,
      firstName: 'Sarah',
      lastName: 'Johnson',
      isEmailVerified: true,
      termsAcceptedAt: new Date(),
      privacyAcceptedAt: new Date(),
    },
  });

  // Create Merchant
  const merchant = await prisma.merchant.create({
    data: {
      businessName: 'Cloud Nine Vapes',
      legalName: 'Cloud Nine Vapes LLC',
      taxId: '12-3456789',
      businessType: 'Vape Shop',
      description: 'Premium vapes and accessories',
      isVerified: true,
      isActive: true,
      commissionRate: 15,
      avgPrepTime: 10,
      minOrderAmount: 25,
      staff: {
        create: {
          userId: merchantOwner.id,
          isOwner: true,
          canManageOrders: true,
          canManageProducts: true,
          canManageStaff: true,
          canViewReports: true,
        },
      },
      locations: {
        create: {
          name: 'Main Store',
          addressLine1: '456 Valencia St',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94103',
          lat: 37.7645,
          lng: -122.4221,
          phone: '+14155559999',
          email: 'store@cloudninevapes.com',
          isActive: true,
          isPrimary: true,
          operatingHours: {
            monday: { open: '09:00', close: '21:00' },
            tuesday: { open: '09:00', close: '21:00' },
            wednesday: { open: '09:00', close: '21:00' },
            thursday: { open: '09:00', close: '21:00' },
            friday: { open: '09:00', close: '22:00' },
            saturday: { open: '10:00', close: '22:00' },
            sunday: { open: '11:00', close: '20:00' },
          },
          deliveryRadius: 5,
        },
      },
      products: {
        create: [
          {
            sku: 'DISP001',
            name: 'Blue Razz Disposable',
            description: '5000 puffs, 5% nicotine',
            category: 'Disposables',
            brand: 'VapeMax',
            nicotineStrength: '5%',
            flavor: 'Blue Raspberry',
            price: 24.99,
            compareAtPrice: 29.99,
            cost: 12.50,
            taxable: true,
            ageRestricted: true,
            minAge: 21,
            imageUrl: 'https://example.com/blue-razz.jpg',
            stock: 50,
            lowStockAlert: 10,
            trackInventory: true,
            maxPerOrder: 5,
            tags: ['disposable', '5000-puffs', 'blue-raspberry'],
          },
          {
            sku: 'DISP002',
            name: 'Mango Ice Disposable',
            description: '5000 puffs, 5% nicotine',
            category: 'Disposables',
            brand: 'VapeMax',
            nicotineStrength: '5%',
            flavor: 'Mango Ice',
            price: 24.99,
            compareAtPrice: 29.99,
            cost: 12.50,
            taxable: true,
            ageRestricted: true,
            minAge: 21,
            imageUrl: 'https://example.com/mango-ice.jpg',
            stock: 45,
            lowStockAlert: 10,
            trackInventory: true,
            maxPerOrder: 5,
            tags: ['disposable', '5000-puffs', 'mango', 'menthol'],
          },
          {
            sku: 'POD001',
            name: 'Mint Pod Pack (4ct)',
            description: 'Compatible pods, 3% nicotine',
            category: 'Pods',
            subcategory: 'Refill Pods',
            brand: 'PodLife',
            nicotineStrength: '3%',
            flavor: 'Mint',
            size: '4-pack',
            price: 19.99,
            cost: 8.50,
            taxable: true,
            ageRestricted: true,
            minAge: 21,
            imageUrl: 'https://example.com/mint-pods.jpg',
            stock: 100,
            lowStockAlert: 20,
            trackInventory: true,
            maxPerOrder: 10,
            tags: ['pods', '4-pack', 'mint', 'refillable'],
          },
          {
            sku: 'JUICE001',
            name: 'Strawberry Cream E-Liquid',
            description: '30ml bottle, 3mg nicotine',
            category: 'E-Liquids',
            brand: 'CloudJuice',
            nicotineStrength: '3mg',
            flavor: 'Strawberry Cream',
            size: '30ml',
            price: 14.99,
            cost: 5.50,
            taxable: true,
            ageRestricted: true,
            minAge: 21,
            imageUrl: 'https://example.com/strawberry-cream.jpg',
            stock: 75,
            lowStockAlert: 15,
            trackInventory: true,
            maxPerOrder: 10,
            tags: ['e-liquid', '30ml', 'strawberry', 'cream'],
          },
          {
            sku: 'MOD001',
            name: 'ProVape 200W Mod',
            description: 'Advanced box mod with temp control',
            category: 'Devices',
            subcategory: 'Mods',
            brand: 'ProVape',
            price: 89.99,
            compareAtPrice: 119.99,
            cost: 45.00,
            taxable: true,
            ageRestricted: true,
            minAge: 21,
            imageUrl: 'https://example.com/provape-mod.jpg',
            stock: 20,
            lowStockAlert: 5,
            trackInventory: true,
            maxPerOrder: 2,
            tags: ['mod', 'device', '200w', 'temperature-control'],
          },
        ],
      },
    },
  });

  // Create Feature Flags
  await prisma.featureFlag.createMany({
    data: [
      {
        key: 'PWA_MODE',
        value: false,
        description: 'Enable PWA mode for restricted jurisdictions',
      },
      {
        key: 'AGE_VERIFICATION',
        value: true,
        description: 'Require age verification for all users',
      },
      {
        key: 'DELIVERY_PROOF',
        value: true,
        description: 'Require proof of delivery with ID scan',
      },
      {
        key: 'SURGE_PRICING',
        value: false,
        description: 'Enable dynamic pricing during high demand',
      },
      {
        key: 'BATCH_DELIVERIES',
        value: true,
        description: 'Allow couriers to handle multiple deliveries',
      },
    ],
  });

  // Create a sample order
  const location = await prisma.location.findFirst({
    where: { merchantId: merchant.id },
  });

  const products = await prisma.product.findMany({
    where: { merchantId: merchant.id },
    take: 2,
  });

  const address = await prisma.address.findFirst({
    where: { userId: consumer1.id },
  });

  if (location && products.length > 0 && address) {
    const order = await prisma.order.create({
      data: {
        orderNumber: 'ORD-2024-0001',
        userId: consumer1.id,
        merchantId: merchant.id,
        locationId: location.id,
        addressId: address.id,
        deliveryType: DeliveryType.ON_DEMAND,
        status: OrderStatus.PREPARING,
        subtotal: 49.98,
        tax: 4.37,
        deliveryFee: 4.99,
        serviceFee: 2.50,
        tip: 5.00,
        total: 66.84,
        estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000),
        items: {
          create: products.slice(0, 2).map(product => ({
            productId: product.id,
            quantity: 1,
            price: product.price,
            total: product.price,
          })),
        },
        events: {
          create: [
            {
              event: 'ORDER_PLACED',
              data: { timestamp: new Date() },
            },
            {
              event: 'PAYMENT_CONFIRMED',
              data: { timestamp: new Date() },
            },
            {
              event: 'MERCHANT_ACCEPTED',
              data: { timestamp: new Date() },
            },
          ],
        },
      },
    });

    console.log(`✅ Created sample order: ${order.orderNumber}`);
  }

  console.log('✅ Database seeded successfully!');
  console.log('\n📧 Test Accounts:');
  console.log('  Admin: admin@example.com / test123');
  console.log('  Consumer (21+): john@example.com / test123');
  console.log('  Consumer (Under 21): jane@example.com / test123');
  console.log('  Courier: driver@example.com / test123');
  console.log('  Merchant: store@example.com / test123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });