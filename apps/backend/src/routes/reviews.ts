import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { validateBody, validateQuery } from '../middleware/validation';
import { authenticate, requireUser } from '../middleware/auth';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

// Review schemas
const createReviewSchema = z.object({
  hotelId: z.string().min(1, 'Hotel ID is required'),
  rating: z.number().min(1).max(5, 'Rating must be between 1 and 5'),
  comment: z.string().min(10, 'Comment must be at least 10 characters'),
  cleanliness: z.number().min(1).max(5).optional(),
  service: z.number().min(1).max(5).optional(),
  location: z.number().min(1).max(5).optional(),
  value: z.number().min(1).max(5).optional(),
});

const updateReviewSchema = createReviewSchema.partial();

const reviewQuerySchema = z.object({
  hotelId: z.string().optional(),
  userId: z.string().optional(),
  rating: z.number().min(1).max(5).optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

// Get all reviews
router.get('/', validateQuery(reviewQuerySchema), async (req, res) => {
  try {
    const { hotelId, userId, rating, page = 1, limit = 20 } = req.query;

    const where: any = {};
    if (hotelId) where.hotelId = hotelId;
    if (userId) where.userId = userId;
    if (rating) where.rating = Number(rating);

    const skip = (Number(page) - 1) * Number(limit);

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        skip,
        take: Number(limit),
        include: {
          user: {
            select: { firstName: true, lastName: true, email: true }
          },
          hotel: {
            select: { name: true, city: true, country: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.review.count({ where })
    ]);

    res.json({
      reviews,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Get review by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const review = await prisma.review.findUnique({
      where: { id },
      include: {
        user: {
          select: { firstName: true, lastName: true, email: true }
        },
        hotel: {
          select: { name: true, city: true, country: true }
        }
      }
    });

    if (!review) {
      return res.status(404).json({
        error: 'Review not found',
      });
    }

    res.json(review);
  } catch (error) {
    console.error('Get review error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Create review (authenticated users only)
router.post('/', authenticate, requireUser, validateBody(createReviewSchema), async (req, res) => {
  try {
    const reviewData = req.body;
    const userId = req.user!.userId;

    // Check if user has stayed at this hotel
    const hasBooking = await prisma.booking.findFirst({
      where: {
        userId,
        hotelId: reviewData.hotelId,
        status: { in: ['CHECKED_OUT'] }
      }
    });

    if (!hasBooking) {
      return res.status(403).json({
        error: 'You can only review hotels where you have stayed',
      });
    }

    // Check if user already reviewed this hotel
    const existingReview = await prisma.review.findFirst({
      where: {
        userId,
        hotelId: reviewData.hotelId
      }
    });

    if (existingReview) {
      return res.status(409).json({
        error: 'You have already reviewed this hotel',
      });
    }

    const review = await prisma.review.create({
      data: {
        ...reviewData,
        userId
      },
      include: {
        user: {
          select: { firstName: true, lastName: true, email: true }
        },
        hotel: {
          select: { name: true, city: true, country: true }
        }
      }
    });

    // Update hotel rating
    await updateHotelRating(reviewData.hotelId);

    res.status(201).json({
      message: 'Review created successfully',
      review,
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Update review (owner only)
router.put('/:id', authenticate, requireUser, validateBody(updateReviewSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const userId = req.user!.userId;

    // Check if review exists and belongs to user
    const existingReview = await prisma.review.findFirst({
      where: { id, userId }
    });

    if (!existingReview) {
      return res.status(404).json({
        error: 'Review not found or you do not have permission to edit it',
      });
    }

    const review = await prisma.review.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: { firstName: true, lastName: true, email: true }
        },
        hotel: {
          select: { name: true, city: true, country: true }
        }
      }
    });

    // Update hotel rating
    await updateHotelRating(review.hotelId);

    res.json({
      message: 'Review updated successfully',
      review,
    });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Delete review (owner or admin only)
router.delete('/:id', authenticate, requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    // Check if review exists
    const review = await prisma.review.findUnique({
      where: { id }
    });

    if (!review) {
      return res.status(404).json({
        error: 'Review not found',
      });
    }

    // Check if user can delete (owner or admin)
    if (review.userId !== userId && userRole !== 'ADMIN') {
      return res.status(403).json({
        error: 'You do not have permission to delete this review',
      });
    }

    await prisma.review.delete({ where: { id } });

    // Update hotel rating
    await updateHotelRating(review.hotelId);

    res.json({
      message: 'Review deleted successfully',
    });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Helper function to update hotel rating
async function updateHotelRating(hotelId: string) {
  try {
    const reviews = await prisma.review.findMany({
      where: { hotelId },
      select: { rating: true }
    });

    if (reviews.length > 0) {
      const avgRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
      
      await prisma.hotel.update({
        where: { id: hotelId },
        data: { rating: Math.round(avgRating * 10) / 10 }
      });
    }
  } catch (error) {
    console.error('Error updating hotel rating:', error);
  }
}

export default router;
