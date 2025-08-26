import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { validateBody, validateQuery } from '../middleware/validation';
import { authenticate, requireUser } from '../middleware/auth';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

// Payment schemas
const createPaymentSchema = z.object({
  bookingId: z.string().min(1, 'Booking ID is required'),
  amount: z.number().positive('Amount must be positive'),
  currency: z.string().default('USD'),
  paymentMethod: z.enum(['CREDIT_CARD', 'DEBIT_CARD', 'PAYPAL', 'BANK_TRANSFER', 'CASH']),
  paymentDetails: z.object({
    cardNumber: z.string().optional(),
    cardType: z.string().optional(),
    expiryDate: z.string().optional(),
    cvv: z.string().optional(),
    accountNumber: z.string().optional(),
    routingNumber: z.string().optional(),
  }).optional(),
});

const updatePaymentSchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED', 'CANCELLED']),
  transactionId: z.string().optional(),
  notes: z.string().optional(),
});

const paymentQuerySchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED', 'CANCELLED']).optional(),
  bookingId: z.string().optional(),
  userId: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

// Get all payments (admin only or user's own payments)
router.get('/', authenticate, validateQuery(paymentQuerySchema), async (req, res) => {
  try {
    const { status, bookingId, userId, startDate, endDate, page = 1, limit = 20 } = req.query;
    const currentUserId = req.user!.userId;
    const currentUserRole = req.user!.role;

    const where: any = {};
    
    // If not admin, only show user's own payments
    if (currentUserRole !== 'ADMIN') {
      where.userId = currentUserId;
    }
    
    if (status) where.status = status;
    if (bookingId) where.bookingId = bookingId;
    if (userId && currentUserRole === 'ADMIN') where.userId = userId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: Number(limit),
        include: {
          booking: {
            select: {
              id: true,
              checkIn: true,
              checkOut: true,
              hotel: { select: { name: true, city: true } },
              room: { select: { type: true } }
            }
          },
          user: {
            select: { firstName: true, lastName: true, email: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.payment.count({ where })
    ]);

    res.json({
      payments,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Get payment by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user!.userId;
    const currentUserRole = req.user!.role;

    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        booking: {
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            hotel: { select: { name: true, city: true, country: true } },
            room: { select: { type: true, price: true } }
          }
        },
        user: {
          select: { firstName: true, lastName: true, email: true }
        }
      }
    });

    if (!payment) {
      return res.status(404).json({
        error: 'Payment not found',
      });
    }

    // Check if user can access this payment
    if (payment.userId !== currentUserId && currentUserRole !== 'ADMIN') {
      return res.status(403).json({
        error: 'You do not have permission to view this payment',
      });
    }

    res.json(payment);
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Create payment
router.post('/', authenticate, requireUser, validateBody(createPaymentSchema), async (req, res) => {
  try {
    const paymentData = req.body;
    const userId = req.user!.userId;

    // Check if booking exists and belongs to user
    const booking = await prisma.booking.findFirst({
      where: {
        id: paymentData.bookingId,
        userId
      },
      include: {
        room: { select: { price: true } }
      }
    });

    if (!booking) {
      return res.status(404).json({
        error: 'Booking not found or you do not have permission to pay for it',
      });
    }

    // Check if payment already exists for this booking
    const existingPayment = await prisma.payment.findFirst({
      where: { bookingId: paymentData.bookingId }
    });

    if (existingPayment) {
      return res.status(409).json({
        error: 'Payment already exists for this booking',
      });
    }

    // Validate amount
    if (paymentData.amount !== booking.room.price) {
      return res.status(400).json({
        error: 'Payment amount does not match booking amount',
        expected: booking.room.price,
        received: paymentData.amount
      });
    }

    // Create payment
    const payment = await prisma.payment.create({
      data: {
        ...paymentData,
        userId,
        status: 'PENDING'
      },
      include: {
        booking: {
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            hotel: { select: { name: true, city: true } },
            room: { select: { type: true, price: true } }
          }
        },
        user: {
          select: { firstName: true, lastName: true, email: true }
        }
      }
    });

    // Update booking status
    await prisma.booking.update({
      where: { id: paymentData.bookingId },
      data: { status: 'CONFIRMED' }
    });

    res.status(201).json({
      message: 'Payment created successfully',
      payment,
    });
  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Update payment status (admin only)
router.put('/:id', authenticate, requireUser, validateBody(updatePaymentSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const currentUserId = req.user!.userId;
    const currentUserRole = req.user!.role;

    // Check if payment exists
    const payment = await prisma.payment.findUnique({
      where: { id }
    });

    if (!payment) {
      return res.status(404).json({
        error: 'Payment not found',
      });
    }

    // Only admin or payment owner can update
    if (payment.userId !== currentUserId && currentUserRole !== 'ADMIN') {
      return res.status(403).json({
        error: 'You do not have permission to update this payment',
      });
    }

    // If updating to completed, update booking status
    if (updateData.status === 'COMPLETED') {
      await prisma.booking.update({
        where: { id: payment.bookingId },
        data: { status: 'CONFIRMED' }
      });
    }

    const updatedPayment = await prisma.payment.update({
      where: { id },
      data: updateData,
      include: {
        booking: {
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            hotel: { select: { name: true, city: true } },
            room: { select: { type: true, price: true } }
          }
        },
        user: {
          select: { firstName: true, lastName: true, email: true }
        }
      }
    });

    res.json({
      message: 'Payment updated successfully',
      payment: updatedPayment,
    });
  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Process payment (simulate payment processing)
router.post('/:id/process', authenticate, requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user!.userId;
    const currentUserRole = req.user!.role;

    // Check if payment exists
    const payment = await prisma.payment.findUnique({
      where: { id }
    });

    if (!payment) {
      return res.status(404).json({
        error: 'Payment not found',
      });
    }

    // Only admin or payment owner can process
    if (payment.userId !== currentUserId && currentUserRole !== 'ADMIN') {
      return res.status(403).json({
        error: 'You do not have permission to process this payment',
      });
    }

    if (payment.status !== 'PENDING') {
      return res.status(400).json({
        error: 'Payment is not in pending status',
      });
    }

    // Simulate payment processing
    const isSuccess = Math.random() > 0.1; // 90% success rate

    if (isSuccess) {
      // Update payment status
      await prisma.payment.update({
        where: { id },
        data: { 
          status: 'COMPLETED',
          transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        }
      });

      // Update booking status
      await prisma.booking.update({
        where: { id: payment.bookingId },
        data: { status: 'CONFIRMED' }
      });

      res.json({
        message: 'Payment processed successfully',
        status: 'COMPLETED',
        transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      });
    } else {
      // Update payment status to failed
      await prisma.payment.update({
        where: { id },
        data: { 
          status: 'FAILED',
          notes: 'Payment processing failed'
        }
      });

      res.status(400).json({
        message: 'Payment processing failed',
        status: 'FAILED'
      });
    }
  } catch (error) {
    console.error('Process payment error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

export default router;
