import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { config } from '../config';
import { validateBody, validateQuery } from '../middleware/validation';
import { authenticate, requireAdmin } from '../middleware/auth';
import { AdminService } from '../services/adminService';
import { handleError, ConflictError } from '../utils/errorHandler';
import { uploadLogo, handleUploadError } from '../middleware/upload';
import {
  adminLoginSchema,
  createUserSchema,
  updateUserSchema,
  dashboardQuerySchema,
  settingsUpdateSchema,
} from '../schemas/admin';

const router = Router();
const prisma = new PrismaClient();
const adminService = new AdminService();

// Admin login
router.post('/login', validateBody(adminLoginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find admin user
    const user = await prisma.user.findFirst({
      where: { 
        email,
        role: { in: ['ADMIN', 'HOTEL_MANAGER'] }
      },
    });

    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials or insufficient privileges',
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Invalid credentials',
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      config.jwt.secret as string,
      { expiresIn: config.jwt.expiresIn as string }
    );

    res.json({
      message: 'Admin login successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    const errorResponse = handleError(error);
    res.status(errorResponse.statusCode).json({
      error: errorResponse.error,
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Get dashboard data
router.get('/dashboard', authenticate, requireAdmin, validateQuery(dashboardQuerySchema), async (req, res) => {
  try {
    const dashboardData = await adminService.getDashboardData(req.query);
    res.json(dashboardData);
  } catch (error) {
    const errorResponse = handleError(error);
    console.error('Dashboard error:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace',
      timestamp: new Date().toISOString()
    });
    
    res.status(errorResponse.statusCode).json({
      error: errorResponse.error,
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Get system settings
router.get('/settings', authenticate, requireAdmin, async (req, res) => {
  try {
    const settings = await adminService.getSystemSettings();
    res.json(settings);
  } catch (error) {
    const errorResponse = handleError(error);
    res.status(errorResponse.statusCode).json({
      error: errorResponse.error,
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Update system settings
router.put('/settings', authenticate, requireAdmin, validateBody(settingsUpdateSchema), async (req, res) => {
  try {
    const updateData = req.body;
    console.log('Received settings update request:', updateData); // Debug log
    
    const updatedSettings = await adminService.updateSystemSettings(updateData);
    console.log('Settings updated successfully:', updatedSettings); // Debug log
    
    res.json({
      message: 'Settings updated successfully',
      data: updatedSettings,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error updating settings:', error); // Debug log
    const errorResponse = handleError(error);
    res.status(errorResponse.statusCode).json({
      error: errorResponse.error,
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Add a route to test validation without authentication for debugging
router.post('/settings/validate', validateBody(settingsUpdateSchema), (req, res) => {
  try {
    console.log('Validation successful for data:', req.body);
    res.json({ 
      message: 'Validation successful',
      data: req.body 
    });
  } catch (error) {
    console.error('Validation error:', error);
    res.status(400).json({ 
      error: 'Validation failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Add a route to show what fields are required
router.get('/settings/schema', (req, res) => {
  res.json({
    message: 'Settings schema information',
    requiredFields: [
      'companyName', 'companyDescription', 'email', 'phone', 'address',
      'city', 'country', 'zipCode', 'facebook', 'instagram', 'workingHours',
      'timezone', 'currency'
    ],
    optionalFields: ['logo'],
    example: {
      companyName: 'Hotel Asian',
      companyDescription: 'Your premier destination for luxury accommodations',
      email: 'info@hotelasian.com',
      phone: '+977-1-4XXXXXX',
      address: 'Thamel, Kathmandu',
      city: 'Kathmandu',
      country: 'Nepal',
      zipCode: '44600',
      facebook: 'https://facebook.com/hotelasian',
      instagram: 'https://instagram.com/hotelasian',
      workingHours: '24/7',
      timezone: 'Asia/Kathmandu',
      currency: 'NPR'
    }
  });
});

// Upload logo image
router.post('/settings/upload-logo', 
  authenticate, 
  requireAdmin, 
  uploadLogo.single('logo'), 
  handleUploadError,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: 'No file uploaded'
        });
      }

      // File was uploaded successfully
      const logoPath = `/uploads/logos/${req.file.filename}`;
      
      console.log('Logo uploaded successfully:', {
        originalName: req.file.originalname,
        filename: req.file.filename,
        path: logoPath,
        size: req.file.size
      });

      res.json({
        message: 'Logo uploaded successfully',
        logoPath: logoPath,
        filename: req.file.filename,
        size: req.file.size,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error uploading logo:', error);
      res.status(500).json({
        error: 'Failed to upload logo',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
);

// Get all users (admin only)
router.get('/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    
    const result = await adminService.getUsers(
      Number(page), 
      Number(limit), 
      role as string, 
      search as string
    );
    
    res.json(result);
  } catch (error) {
    const errorResponse = handleError(error);
    res.status(errorResponse.statusCode).json({
      error: errorResponse.error,
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Create new user (admin only)
router.post('/users', authenticate, requireAdmin, validateBody(createUserSchema), async (req, res) => {
  try {
    const userData = req.body;
    
    // Hash password
    const saltRounds = config.security.bcryptRounds;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);
    
    const user = await adminService.createUser({
      ...userData,
      password: hashedPassword,
    });

    res.status(201).json({
      message: 'User created successfully',
      user,
    });
  } catch (error) {
    const errorResponse = handleError(error);
    res.status(errorResponse.statusCode).json({
      error: errorResponse.error,
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Update user (admin only)
router.put('/users/:id', authenticate, requireAdmin, validateBody(updateUserSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const user = await adminService.updateUser(id, updateData);

    res.json({
      message: 'User updated successfully',
      user,
    });
  } catch (error) {
    const errorResponse = handleError(error);
    res.status(errorResponse.statusCode).json({
      error: errorResponse.error,
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Delete user (admin only)
router.delete('/users/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await adminService.deleteUser(id);

    res.json(result);
  } catch (error) {
    const errorResponse = handleError(error);
    res.status(errorResponse.statusCode).json({
      error: errorResponse.error,
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Update user status (admin only)
router.patch('/users/:id/status', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['ACTIVE', 'INACTIVE', 'PENDING'].includes(status)) {
      return res.status(400).json({
        error: 'Invalid status. Must be ACTIVE, INACTIVE, or PENDING',
      });
    }

    const user = await adminService.updateUserStatus(id, status);

    res.json({
      message: 'User status updated successfully',
      user,
    });
  } catch (error) {
    const errorResponse = handleError(error);
    res.status(errorResponse.statusCode).json({
      error: errorResponse.error,
      details: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

export default router;
