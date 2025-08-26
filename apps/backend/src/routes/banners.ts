import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';

const router: express.Router = express.Router();
const prisma = new PrismaClient();

// Configure multer for banner image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/banners');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000000);
    const ext = path.extname(file.originalname);
    cb(null, `banner-${timestamp}-${random}${ext}`);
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

// GET / - Get all banners (admin view - includes inactive)
router.get('/', authenticate, async (req, res) => {
  try {
    const banners = await prisma.banner.findMany({
      include: {
        images: {
          orderBy: { order: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: banners });
  } catch (error) {
    console.error('Error fetching banners:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch banners' });
  }
});

// GET /public - Get active banners (public view)
router.get('/public', async (req, res) => {
  try {
    const banners = await prisma.banner.findMany({
      where: { isActive: true },
      include: {
        images: {
          orderBy: { order: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: banners });
  } catch (error) {
    console.error('Error fetching public banners:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch public banners' });
  }
});

// GET /:id - Get single banner
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const banner = await prisma.banner.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!banner) {
      return res.status(404).json({ success: false, error: 'Banner not found' });
    }

    res.json({ success: true, data: banner });
  } catch (error) {
    console.error('Error fetching banner:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch banner' });
  }
});

// POST / - Create new banner
router.post('/', authenticate, upload.array('images', 10), async (req, res) => {
  try {
    const { title, subtitle, images: imageUrls, isActive } = req.body;
    
    if (!title || !subtitle) {
      return res.status(400).json({ 
        success: false, 
        error: 'Title and subtitle are required' 
      });
    }

    // Check if we have either file uploads or image URLs
    const hasFileUploads = req.files && req.files.length > 0;
    const hasImageUrls = imageUrls && Array.isArray(imageUrls) && imageUrls.length > 0;
    
    if (!hasFileUploads && !hasImageUrls) {
      return res.status(400).json({ 
        success: false, 
        error: 'At least one image is required (either file upload or image URL)' 
      });
    }

    // Create banner
    const banner = await prisma.banner.create({
      data: {
        title: title.trim(),
        subtitle: subtitle.trim(),
        isActive: isActive !== undefined ? isActive : true
      }
    });

    // Handle file uploads
    if (hasFileUploads) {
      const imageData = (req.files as Express.Multer.File[]).map((file, index) => ({
        bannerId: banner.id,
        image: `/uploads/banners/${file.filename}`,
        order: index
      }));

      await prisma.bannerImage.createMany({
        data: imageData
      });
    }

    // Handle image URLs
    if (hasImageUrls) {
      const imageData = imageUrls.map((img: any, index: number) => ({
        bannerId: banner.id,
        image: img.url,
        order: hasFileUploads ? (req.files as Express.Multer.File[]).length + index : index
      }));

      await prisma.bannerImage.createMany({
        data: imageData
      });
    }

    // Fetch the complete banner with images
    const completeBanner = await prisma.banner.findUnique({
      where: { id: banner.id },
      include: {
        images: {
          orderBy: { order: 'asc' }
        }
      }
    });

    res.status(201).json({ success: true, data: completeBanner });
  } catch (error) {
    console.error('Error creating banner:', error);
    res.status(500).json({ success: false, error: 'Failed to create banner' });
  }
});

