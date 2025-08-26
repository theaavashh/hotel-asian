import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';

const router: express.Router = express.Router();
const prisma = new PrismaClient();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/rooms');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000000);
    const ext = path.extname(file.originalname);
    cb(null, `room-${timestamp}-${random}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// GET / - Get all rooms
router.get('/', async (req, res) => {
  try {
    const rooms = await prisma.room.findMany({
      where: { isActive: true },
      include: {
        images: {
          orderBy: { order: 'asc' }
        },
        roomCategory: true,
        hotel: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { roomNumber: 'asc' }
    });

    res.json({ success: true, data: rooms });
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch rooms' });
  }
});

// GET /:id - Get single room
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { order: 'asc' }
        },
        roomCategory: true,
        hotel: true,
        amenities: true
      }
    });

    if (!room) {
      return res.status(404).json({ success: false, error: 'Room not found' });
    }

    res.json({ success: true, data: room });
  } catch (error) {
    console.error('Error fetching room:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch room' });
  }
});

// POST / - Create new room
router.post('/', upload.array('images', 10), async (req, res) => {
  try {
    const { 
      roomNumber, 
      name, 
      description, 
      roomCategoryId, 
      capacity, 
      price, 
      discount,
      imageCategories,
      amenities
    } = req.body;
    
    if (!roomNumber || !roomCategoryId) {
      return res.status(400).json({ success: false, error: 'Room number and category are required' });
    }

    // Check if room number already exists
    const existingRoom = await prisma.room.findFirst({
      where: { roomNumber: roomNumber.trim() }
    });

    if (existingRoom) {
      return res.status(400).json({ success: false, error: 'Room number already exists' });
    }

    // Create room
    const room = await prisma.room.create({
      data: {
        roomNumber: roomNumber.trim(),
        name: name?.trim() || '',
        description: description?.trim() || '',
        roomCategoryId,
        capacity: parseInt(capacity) || 1,
        price: parseFloat(price) || 0,
        discount: parseFloat(discount) || 0,
        isAvailable: true,
        isActive: true,
        hotelId: 'default-hotel-id', // You can make this dynamic based on your needs
        // Note: amenities field needs to be added to Room model in Prisma schema
        // For now, we'll handle it as a string array in the request
        // amenities: amenities ? JSON.parse(amenities) : []
      }
    });

    // Handle image uploads with categories
    if (req.files && req.files.length > 0) {
      const imageData = (req.files as Express.Multer.File[]).map((file, index) => ({
        roomId: room.id,
        url: `/uploads/rooms/${file.filename}`,
        alt: `${roomNumber} - ${name || 'Room'} - Image ${index + 1}`,
        category: imageCategories?.[index] || 'Other',
        order: index
      }));

      await prisma.roomImage.createMany({
        data: imageData
      });
    }

    // Fetch the complete room with relations
    const completeRoom = await prisma.room.findUnique({
      where: { id: room.id },
      include: {
        images: {
          orderBy: { order: 'asc' }
        },
        roomCategory: true,
        hotel: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.status(201).json({ success: true, data: completeRoom });
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({ success: false, error: 'Failed to create room' });
  }
});

// PUT /:id - Update room
router.put('/:id', upload.array('images', 10), async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      roomNumber, 
      name, 
      description, 
      roomCategoryId, 
      capacity, 
      price, 
      discount,
      imageCategories,
      amenities
    } = req.body;
    
    // Check if room exists
    const existingRoom = await prisma.room.findUnique({
      where: { id }
    });

    if (!existingRoom) {
      return res.status(404).json({ success: false, error: 'Room not found' });
    }

    // Check if room number is being changed and if it already exists
    if (roomNumber && roomNumber !== existingRoom.roomNumber) {
      const duplicateRoom = await prisma.room.findFirst({
        where: { 
          roomNumber: roomNumber.trim(),
          id: { not: id }
        }
      });

      if (duplicateRoom) {
        return res.status(400).json({ success: false, error: 'Room number already exists' });
      }
    }

    // Update room
    const updatedRoom = await prisma.room.update({
      where: { id },
      data: {
        roomNumber: roomNumber?.trim() || existingRoom.roomNumber,
        name: name?.trim() || existingRoom.name,
        description: description?.trim() || existingRoom.description,
        roomCategoryId: roomCategoryId || existingRoom.roomCategoryId,
        capacity: capacity ? parseInt(capacity) : existingRoom.capacity,
        price: price ? parseFloat(price) : existingRoom.price,
        discount: discount ? parseFloat(discount) : existingRoom.discount,
        // Note: amenities field needs to be added to Room model in Prisma schema
        // For now, we'll handle it as a string array in the request
        // amenities: amenities ? JSON.parse(amenities) : existingRoom.amenities,
        updatedAt: new Date()
      }
    });

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      const imageData = (req.files as Express.Multer.File[]).map((file, index) => ({
        roomId: id,
        url: `/uploads/rooms/${file.filename}`,
        alt: `${updatedRoom.roomNumber} - ${updatedRoom.name || 'Room'} - Image ${index + 1}`,
        category: imageCategories?.[index] || 'Other',
        order: 999 + index // Add to end
      }));

      await prisma.roomImage.createMany({
        data: imageData
      });
    }

    // Fetch the complete updated room
    const completeRoom = await prisma.room.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { order: 'asc' }
        },
        roomCategory: true,
        hotel: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.json({ success: true, data: completeRoom });
  } catch (error) {
    console.error('Error updating room:', error);
    res.status(500).json({ success: false, error: 'Failed to update room' });
  }
});

// DELETE /:id - Delete room
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if room exists
    const existingRoom = await prisma.room.findUnique({
      where: { id },
      include: { _count: { select: { bookings: true } } }
    });

    if (!existingRoom) {
      return res.status(404).json({ success: false, error: 'Room not found' });
    }

    // Check if room has bookings
    if (existingRoom._count.bookings > 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Cannot delete room with existing bookings' 
      });
    }

    // Soft delete - set isActive to false
    await prisma.room.update({
      where: { id },
      data: { isActive: false }
    });

    res.json({ success: true, message: 'Room deleted successfully' });
  } catch (error) {
    console.error('Error deleting room:', error);
    res.status(500).json({ success: false, error: 'Failed to delete room' });
  }
});

// PUT /:id/images/reorder - Reorder images
router.put('/:id/images/reorder', async (req, res) => {
  try {
    const { id } = req.params;
    const { imageIds } = req.body; // Array of image IDs in new order
    
    if (!imageIds || !Array.isArray(imageIds)) {
      return res.status(400).json({ success: false, error: 'Image IDs array is required' });
    }

    // Update image order
    for (let i = 0; i < imageIds.length; i++) {
      await prisma.roomImage.update({
        where: { id: imageIds[i] },
        data: { order: i }
      });
    }

    res.json({ success: true, message: 'Image order updated successfully' });
  } catch (error) {
    console.error('Error reordering images:', error);
    res.status(500).json({ success: false, error: 'Failed to reorder images' });
  }
});

// DELETE /:id/images/:imageId - Delete specific image
router.delete('/:id/images/:imageId', async (req, res) => {
  try {
    const { id, imageId } = req.params;
    
    const image = await prisma.roomImage.findUnique({
      where: { id: imageId },
      include: { room: true }
    });

    if (!image || image.roomId !== id) {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }

    // Delete image file
    const filePath = path.join(__dirname, '../../uploads/rooms', path.basename(image.url));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await prisma.roomImage.delete({
      where: { id: imageId }
    });

    res.json({ success: true, message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ success: false, error: 'Failed to delete image' });
  }
});

export default router;
