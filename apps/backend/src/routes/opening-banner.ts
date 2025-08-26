import express from 'express';
import { authenticate } from '../middleware/auth';

const router: express.Router = express.Router();

// In-memory storage for opening banner (replace with database in production)
let openingBanner = {
  id: '1',
  imageUrl: 'https://via.placeholder.com/800x600/3B82F6/FFFFFF?text=Welcome+to+Hotel+Asian',
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

// GET /api/admin/opening-banner - Get current opening banner
router.get('/api/admin/opening-banner', authenticate, (req, res) => {
  try {
    res.json({
      success: true,
      banner: openingBanner
    });
  } catch (error) {
    console.error('Error fetching opening banner:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch opening banner'
    });
  }
});

// POST /api/admin/opening-banner - Create new opening banner
router.post('/api/admin/opening-banner', authenticate, (req, res) => {
  try {
    const { imageUrl, isActive } = req.body;

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        error: 'Image is required'
      });
    }

    openingBanner = {
      id: Date.now().toString(),
      imageUrl,
      isActive: isActive || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    res.status(201).json({
      success: true,
      banner: openingBanner,
      message: 'Opening banner created successfully'
    });
  } catch (error) {
    console.error('Error creating opening banner:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create opening banner'
    });
  }
});

// PUT /api/admin/opening-banner/:id - Update opening banner
router.put('/api/admin/opening-banner/:id', authenticate, (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl, isActive } = req.body;

    if (id !== openingBanner.id) {
      return res.status(404).json({
        success: false,
        error: 'Opening banner not found'
      });
    }

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        error: 'Image is required'
      });
    }

    openingBanner = {
      ...openingBanner,
      imageUrl,
      isActive: isActive !== undefined ? isActive : openingBanner.isActive,
      updatedAt: new Date().toISOString()
    };

    res.json({
      success: true,
      banner: openingBanner,
      message: 'Opening banner updated successfully'
    });
  } catch (error) {
    console.error('Error updating opening banner:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update opening banner'
    });
  }
});

// GET /api/opening-banner - Public endpoint to get active opening banner
router.get('/api/opening-banner', (req, res) => {
  try {
    if (openingBanner.isActive && openingBanner.imageUrl) {
      res.json({
        success: true,
        banner: openingBanner
      });
    } else {
      res.json({
        success: true,
        banner: null
      });
    }
  } catch (error) {
    console.error('Error fetching public opening banner:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch opening banner'
    });
  }
});

export default router;
