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
    const uploadDir = path.join(__dirname, '../../uploads/room-categories');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000000);
    const ext = path.extname(file.originalname);
    cb(null, `room-category-${timestamp}-${random}${ext}`);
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

// GET / - Get all room categories
router.get('/', async (req, res) => {
  try {
    const categories = await prisma.roomCategory.findMany({
      where: { isActive: true },
      include: {
        images: {
          orderBy: { order: 'asc' }
        },
        amenities: true,
        _count: {
          select: { rooms: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('Error fetching room categories:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch room categories' });
  }
});

// GET /:id - Get single room category
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const category = await prisma.roomCategory.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { order: 'asc' }
        },
        amenities: true,
        _count: {
          select: { rooms: true }
        }
      }
    });

    if (!category) {
      return res.status(404).json({ success: false, error: 'Room category not found' });
    }

    res.json({ success: true, data: category });
  } catch (error) {
    console.error('Error fetching room category:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch room category' });
  }
});

// POST / - Create new room category
router.post('/', upload.array('images', 10), async (req, res) => {
  try {
    const { 
      title, 
      description, 
      shortDescription,
      numberOfBeds, 
      bedType,
      squareFeet, 
      maxOccupancy,
      minStay,
      maxStay,
      basePrice,
      weekendPrice,
      holidayPrice,
      currency,
      roomFeatures,
      roomStyle,
      floorNumber,
      hasElevator,
      isWheelchairAccessible,
      bathroomType,
      numberOfBathrooms,
      bathroomFeatures,
      hasKitchen,
      kitchenFeatures,
      diningArea,
      entertainment,
      wifi,
      wifiSpeed,
      workspace,
      airConditioning,
      heating,
      climateControl,
      safetyFeatures,
      securityFeatures,
      accessibilityFeatures,
      checkInTime,
      checkOutTime,
      earlyCheckIn,
      lateCheckOut,
      smokingPolicy,
      petPolicy,
      partyPolicy,
      cancellationPolicy,
      instantBookable,
      requiresApproval,
      houseRules,
      nearbyAttractions,
      transportation,
      metaTitle,
      metaDescription,
      keywords,
      featured,
      popular,
      isActive,
      isPublished,
      sortOrder,
      amenities 
    } = req.body;
    
    if (!title || !description) {
      return res.status(400).json({ success: false, error: 'Title and description are required' });
    }

    // Parse array fields from JSON strings
    const parseArrayField = (field: any) => {
      if (!field) return [];
      try {
        return typeof field === 'string' ? JSON.parse(field) : field;
      } catch (e) {
        console.warn('Failed to parse field JSON:', e);
        return [];
      }
    };

    const parseBooleanField = (field: any) => {
      if (typeof field === 'string') {
        return field === 'true';
      }
      return Boolean(field);
    };

    const parseNumberField = (field: any) => {
      if (!field) return 0;
      return parseInt(field) || 0;
    };

    // Create room category
    const category = await prisma.roomCategory.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        shortDescription: shortDescription?.trim(),
        numberOfBeds: parseNumberField(numberOfBeds),
        bedType: parseArrayField(bedType),
        squareFeet: parseNumberField(squareFeet),
        maxOccupancy: parseNumberField(maxOccupancy),
        minStay: parseNumberField(minStay),
        maxStay: parseNumberField(maxStay),
        basePrice: parseFloat(basePrice) || 0,
        weekendPrice: weekendPrice ? parseFloat(weekendPrice) : null,
        holidayPrice: holidayPrice ? parseFloat(holidayPrice) : null,
        currency: currency || 'USD',
        roomFeatures: parseArrayField(roomFeatures),
        roomStyle: roomStyle?.trim(),
        floorNumber: floorNumber ? parseNumberField(floorNumber) : null,
        hasElevator: parseBooleanField(hasElevator),
        isWheelchairAccessible: parseBooleanField(isWheelchairAccessible),
        bathroomType: bathroomType || 'Private',
        numberOfBathrooms: parseNumberField(numberOfBathrooms),
        bathroomFeatures: parseArrayField(bathroomFeatures),
        hasKitchen: parseBooleanField(hasKitchen),
        kitchenFeatures: parseArrayField(kitchenFeatures),
        diningArea: parseBooleanField(diningArea),
        entertainment: parseArrayField(entertainment),
        wifi: parseBooleanField(wifi),
        wifiSpeed: wifiSpeed?.trim(),
        workspace: parseBooleanField(workspace),
        airConditioning: parseBooleanField(airConditioning),
        heating: parseBooleanField(heating),
        climateControl: climateControl?.trim(),
        safetyFeatures: parseArrayField(safetyFeatures),
        securityFeatures: parseArrayField(securityFeatures),
        accessibilityFeatures: parseArrayField(accessibilityFeatures),
        checkInTime: checkInTime || '15:00',
        checkOutTime: checkOutTime || '11:00',
        earlyCheckIn: parseBooleanField(earlyCheckIn),
        lateCheckOut: parseBooleanField(lateCheckOut),
        smokingPolicy: smokingPolicy || 'No Smoking',
        petPolicy: petPolicy || 'No Pets',
        partyPolicy: partyPolicy || 'No Parties',
        cancellationPolicy: cancellationPolicy || 'Flexible',
        instantBookable: parseBooleanField(instantBookable),
        requiresApproval: parseBooleanField(requiresApproval),
        houseRules: parseArrayField(houseRules),
        nearbyAttractions: parseArrayField(nearbyAttractions),
        transportation: parseArrayField(transportation),
        metaTitle: metaTitle?.trim(),
        metaDescription: metaDescription?.trim(),
        keywords: parseArrayField(keywords),
        featured: parseBooleanField(featured),
        popular: parseBooleanField(popular),
        isActive: parseBooleanField(isActive),
        isPublished: parseBooleanField(isPublished),
        sortOrder: parseNumberField(sortOrder)
      }
    });

    // Create amenities
    const parsedAmenities = parseArrayField(amenities);
    if (parsedAmenities && Array.isArray(parsedAmenities)) {
      const amenityData = parsedAmenities.map((name: string, index: number) => ({
        roomCategoryId: category.id,
        name: name.trim(),
        description: `Amenity for ${title}`,
        icon: 'default-icon'
      }));

      await prisma.roomCategoryAmenity.createMany({
        data: amenityData
      });
    }

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      const imageData = (req.files as Express.Multer.File[]).map((file, index) => ({
        roomCategoryId: category.id,
        url: `/uploads/room-categories/${file.filename}`,
        alt: `${title} - Image ${index + 1}`,
        isPrimary: index === 0, // First image is primary
        order: index
      }));

      await prisma.roomCategoryImage.createMany({
        data: imageData
      });
    }

    // Fetch the complete category with relations
    const completeCategory = await prisma.roomCategory.findUnique({
      where: { id: category.id },
      include: {
        images: {
          orderBy: { order: 'asc' }
        },
        amenities: true,
        _count: {
          select: { rooms: true }
        }
      }
    });

    res.status(201).json({ success: true, data: completeCategory });
  } catch (error) {
    console.error('Error creating room category:', error);
    res.status(500).json({ success: false, error: 'Failed to create room category' });
  }
});

