import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { validateBody, validateQuery } from '../middleware/validation';
import { createHotelSchema, updateHotelSchema, hotelQuerySchema } from '../schemas/hotel';

const router = Router();
const prisma = new PrismaClient();

// Get all hotels
router.get('/', validateQuery(hotelQuerySchema), async (req, res) => {
  try {
    const { city, country, minRating, maxPrice, page = 1, limit = 20 } = req.query;

    const where: any = { isActive: true };
    
    if (city) where.city = { contains: city as string, mode: 'insensitive' };
    if (country) where.country = { contains: country as string, mode: 'insensitive' };
    if (minRating) where.rating = { gte: Number(minRating) };

    const skip = (Number(page) - 1) * Number(limit);

    const [hotels, total] = await Promise.all([
      prisma.hotel.findMany({
        where,
        skip,
        take: Number(limit),
        include: {
          rooms: {
            where: { isActive: true },
            select: { id: true, price: true, type: true }
          },
          amenities: true,
          images: true,
        },
        orderBy: { rating: 'desc' }
      }),
      prisma.hotel.count({ where })
    ]);

    res.json({
      hotels,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get hotels error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Get hotel by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const hotel = await prisma.hotel.findFirst({
      where: { id, isActive: true },
      include: {
        rooms: {
          where: { isActive: true },
          include: {
            amenities: true,
            images: true,
          }
        },
        amenities: true,
        images: true,
        reviews: {
          include: {
            user: {
              select: { firstName: true, lastName: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!hotel) {
      return res.status(404).json({
        error: 'Hotel not found',
      });
    }

    res.json(hotel);
  } catch (error) {
    console.error('Get hotel error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Create hotel (admin only)
router.post('/', validateBody(createHotelSchema), async (req, res) => {
  try {
    const hotelData = req.body;

    const hotel = await prisma.hotel.create({
      data: hotelData,
      include: {
        rooms: true,
        amenities: true,
        images: true,
      }
    });

    res.status(201).json({
      message: 'Hotel created successfully',
      hotel,
    });
  } catch (error) {
    console.error('Create hotel error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Update hotel (admin only)
router.put('/:id', validateBody(updateHotelSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const hotel = await prisma.hotel.update({
      where: { id },
      data: updateData,
      include: {
        rooms: true,
        amenities: true,
        images: true,
      }
    });

    res.json({
      message: 'Hotel updated successfully',
      hotel,
    });
  } catch (error) {
    console.error('Update hotel error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Delete hotel (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.hotel.update({
      where: { id },
      data: { isActive: false }
    });

    res.json({
      message: 'Hotel deleted successfully',
    });
  } catch (error) {
    console.error('Delete hotel error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

export default router;
