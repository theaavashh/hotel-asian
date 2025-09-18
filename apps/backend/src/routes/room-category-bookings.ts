import express from 'express';
import { PrismaClient } from '@prisma/client';

const router: express.Router = express.Router();
const prisma = new PrismaClient();

// POST / - Create new room category booking (supports multi-room)
router.post('/', async (req, res) => {
  try {
    const {
      // Multi-room booking support
      bookingItems, // Array of room bookings
      // Single room booking (legacy support)
      roomCategoryId,
      // New Hotel Asian aligned fields
      firstName,
      lastName,
      email,
      phone,
      address,
      // Legacy fields for backward compatibility
      customerName,
      customerEmail,
      customerAddress,
      // Booking details
      checkIn,
      checkOut,
      checkInTime,
      checkOutTime,
      adults,
      children,
      guests,
      selectedRoom,
      totalAmount,
      paymentMethod,
      downPayment,
      specialRequests
    } = req.body;

    // Handle both new and legacy field formats
    const finalFirstName = firstName || (customerName ? customerName.split(' ')[0] : '');
    const finalLastName = lastName || (customerName ? customerName.split(' ').slice(1).join(' ') : '');
    const finalEmail = email || customerEmail;
    const finalAddress = address || customerAddress;

    // Determine if this is a multi-room or single-room booking
    const isMultiRoom = bookingItems && Array.isArray(bookingItems) && bookingItems.length > 0;
    
    if (isMultiRoom) {
      // Multi-room booking validation
      if (!finalFirstName || !finalEmail || !finalAddress || !checkIn || !checkOut || !totalAmount || !paymentMethod) {
        return res.status(400).json({ 
          success: false, 
          error: 'Missing required fields for multi-room booking',
          details: {
            firstName: !!finalFirstName,
            email: !!finalEmail,
            address: !!finalAddress,
            checkIn: !!checkIn,
            checkOut: !!checkOut,
            totalAmount: !!totalAmount,
            paymentMethod: !!paymentMethod,
            bookingItems: bookingItems?.length || 0
          }
        });
      }

      // Validate each booking item
      for (const item of bookingItems) {
        if (!item.roomCategoryId || !item.roomPrice || !item.guests) {
          return res.status(400).json({ 
            success: false, 
            error: 'Invalid booking item - missing roomCategoryId, roomPrice, or guests'
          });
        }
      }
    } else {
      // Single room booking validation (legacy)
      if (!roomCategoryId || !finalFirstName || !finalEmail || !finalAddress || !checkIn || !checkOut || !guests || !totalAmount || !paymentMethod) {
        console.error('Missing required fields:', {
          roomCategoryId: !!roomCategoryId,
          firstName: !!finalFirstName,
          email: !!finalEmail,
          address: !!finalAddress,
          checkIn: !!checkIn,
          checkOut: !!checkOut,
          guests: !!guests,
          totalAmount: !!totalAmount,
          paymentMethod: !!paymentMethod
        });
        return res.status(400).json({ 
          success: false, 
          error: 'Missing required fields',
          details: {
            roomCategoryId: !!roomCategoryId,
            firstName: !!finalFirstName,
            email: !!finalEmail,
            address: !!finalAddress,
            checkIn: !!checkIn,
            checkOut: !!checkOut,
            guests: !!guests,
            totalAmount: !!totalAmount,
            paymentMethod: !!paymentMethod
          }
        });
      }
    }

    // Validate room categories exist
    if (isMultiRoom) {
      // Validate all room categories in booking items
      for (const item of bookingItems) {
        const roomCategory = await prisma.roomCategory.findUnique({
          where: { id: item.roomCategoryId }
        });
        if (!roomCategory) {
          return res.status(404).json({ 
            success: false, 
            error: `Room category not found: ${item.roomCategoryId}` 
          });
        }
      }
    } else {
      // Validate single room category
      const roomCategory = await prisma.roomCategory.findUnique({
        where: { id: roomCategoryId }
      });
      if (!roomCategory) {
        return res.status(404).json({ 
          success: false, 
          error: 'Room category not found' 
        });
      }
    }

    // Calculate remaining amount
    const remainingAmount = totalAmount - downPayment;

    // Create booking with new schema
    console.log('Creating booking with data:', {
      isMultiRoom,
      bookingItems: isMultiRoom ? bookingItems : null,
      roomCategoryId: isMultiRoom ? null : roomCategoryId,
      firstName: finalFirstName,
      lastName: finalLastName,
      email: finalEmail,
      phone: phone || null,
      address: finalAddress,
      checkIn: new Date(checkIn),
      checkOut: new Date(checkOut),
      checkInTime: checkInTime || null,
      checkOutTime: checkOutTime || null,
      adults: parseInt(adults) || 1,
      children: parseInt(children) || 0,
      guests: parseInt(guests),
      selectedRoom: selectedRoom || null,
      totalAmount: parseFloat(totalAmount),
      paymentMethod,
      downPayment: parseFloat(downPayment),
      remainingAmount,
      specialRequests: specialRequests || null
    });

    // Create the main booking record
    const booking = await prisma.roomCategoryBooking.create({
      data: {
        // New Hotel Asian aligned fields
        firstName: finalFirstName,
        lastName: finalLastName,
        email: finalEmail,
        phone: phone || null,
        address: finalAddress,
        // Legacy fields for backward compatibility
        customerName: `${finalFirstName} ${finalLastName}`.trim(),
        customerEmail: finalEmail,
        customerAddress: finalAddress,
        // Booking details
        checkIn: new Date(checkIn),
        checkOut: new Date(checkOut),
        checkInTime: checkInTime || null,
        checkOutTime: checkOutTime || null,
        adults: parseInt(adults) || 1,
        children: parseInt(children) || 0,
        guests: parseInt(guests),
        totalAmount: parseFloat(totalAmount),
        paymentMethod,
        downPayment: parseFloat(downPayment),
        remainingAmount,
        specialRequests: specialRequests || null
      }
    });

    // Create booking items
    if (isMultiRoom) {
      // Create multiple booking items
      for (const item of bookingItems) {
        await prisma.roomCategoryBookingItem.create({
          data: {
            bookingId: booking.id,
            roomCategoryId: item.roomCategoryId,
            selectedRoom: item.selectedRoom || null,
            roomPrice: parseFloat(item.roomPrice),
            adults: parseInt(item.adults) || 1,
            children: parseInt(item.children) || 0,
            guests: parseInt(item.guests),
            specialRequests: item.specialRequests || null
          }
        });
      }
    } else {
      // Create single booking item for legacy support
      await prisma.roomCategoryBookingItem.create({
        data: {
          bookingId: booking.id,
          roomCategoryId: roomCategoryId,
          selectedRoom: selectedRoom || null,
          roomPrice: parseFloat(totalAmount),
          adults: parseInt(adults) || 1,
          children: parseInt(children) || 0,
          guests: parseInt(guests),
          specialRequests: specialRequests || null
        }
      });
    }

    // Fetch the complete booking with items
    const completeBooking = await prisma.roomCategoryBooking.findUnique({
      where: { id: booking.id },
      include: {
        bookingItems: {
          include: {
            roomCategory: {
              select: {
                title: true,
                basePrice: true,
                currency: true
              }
            }
          }
        }
      }
    });

    console.log('Booking created successfully:', booking.id);

    res.status(201).json({ 
      success: true, 
      data: completeBooking,
      message: isMultiRoom ? 'Multi-room booking created successfully' : 'Booking created successfully'
    });
  } catch (error) {
    console.error('Error creating room category booking:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create booking',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET / - Get all room category bookings
router.get('/', async (req, res) => {
  try {
    const bookings = await prisma.roomCategoryBooking.findMany({
      include: {
        bookingItems: {
          include: {
            roomCategory: {
              select: {
                title: true,
                basePrice: true,
                currency: true
              }
            }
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
        bookingItems: {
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