// PUT /:id - Update room category
router.put('/:id', upload.array('images', 10), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, numberOfBeds, squareFeet, amenities } = req.body;
    
    // Check if category exists
    const existingCategory = await prisma.roomCategory.findUnique({
      where: { id }
    });

    if (!existingCategory) {
      return res.status(404).json({ success: false, error: 'Room category not found' });
    }

    // Update basic info
    const updatedCategory = await prisma.roomCategory.update({
      where: { id },
      data: {
        title: title?.trim() || existingCategory.title,
        description: description?.trim() || existingCategory.description,
        numberOfBeds: numberOfBeds ? parseInt(numberOfBeds) : existingCategory.numberOfBeds,
        squareFeet: squareFeet ? parseInt(squareFeet) : existingCategory.squareFeet,
        updatedAt: new Date()
      }
    });

    // Parse amenities from JSON string
    let parsedAmenities = [];
    if (amenities) {
      try {
        parsedAmenities = JSON.parse(amenities);
      } catch (e) {
        console.warn('Failed to parse amenities JSON:', e);
        parsedAmenities = [];
      }
    }

    // Update amenities
    if (parsedAmenities && Array.isArray(parsedAmenities)) {
      // Remove existing amenities
      await prisma.roomCategoryAmenity.deleteMany({
        where: { roomCategoryId: id }
      });

      // Create new amenities
      const amenityData = parsedAmenities.map((name: string) => ({
        roomCategoryId: id,
        name: name.trim(),
        description: `Amenity for ${updatedCategory.title}`,
        icon: 'default-icon'
      }));

      await prisma.roomCategoryAmenity.createMany({
        data: amenityData
      });
    }

    // Handle new image uploads
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      const imageData = req.files.map((file, index) => ({
        roomCategoryId: id,
        url: `/uploads/room-categories/${file.filename}`,
        alt: `${updatedCategory.title} - Image ${index + 1}`,
        isPrimary: false,
        order: 999 + index // Add to end
      }));

      await prisma.roomCategoryImage.createMany({
        data: imageData
      });
    }

    // Fetch the complete updated category
    const completeCategory = await prisma.roomCategory.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { order: 'asc' }
        },
        amenities: true,
        _count: {
          select: { rooms: true }
        }
      }
    });

    res.json({ success: true, data: completeCategory });
  } catch (error) {
    console.error('Error updating room category:', error);
    res.status(500).json({ success: false, error: 'Failed to update room category' });
  }
});

// DELETE /:id - Delete room category
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if category exists
    const existingCategory = await prisma.roomCategory.findUnique({
      where: { id },
      include: { _count: { select: { rooms: true } } }
    });

    if (!existingCategory) {
      return res.status(404).json({ success: false, error: 'Room category not found' });
    }

    // Check if category has rooms
    if (existingCategory._count.rooms > 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Cannot delete category with existing rooms' 
      });
    }

    // Soft delete - set isActive to false
    await prisma.roomCategory.update({
      where: { id },
      data: { isActive: false }
    });

    res.json({ success: true, message: 'Room category deleted successfully' });
  } catch (error) {
    console.error('Error deleting room category:', error);
    res.status(500).json({ success: false, error: 'Failed to delete room category' });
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
      await prisma.roomCategoryImage.update({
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
    
    const image = await prisma.roomCategoryImage.findUnique({
      where: { id: imageId },
      include: { roomCategory: true }
    });

    if (!image || image.roomCategoryId !== id) {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }

    // Delete image file
    const filePath = path.join(__dirname, '../../uploads/room-categories', path.basename(image.url));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await prisma.roomCategoryImage.delete({
      where: { id: imageId }
    });

    res.json({ success: true, message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ success: false, error: 'Failed to delete image' });
  }
});

export default router;
