import express from 'express';
import { PrismaClient } from '@prisma/client';

const router: express.Router = express.Router();
const prisma = new PrismaClient();

// GET / - Get all room categories
router.get('/', async (req, res) => {
  try {
    const roomCategories = await prisma.roomCategory.findMany({
      where: {
        isActive: true,
        isPublished: true
      },
      include: {
        images: {
          select: {
            id: true,
            url: true,
            alt: true,
            isPrimary: true,
            order: true
          },
          orderBy: {
            order: 'asc'
          }
        },
        amenities: {
          select: {
            name: true,
            description: true,
            icon: true
          }
        }
      },
      orderBy: {
        sortOrder: 'asc'
      }
    });

    res.json({ 
      success: true, 
      data: roomCategories,
      count: roomCategories.length
    });
  } catch (error) {
    console.error('Error fetching room categories:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch room categories' 
    });
  }
});

// GET /:id - Get single room category
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const roomCategory = await prisma.roomCategory.findUnique({
      where: { 
        id,
        isActive: true,
        isPublished: true
      },
      include: {
        images: {
          select: {
            id: true,
            url: true,
            alt: true,
            isPrimary: true,
            order: true
          },
          orderBy: {
            order: 'asc'
          }
        },
        amenities: {
          select: {
            name: true,
            description: true,
            icon: true
          }
        },
        policies: {
          where: {
            isActive: true
          },
          select: {
            policyType: true,
            title: true,
            description: true
          }
        },
        seasonalRates: {
          where: {
            isActive: true
          },
          select: {
            seasonName: true,
            startDate: true,
            endDate: true,
            basePrice: true,
            weekendPrice: true
          }
        }
      }
    });

    if (!roomCategory) {
      return res.status(404).json({ 
        success: false, 
        error: 'Room category not found' 
      });
    }

    res.json({ success: true, data: roomCategory });
  } catch (error) {
    console.error('Error fetching room category:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch room category' 
    });
  }
});

export default router;