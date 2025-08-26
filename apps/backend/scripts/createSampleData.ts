import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createSampleData() {
  try {
    console.log('🏨 Creating sample data...');

    // Create a sample hotel
    const hotel = await prisma.hotel.create({
      data: {
        name: 'Grand Hotel Resort',
        description: 'Luxury resort with amazing amenities',
        address: '123 Resort Street',
        city: 'Bali',
        country: 'Indonesia',
        zipCode: '80361',
        phone: '+62-361-123456',
        email: 'info@grandhotel.com',
        website: 'https://grandhotel.com',
        rating: 4.8,
        totalReviews: 150,
        isActive: true,
      },
    });

    console.log('✅ Hotel created:', hotel.name);

    // Create a room category
    const roomCategory = await prisma.roomCategory.create({
      data: {
        title: 'Deluxe Suite',
        description: 'Spacious suite with ocean view',
        shortDescription: 'Luxury suite with ocean view',
        numberOfBeds: 2,
        bedType: ['1 King Bed', '1 Queen Bed'],
        squareFeet: 800,
        maxOccupancy: 4,
        basePrice: 299.99,
        currency: 'NPR',
        roomFeatures: ['Ocean View', 'Balcony', 'Mountain View'],
        roomStyle: 'Luxury',
        bathroomType: 'En-suite',
        numberOfBathrooms: 2,
        bathroomFeatures: ['Rain Shower', 'Bathtub', 'Bidet'],
        hasKitchen: true,
        kitchenFeatures: ['Refrigerator', 'Microwave', 'Coffee Maker'],
        entertainment: ['TV', 'Netflix', 'Sound System'],
        wifi: true,
        wifiSpeed: 'High-speed',
        workspace: true,
        airConditioning: true,
        heating: true,
        safetyFeatures: ['Smoke Detector', 'Fire Extinguisher', 'Safe'],
        securityFeatures: ['24/7 Security', 'CCTV', 'Key Card Access'],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        cancellationPolicy: 'Flexible',
        instantBookable: true,
        requiresApproval: false,
        isActive: true,
        isPublished: true,
      },
    });

    console.log('✅ Room category created:', roomCategory.title);

    // Create a room
    const room = await prisma.room.create({
      data: {
        hotelId: hotel.id,
        roomCategoryId: roomCategory.id,
        name: 'Ocean View Suite 101',
        description: 'Beautiful suite with ocean view',
        type: 'SUITE',
        capacity: 4,
        price: 299.99,
        isAvailable: true,
        isActive: true,
      },
    });

    console.log('✅ Room created:', room.name);

    // Create a sample user (non-admin) - check if exists first
    let user = await prisma.user.findUnique({
      where: { email: 'guest@example.com' }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: 'guest@example.com',
          password: '$2a$10$dummy.hash.for.testing',
          firstName: 'John',
          lastName: 'Doe',
          role: 'USER',
          phone: '+1-555-0123',
          isActive: true,
        },
      });
      console.log('✅ User created:', user.email);
    } else {
      console.log('✅ User already exists:', user.email);
    }

    // Create a sample booking
    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        hotelId: hotel.id,
        roomId: room.id,
        checkIn: new Date('2024-12-25'),
        checkOut: new Date('2024-12-28'),
        guests: 2,
        totalAmount: 899.97,
        status: 'CONFIRMED',
        specialRequests: 'Early check-in if possible',
      },
    });

    console.log('✅ Booking created:', booking.id);

    console.log('🎉 Sample data created successfully!');
    console.log('📊 Dashboard should now show:');
    console.log('   - 2 users (admin + guest)');
    console.log('   - 1 hotel');
    console.log('   - 1 booking');

  } catch (error) {
    console.error('❌ Error creating sample data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSampleData();
