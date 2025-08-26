import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router: express.Router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/gallery');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000000);
    const ext = path.extname(file.originalname);
    cb(null, `image-${timestamp}-${random}${ext}`);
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

// GET / - Get all gallery images (reads from file system)
router.get('/', async (req, res) => {
  try {
    const uploadDir = path.join(__dirname, '../../uploads/gallery');
    
    if (!fs.existsSync(uploadDir)) {
      return res.json({ success: true, data: [] });
    }

    const files = fs.readdirSync(uploadDir);
    const images = files
      .filter(file => /\.(jpg|jpeg|png|gif|webp)$/i.test(file))
      .map((filename, index) => {
        const filePath = path.join(uploadDir, filename);
        const stats = fs.statSync(filePath);
        
        return {
          id: `img-${index}`,
          image: `/uploads/gallery/${filename}`,
          filename,
          size: stats.size,
          mimetype: path.extname(filename),
          createdAt: stats.birthtime.toISOString(),
          order: index
        };
      })
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    res.json({ success: true, data: images });
  } catch (error) {
    console.error('Error reading gallery directory:', error);
    res.status(500).json({ success: false, error: 'Failed to read gallery images' });
  }
});

// POST /upload - Upload new gallery image (saves to file system)
router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image file provided' });
    }

    const imageData = {
      id: `img-${Date.now()}`,
      image: `/uploads/gallery/${req.file.filename}`,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
      createdAt: new Date().toISOString(),
      order: 0
    };

    res.json({ success: true, data: imageData });
  } catch (error) {
    console.error('Error uploading image:', error);
    res.status(500).json({ success: false, error: 'Failed to upload image' });
  }
});

// DELETE /:id - Delete gallery image (deletes from file system)
router.delete('/:id', async (req, res) => {
  try {
    const { filename } = req.body;
    
    if (!filename) {
      return res.status(400).json({ success: false, error: 'Filename is required' });
    }

    const filePath = path.join(__dirname, '../../uploads/gallery', filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      res.json({ success: true, message: 'Image deleted successfully' });
    } else {
      res.status(404).json({ success: false, error: 'Image not found' });
    }
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ success: false, error: 'Failed to delete image' });
  }
});

// PUT /reorder - Update image order
router.put('/reorder', async (req, res) => {
  try {
    const { images } = req.body;
    
    if (!images || !Array.isArray(images)) {
      return res.status(400).json({ success: false, error: 'Images array is required' });
    }

    // For now, we'll just return success since we're using file system
    // In a real database implementation, you would update the order field
    // This endpoint is ready for when you implement database storage
    
    res.json({ success: true, message: 'Image order updated successfully' });
  } catch (error) {
    console.error('Error updating image order:', error);
    res.status(500).json({ success: false, error: 'Failed to update image order' });
  }
});

// GET /image/:filename - Serve image file
router.get('/image/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(__dirname, '../../uploads/gallery', filename);
    
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath);
    } else {
      res.status(404).json({ success: false, error: 'Image not found' });
    }
  } catch (error) {
    console.error('Error serving image:', error);
    res.status(500).json({ success: false, error: 'Failed to serve image' });
  }
});

export default router;