// PUT /:id - Update banner
router.put('/:id', authenticate, upload.array('images', 10), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, images: imageUrls, isActive } = req.body;
    
    // Check if banner exists
    const existingBanner = await prisma.banner.findUnique({
      where: { id }
    });

    if (!existingBanner) {
      return res.status(404).json({ success: false, error: 'Banner not found' });
    }

    // Update banner
    const updatedBanner = await prisma.banner.update({
      where: { id },
      data: {
        title: title?.trim() || existingBanner.title,
        subtitle: subtitle?.trim() || existingBanner.subtitle,
        isActive: isActive !== undefined ? isActive : existingBanner.isActive,
        updatedAt: new Date()
      }
    });

    // Handle new image uploads (append to existing)
    if (req.files && req.files.length > 0) {
      // Get current max order
      const currentImages = await prisma.bannerImage.findMany({
        where: { bannerId: id },
        orderBy: { order: 'desc' },
        take: 1
      });
      
      const startOrder = currentImages.length > 0 ? currentImages[0].order + 1 : 0;

      const imageData = (req.files as Express.Multer.File[]).map((file, index) => ({
        bannerId: id,
        image: `/uploads/banners/${file.filename}`,
        order: startOrder + index
      }));

      await prisma.bannerImage.createMany({
        data: imageData
      });
    }

    // Handle new image URLs (append to existing)
    if (imageUrls && Array.isArray(imageUrls) && imageUrls.length > 0) {
      // Get current max order
      const currentImages = await prisma.bannerImage.findMany({
        where: { bannerId: id },
        orderBy: { order: 'desc' },
        take: 1
      });
      
      const startOrder = currentImages.length > 0 ? currentImages[0].order + 1 : 0;

      const imageData = imageUrls.map((img: any, index: number) => ({
        bannerId: id,
        image: img.url,
        order: startOrder + index
      }));

      await prisma.bannerImage.createMany({
        data: imageData
      });
    }

    // Fetch the complete updated banner
    const completeBanner = await prisma.banner.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { order: 'asc' }
        }
      }
    });

    res.json({ success: true, data: completeBanner });
  } catch (error) {
    console.error('Error updating banner:', error);
    res.status(500).json({ success: false, error: 'Failed to update banner' });
  }
});

// DELETE /:id - Delete banner (hard delete)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if banner exists
    const existingBanner = await prisma.banner.findUnique({
      where: { id },
      include: { images: true }
    });

    if (!existingBanner) {
      return res.status(404).json({ success: false, error: 'Banner not found' });
    }

    // Delete all banner images from file system
    for (const image of existingBanner.images) {
      const filePath = path.join(__dirname, '../../uploads/banners', path.basename(image.image));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Delete banner and all related images from database
    await prisma.banner.delete({
      where: { id }
    });

    res.json({ success: true, message: 'Banner deleted successfully' });
  } catch (error) {
    console.error('Error deleting banner:', error);
    res.status(500).json({ success: false, error: 'Failed to delete banner' });
  }
});

// PUT /:id/images/reorder - Reorder banner images
router.put('/:id/images/reorder', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { imageIds } = req.body; // Array of image IDs in new order
    
    if (!imageIds || !Array.isArray(imageIds)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Image IDs array is required' 
      });
    }

    // Update image order
    for (let i = 0; i < imageIds.length; i++) {
      await prisma.bannerImage.update({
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

// DELETE /:id/images/:imageId - Delete specific banner image
router.delete('/:id/images/:imageId', authenticate, async (req, res) => {
  try {
    const { id, imageId } = req.params;
    
    const image = await prisma.bannerImage.findUnique({
      where: { id: imageId },
      include: { banner: true }
    });

    if (!image || image.bannerId !== id) {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }

    // Delete image file
    const filePath = path.join(__dirname, '../../uploads/banners', path.basename(image.image));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await prisma.bannerImage.delete({
      where: { id: imageId }
    });

    res.json({ success: true, message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ success: false, error: 'Failed to delete image' });
  }
});

// PATCH /:id/toggle - Toggle banner status (activate/deactivate)
router.patch('/:id/toggle', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    
    const existingBanner = await prisma.banner.findUnique({
      where: { id }
    });

    if (!existingBanner) {
      return res.status(404).json({ success: false, error: 'Banner not found' });
    }

    // Toggle status
    const updatedBanner = await prisma.banner.update({
      where: { id },
      data: { 
        isActive: !existingBanner.isActive,
        updatedAt: new Date()
      }
    });

    res.json({ 
      success: true, 
      message: `Banner ${updatedBanner.isActive ? 'activated' : 'deactivated'} successfully`,
      data: updatedBanner
    });
  } catch (error) {
    console.error('Error toggling banner status:', error);
    res.status(500).json({ success: false, error: 'Failed to toggle banner status' });
  }
});

export default router;
