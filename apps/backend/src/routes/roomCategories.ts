import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all room categories
router.get('/', async (req, res) => {
  try {
    const categories = await prisma.roomCategory.findMany({
      where: { isActive: true },
      include: {
        amenities: true,
        images: true,
        rooms: true,
        reviews: true,
        policies: true,
        seasonalRates: true,
      },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(categories);
  } catch (error) {
    console.error('Error fetching room categories:', error);
    res.status(500).json({ error: 'Failed to fetch room categories' });
  }
});

// Get room category by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const category = await prisma.roomCategory.findUnique({
      where: { id },
      include: {
        amenities: true,
        images: true,
        rooms: true,
        reviews: true,
        policies: true,
        seasonalRates: true,
      },
    });

    if (!category) {
      return res.status(404).json({ error: 'Room category not found' });
    }

    res.json(category);
  } catch (error) {
    console.error('Error fetching room category:', error);
    res.status(500).json({ error: 'Failed to fetch room category' });
  }
});

// Create new room category
router.post('/', authenticate, async (req, res) => {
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
      seasonalPricing,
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
    } = req.body;

    const category = await prisma.roomCategory.create({
      data: {
        title,
        description,
        shortDescription,
        numberOfBeds,
        bedType: bedType || [],
        squareFeet,
        maxOccupancy,
        minStay,
        maxStay,
        basePrice,
        weekendPrice,
        holidayPrice,
        seasonalPricing,
        currency,
        roomFeatures: roomFeatures || [],
        roomStyle,
        floorNumber,
        hasElevator: hasElevator || false,
        isWheelchairAccessible: isWheelchairAccessible || false,
        bathroomType,
        numberOfBathrooms,
        bathroomFeatures: bathroomFeatures || [],
        hasKitchen: hasKitchen || false,
        kitchenFeatures: kitchenFeatures || [],
        diningArea: diningArea || false,
        entertainment: entertainment || [],
        wifi: wifi || true,
        wifiSpeed,
        workspace: workspace || false,
        airConditioning: airConditioning || true,
        heating: heating || true,
        climateControl,
        safetyFeatures: safetyFeatures || [],
        securityFeatures: securityFeatures || [],
        accessibilityFeatures: accessibilityFeatures || [],
        checkInTime,
        checkOutTime,
        earlyCheckIn: earlyCheckIn || false,
        lateCheckOut: lateCheckOut || false,
        smokingPolicy,
        petPolicy,
        partyPolicy,
        cancellationPolicy,
        instantBookable: instantBookable || false,
        requiresApproval: requiresApproval || true,
        houseRules: houseRules || [],
        nearbyAttractions: nearbyAttractions || [],
        transportation: transportation || [],
        metaTitle,
        metaDescription,
        keywords: keywords || [],
        featured: featured || false,
        popular: popular || false,
        isActive: isActive !== undefined ? isActive : true,
        isPublished: isPublished || false,
        sortOrder: sortOrder || 0,
      },
    });

    res.status(201).json(category);
  } catch (error) {
    console.error('Error creating room category:', error);
    res.status(500).json({ error: 'Failed to create room category' });
  }
});

// Update room category
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Remove fields that shouldn't be updated
    delete updateData.id;
    delete updateData.createdAt;
    delete updateData.updatedAt;

    const category = await prisma.roomCategory.update({
      where: { id },
      data: updateData,
    });

    res.json(category);
  } catch (error) {
    console.error('Error updating room category:', error);
    res.status(500).json({ error: 'Failed to update room category' });
  }
});

// Delete room category
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category has associated rooms
    const rooms = await prisma.room.findMany({
      where: { roomCategoryId: id },
    });

    if (rooms.length > 0) {
      return res.status(400).json({
        error: 'Cannot delete category with associated rooms. Please reassign or delete the rooms first.',
      });
    }

    // Soft delete by setting isActive to false
    await prisma.roomCategory.update({
      where: { id },
      data: { isActive: false },
    });

    res.json({ message: 'Room category deleted successfully' });
  } catch (error) {
    console.error('Error deleting room category:', error);
    res.status(500).json({ error: 'Failed to delete room category' });
  }
});

// Add room category image
router.post('/:id/images', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { url, alt, isPrimary, order } = req.body;

    const image = await prisma.roomCategoryImage.create({
      data: {
        roomCategoryId: id,
        url,
        alt,
        isPrimary: isPrimary || false,
        order: order || 0,
      },
    });

    res.status(201).json(image);
  } catch (error) {
    console.error('Error adding room category image:', error);
    res.status(500).json({ error: 'Failed to add image' });
  }
});

// Delete room category image
router.delete('/:id/images/:imageId', authenticate, async (req, res) => {
  try {
    const { imageId } = req.params;

    await prisma.roomCategoryImage.delete({
      where: { id: imageId },
    });

    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ error: 'Failed to delete image' });
  }
});

