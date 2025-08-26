import express from 'express';
import { PrismaClient } from '@prisma/client';

const router: express.Router = express.Router();
const prisma = new PrismaClient();

// POST / - Create new room category booking
router.post('/', async (req, res) => {
  try {
    const {
      roomCategoryId,
      customerName,
      customerEmail,
      customerAddress,
      checkIn,
      checkOut,
      guests,
      totalAmount,
      paymentMethod,
      downPayment,
      specialRequests
    } = req.body;

    // Validate required fields
    if (!roomCategoryId || !customerName || !customerEmail || !customerAddress || !checkIn || !checkOut || !guests || !totalAmount || !paymentMethod) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields' 
      });
    }

    // Validate room category exists
    const roomCategory = await prisma.roomCategory.findUnique({
      where: { id: roomCategoryId }
    });

    if (!roomCategory) {
      return res.status(404).json({ 
        success: false, 
        error: 'Room category not found' 
      });
    }

    // Calculate remaining amount
    const remainingAmount = totalAmount - downPayment;

    // Create booking
    const booking = await prisma.roomCategoryBooking.create({
      data: {
        roomCategoryId,
        customerName,
        customerEmail,
        customerAddress,
        checkIn: new Date(checkIn),
        checkOut: new Date(checkOut),
        guests: parseInt(guests),
        totalAmount: parseFloat(totalAmount),
        paymentMethod,
        downPayment: parseFloat(downPayment),
        remainingAmount,
        specialRequests: specialRequests || null
      },
      include: {
        roomCategory: {
          select: {
            title: true,
            basePrice: true,
            currency: true
          }
        }
      }
    });

    res.status(201).json({ 
      success: true, 
      data: booking,
      message: 'Booking created successfully'
    });
  } catch (error) {
    console.error('Error creating room category booking:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create booking' 
    });
  }
});

// GET / - Get all room category bookings
router.get('/', async (req, res) => {
  try {
    const bookings = await prisma.roomCategoryBooking.findMany({
      include: {
        roomCategory: {
          select: {
            title: true,
            basePrice: true,
            currency: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: bookings });
  } catch (error) {
    console.error('Error fetching room category bookings:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch bookings' 
    });
  }
});

// GET /:id - Get single room category booking
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const booking = await prisma.roomCategoryBooking.findUnique({
      where: { id },
      include: {
        roomCategory: {
          select: {
            title: true,
            basePrice: true,
            currency: true,
            description: true,
            images: {
              select: {
                url: true,
                alt: true
              }
            }
          }
        }
      }
    });

    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        error: 'Booking not found' 
      });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    console.error('Error fetching room category booking:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch booking' 
    });
  }
});

// PUT /:id - Update room category booking
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus, specialRequests } = req.body;
    
    // Check if booking exists
    const existingBooking = await prisma.roomCategoryBooking.findUnique({
      where: { id }
    });

    if (!existingBooking) {
      return res.status(404).json({ 
        success: false, 
        error: 'Booking not found' 
      });
    }

    // Update booking
    const updatedBooking = await prisma.roomCategoryBooking.update({
      where: { id },
      data: {
        status: status || existingBooking.status,
        paymentStatus: paymentStatus || existingBooking.paymentStatus,
        specialRequests: specialRequests || existingBooking.specialRequests,
        updatedAt: new Date()
      },
      include: {
        roomCategory: {
          select: {
            title: true,
            basePrice: true,
            currency: true
          }
        }
      }
    });

    res.json({ 
      success: true, 
      data: updatedBooking,
      message: 'Booking updated successfully'
    });
  } catch (error) {
    console.error('Error updating room category booking:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update booking' 
    });
  }
});

// DELETE /:id - Cancel room category booking
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if booking exists
    const existingBooking = await prisma.roomCategoryBooking.findUnique({
      where: { id }
    });

    if (!existingBooking) {
      return res.status(404).json({ 
        success: false, 
        error: 'Booking not found' 
      });
    }

    // Soft delete - mark as cancelled
    await prisma.roomCategoryBooking.update({
      where: { id },
      data: {
        isCancelled: true,
        cancelledAt: new Date(),
        status: 'CANCELLED'
      }
    });

    res.json({ 
      success: true, 
      message: 'Booking cancelled successfully' 
    });
  } catch (error) {
    console.error('Error cancelling room category booking:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to cancel booking' 
    });
  }
});

export default router;





