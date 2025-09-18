import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';

const router: express.Router = express.Router();
const prisma = new PrismaClient();

// GET / - Get about us content (public)
router.get('/', async (req, res) => {
  try {
    const aboutUs = await prisma.aboutUs.findFirst({
      where: { isActive: true },
      orderBy: { updatedAt: 'desc' }
    });

    if (!aboutUs) {
      return res.json({ 
        success: true, 
        data: {
          title: 'About Hotel Asian',
          content: '<p>Welcome to Hotel Asian, your premier destination for luxury accommodations and exceptional hospitality experiences.</p>',
          isActive: true
        } 
      });
    }

    res.json({ success: true, data: aboutUs });
  } catch (error) {
    console.error('Error fetching about us:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch about us content' });
  }
});

// GET /admin - Get about us content (admin view)
router.get('/admin', authenticate, async (req, res) => {
  try {
    const aboutUs = await prisma.aboutUs.findFirst({
      orderBy: { updatedAt: 'desc' }
    });

    res.json({ success: true, data: aboutUs });
  } catch (error) {
    console.error('Error fetching about us:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch about us content' });
  }
});

// POST / - Create or update about us content
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, content, isActive } = req.body;

    if (!title || !content) {
      return res.status(400).json({ 
        success: false, 
        error: 'Title and content are required' 
      });
    }

    // Check if about us content already exists
    const existingAboutUs = await prisma.aboutUs.findFirst();

    let aboutUs;
    if (existingAboutUs) {
      // Update existing
      aboutUs = await prisma.aboutUs.update({
        where: { id: existingAboutUs.id },
        data: {
          title,
          content,
          isActive: isActive ?? true,
          updatedAt: new Date()
        }
      });
    } else {
      // Create new
      aboutUs = await prisma.aboutUs.create({
        data: {
          title,
          content,
          isActive: isActive ?? true
        }
      });
    }

    res.json({ success: true, data: aboutUs });
  } catch (error) {
    console.error('Error saving about us:', error);
    res.status(500).json({ success: false, error: 'Failed to save about us content' });
  }
});

export default router;