// Add room category amenity
router.post('/:id/amenities', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, icon } = req.body;

    const amenity = await prisma.roomCategoryAmenity.create({
      data: {
        roomCategoryId: id,
        name,
        description,
        icon,
      },
    });

    res.status(201).json(amenity);
  } catch (error) {
    console.error('Error adding amenity:', error);
    res.status(500).json({ error: 'Failed to add amenity' });
  }
});

// Delete room category amenity
router.delete('/:id/amenities/:amenityId', authenticate, async (req, res) => {
  try {
    const { amenityId } = req.params;

    await prisma.roomCategoryAmenity.delete({
      where: { id: amenityId },
    });

    res.json({ message: 'Amenity deleted successfully' });
  } catch (error) {
    console.error('Error deleting amenity:', error);
    res.status(500).json({ error: 'Failed to delete amenity' });
  }
});

// Add seasonal rate
router.post('/:id/seasonal-rates', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { seasonName, startDate, endDate, basePrice, weekendPrice } = req.body;

    const seasonalRate = await prisma.seasonalRate.create({
      data: {
        roomCategoryId: id,
        seasonName,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        basePrice,
        weekendPrice,
      },
    });

    res.status(201).json(seasonalRate);
  } catch (error) {
    console.error('Error adding seasonal rate:', error);
    res.status(500).json({ error: 'Failed to add seasonal rate' });
  }
});

// Delete seasonal rate
router.delete('/:id/seasonal-rates/:rateId', authenticate, async (req, res) => {
  try {
    const { rateId } = req.params;

    await prisma.seasonalRate.delete({
      where: { id: rateId },
    });

    res.json({ message: 'Seasonal rate deleted successfully' });
  } catch (error) {
    console.error('Error deleting seasonal rate:', error);
    res.status(500).json({ error: 'Failed to delete seasonal rate' });
  }
});

// Add room category policy
router.post('/:id/policies', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { policyType, title, description } = req.body;

    const policy = await prisma.roomCategoryPolicy.create({
      data: {
        roomCategoryId: id,
        policyType,
        title,
        description,
      },
    });

    res.status(201).json(policy);
  } catch (error) {
    console.error('Error adding policy:', error);
    res.status(500).json({ error: 'Failed to add policy' });
  }
});

// Delete room category policy
router.delete('/:id/policies/:policyId', authenticate, async (req, res) => {
  try {
    const { policyId } = req.params;

    await prisma.roomCategoryPolicy.delete({
      where: { id: policyId },
    });

    res.json({ message: 'Policy deleted successfully' });
  } catch (error) {
    console.error('Error deleting policy:', error);
    res.status(500).json({ error: 'Failed to delete policy' });
  }
});

// Get published room categories (for frontend)
router.get('/public/published', async (req, res) => {
  try {
    const categories = await prisma.roomCategory.findMany({
      where: { 
        isActive: true,
        isPublished: true 
      },
      include: {
        amenities: true,
        images: {
          where: { isPrimary: true },
          take: 1,
        },
        reviews: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
        policies: true,
        seasonalRates: {
          where: { isActive: true },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    res.json(categories);
  } catch (error) {
    console.error('Error fetching published room categories:', error);
    res.status(500).json({ error: 'Failed to fetch published categories' });
  }
});

// Search room categories
router.get('/search', async (req, res) => {
  try {
    const {
      query,
      minPrice,
      maxPrice,
      guests,
      amenities,
      roomStyle,
      featured,
      popular,
    } = req.query;

    let where: any = {
      isActive: true,
      isPublished: true,
    };

    if (query) {
      where.OR = [
        { title: { contains: query as string, mode: 'insensitive' } },
        { description: { contains: query as string, mode: 'insensitive' } },
        { shortDescription: { contains: query as string, mode: 'insensitive' } },
      ];
    }

    if (minPrice || maxPrice) {
      where.basePrice = {};
      if (minPrice) where.basePrice.gte = parseFloat(minPrice as string);
      if (maxPrice) where.basePrice.lte = parseFloat(maxPrice as string);
    }

    if (guests) {
      where.maxOccupancy = { gte: parseInt(guests as string) };
    }

    if (roomStyle) {
      where.roomStyle = roomStyle;
    }

    if (featured === 'true') {
      where.featured = true;
    }

    if (popular === 'true') {
      where.popular = true;
    }

    const categories = await prisma.roomCategory.findMany({
      where,
      include: {
        amenities: true,
        images: {
          where: { isPrimary: true },
          take: 1,
        },
        reviews: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    res.json(categories);
  } catch (error) {
    console.error('Error searching room categories:', error);
    res.status(500).json({ error: 'Failed to search categories' });
  }
});

export default router;
