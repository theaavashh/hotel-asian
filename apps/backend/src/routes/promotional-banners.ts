import express from 'express';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// In-memory storage for promotional banners (replace with database in production)
let promotionalBanners: any[] = [];

// GET /api/admin/banners - Get all promotional banners (admin)
router.get('/api/admin/banners', authenticate, (req, res) => {
  try {
    res.json({
      success: true,
      banners: promotionalBanners
    });
  } catch (error) {
    console.error('Error fetching promotional banners:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch promotional banners'
    });
  }
});

// POST /api/admin/banners - Create new promotional banner
router.post('/api/admin/banners', authenticate, (req, res) => {
  try {
    const {
      title,
      subtitle,
      discount,
      description,
      location,
      validUntil,
      email,
      phoneNumbers,
      imageUrl,
      isActive
    } = req.body;

    // Validation
    if (!title || !subtitle || !discount || !description || !location || !validUntil || !email || !phoneNumbers || !imageUrl) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required'
      });
    }

    const newBanner = {
      id: Date.now().toString(),
      title,
      subtitle,
      discount,
      description,
      location,
      validUntil,
      email,
      phoneNumbers,
      imageUrl,
      isActive: isActive !== undefined ? isActive : true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    promotionalBanners.push(newBanner);

    res.status(201).json({
      success: true,
      banner: newBanner,
      message: 'Promotional banner created successfully'
    });
  } catch (error) {
    console.error('Error creating promotional banner:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create promotional banner'
    });
  }
});

// PUT /api/admin/banners/:id - Update promotional banner
router.put('/api/admin/banners/:id', authenticate, (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const bannerIndex = promotionalBanners.findIndex(banner => banner.id === id);
    
    if (bannerIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Promotional banner not found'
      });
    }

    promotionalBanners[bannerIndex] = {
      ...promotionalBanners[bannerIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    res.json({
      success: true,
      banner: promotionalBanners[bannerIndex],
      message: 'Promotional banner updated successfully'
    });
  } catch (error) {
    console.error('Error updating promotional banner:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update promotional banner'
    });
  }
});

// DELETE /api/admin/banners/:id - Delete promotional banner
router.delete('/api/admin/banners/:id', authenticate, (req, res) => {
  try {
    const { id } = req.params;
    
    const bannerIndex = promotionalBanners.findIndex(banner => banner.id === id);
    
    if (bannerIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Promotional banner not found'
      });
    }

    promotionalBanners.splice(bannerIndex, 1);

    res.json({
      success: true,
      message: 'Promotional banner deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting promotional banner:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete promotional banner'
    });
  }
});

// PATCH /api/admin/banners/:id/toggle - Toggle banner active status
router.patch('/api/admin/banners/:id/toggle', authenticate, (req, res) => {
  try {
    const { id } = req.params;
    
    const bannerIndex = promotionalBanners.findIndex(banner => banner.id === id);
    
    if (bannerIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Promotional banner not found'
      });
    }

    promotionalBanners[bannerIndex].isActive = !promotionalBanners[bannerIndex].isActive;
    promotionalBanners[bannerIndex].updatedAt = new Date().toISOString();

    res.json({
      success: true,
      banner: promotionalBanners[bannerIndex],
      message: `Banner ${promotionalBanners[bannerIndex].isActive ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error) {
    console.error('Error toggling promotional banner:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle promotional banner'
    });
  }
});

// GET /api/banners/active - Public endpoint to get active promotional banners
router.get('/api/banners/active', (req, res) => {
  try {
    const activeBanners = promotionalBanners.filter(banner => banner.isActive);
    
    // Return the first active banner (you can modify this logic as needed)
    const banner = activeBanners.length > 0 ? activeBanners[0] : null;

    res.json({
      success: true,
      banner
    });
  } catch (error) {
    console.error('Error fetching active promotional banners:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch active promotional banners'
    });
  }
});

export default router;
