import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';

const router: express.Router = express.Router();
const prisma = new PrismaClient();

// Configure multer for blog image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/blogs');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000000);
    const ext = path.extname(file.originalname);
    cb(null, `blog-${timestamp}-${random}${ext}`);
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

// GET / - Get all blogs (admin view - includes drafts and inactive)
router.get('/', authenticate, async (req, res) => {
  try {
    const blogs = await prisma.blog.findMany({
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        images: {
          orderBy: { order: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: blogs });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch blogs' });
  }
});

// GET /public - Get published blogs (public view)
router.get('/public', async (req, res) => {
  try {
    const { page = 1, limit = 10, tag, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {
      status: 'PUBLISHED',
      isActive: true
    };

    if (tag) {
      where.tags = {
        has: String(tag)
      };
    }

    if (search) {
      where.OR = [
        { title: { contains: String(search), mode: 'insensitive' } },
        { excerpt: { contains: String(search), mode: 'insensitive' } },
        { content: { contains: String(search), mode: 'insensitive' } }
      ];
    }

    const [blogs, total] = await Promise.all([
      prisma.blog.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          },
          images: {
            orderBy: { order: 'asc' }
          }
        },
        orderBy: { publishedAt: 'desc' },
        skip,
        take: Number(limit)
      }),
      prisma.blog.count({ where })
    ]);

    res.json({
      success: true,
      data: blogs,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching public blogs:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch blogs' });
  }
});

// GET /:id - Get single blog
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const blog = await prisma.blog.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        images: {
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!blog) {
      return res.status(404).json({ success: false, error: 'Blog not found' });
    }

    res.json({ success: true, data: blog });
  } catch (error) {
    console.error('Error fetching blog:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch blog' });
  }
});

// GET /slug/:slug - Get blog by slug
router.get('/slug/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    
    const blog = await prisma.blog.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        },
        images: {
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!blog || blog.status !== 'PUBLISHED' || !blog.isActive) {
      return res.status(404).json({ success: false, error: 'Blog not found' });
    }

    res.json({ success: true, data: blog });
  } catch (error) {
    console.error('Error fetching blog by slug:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch blog' });
  }
});

// POST / - Create new blog
router.post('/', authenticate, upload.single('featuredImage'), async (req, res) => {
  try {
    const {
      title,
      excerpt,
      content,
      tags,
      metaTitle,
      metaDescription,
      status
    } = req.body;

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Check if slug already exists
    const existingBlog = await prisma.blog.findUnique({
      where: { slug }
    });

    if (existingBlog) {
      return res.status(400).json({ success: false, error: 'Blog with this title already exists' });
    }

    const blogData: any = {
      title,
      slug,
      excerpt,
      content,
      tags: tags ? JSON.parse(tags) : [],
      metaTitle,
      metaDescription,
      status: status || 'DRAFT',
      authorId: req.user.id
    };

    if (status === 'PUBLISHED') {
      blogData.publishedAt = new Date();
    }

    if (req.file) {
      blogData.featuredImage = req.file.filename;
    }

    const blog = await prisma.blog.create({
      data: blogData,
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    res.status(201).json({ success: true, data: blog });
  } catch (error) {
    console.error('Error creating blog:', error);
    res.status(500).json({ success: false, error: 'Failed to create blog' });
  }
});

// PUT /:id - Update blog
router.put('/:id', authenticate, upload.single('featuredImage'), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      excerpt,
      content,
      tags,
      metaTitle,
      metaDescription,
      status
    } = req.body;

    const existingBlog = await prisma.blog.findUnique({
      where: { id }
    });

    if (!existingBlog) {
      return res.status(404).json({ success: false, error: 'Blog not found' });
    }

    // Generate new slug if title changed
    let slug = existingBlog.slug;
    if (title !== existingBlog.title) {
      slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      // Check if new slug already exists
      const slugExists = await prisma.blog.findUnique({
        where: { slug, NOT: { id } }
      });

      if (slugExists) {
        return res.status(400).json({ success: false, error: 'Blog with this title already exists' });
      }
    }

    const updateData: any = {
      title,
      slug,
      excerpt,
      content,
      tags: tags ? JSON.parse(tags) : [],
      metaTitle,
      metaDescription,
      status
    };

    if (status === 'PUBLISHED' && existingBlog.status !== 'PUBLISHED') {
      updateData.publishedAt = new Date();
    }

    if (req.file) {
      updateData.featuredImage = req.file.filename;
      
      // Delete old featured image if exists
      if (existingBlog.featuredImage) {
        const oldImagePath = path.join(__dirname, '../../uploads/blogs', existingBlog.featuredImage);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
    }

    const blog = await prisma.blog.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    res.json({ success: true, data: blog });
  } catch (error) {
    console.error('Error updating blog:', error);
    res.status(500).json({ success: false, error: 'Failed to update blog' });
  }
});

// DELETE /:id - Delete blog
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await prisma.blog.findUnique({
      where: { id },
      include: { images: true }
    });

    if (!blog) {
      return res.status(404).json({ success: false, error: 'Blog not found' });
    }

    // Delete associated images
    if (blog.featuredImage) {
      const featuredImagePath = path.join(__dirname, '../../uploads/blogs', blog.featuredImage);
      if (fs.existsSync(featuredImagePath)) {
        fs.unlinkSync(featuredImagePath);
      }
    }

    for (const image of blog.images) {
      const imagePath = path.join(__dirname, '../../uploads/blogs', image.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await prisma.blog.delete({
      where: { id }
    });

    res.json({ success: true, message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Error deleting blog:', error);
    res.status(500).json({ success: false, error: 'Failed to delete blog' });
  }
});

// POST /:id/images - Upload blog images
router.post('/:id/images', authenticate, upload.array('images', 10), async (req, res) => {
  try {
    const { id } = req.params;
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({ success: false, error: 'No images provided' });
    }

    const blog = await prisma.blog.findUnique({
      where: { id }
    });

    if (!blog) {
      return res.status(404).json({ success: false, error: 'Blog not found' });
    }

    const imagePromises = files.map((file, index) => {
      return prisma.blogImage.create({
        data: {
          blogId: id,
          image: file.filename,
          alt: file.originalname,
          order: index
        }
      });
    });

    const images = await Promise.all(imagePromises);

    res.status(201).json({ success: true, data: images });
  } catch (error) {
    console.error('Error uploading blog images:', error);
    res.status(500).json({ success: false, error: 'Failed to upload images' });
  }
});

// DELETE /:id/images/:imageId - Delete blog image
router.delete('/:id/images/:imageId', authenticate, async (req, res) => {
  try {
    const { id, imageId } = req.params;

    const image = await prisma.blogImage.findUnique({
      where: { id: imageId }
    });

    if (!image || image.blogId !== id) {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }

    // Delete image file
    const imagePath = path.join(__dirname, '../../uploads/blogs', image.image);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    await prisma.blogImage.delete({
      where: { id: imageId }
    });

    res.json({ success: true, message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Error deleting blog image:', error);
    res.status(500).json({ success: false, error: 'Failed to delete image' });
  }
});

export default router;
