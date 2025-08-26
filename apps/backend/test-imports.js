console.log('Testing imports...');

try {
  const express = require('express');
  console.log('✓ Express imported');
  
  const cors = require('cors');
  console.log('✓ CORS imported');
  
  const helmet = require('helmet');
  console.log('✓ Helmet imported');
  
  const compression = require('compression');
  console.log('✓ Compression imported');
  
  const rateLimit = require('express-rate-limit');
  console.log('✓ Rate limit imported');
  
  const morgan = require('morgan');
  console.log('✓ Morgan imported');
  
  const { PrismaClient } = require('@prisma/client');
  console.log('✓ Prisma imported');
  
  console.log('All imports successful!');
} catch (error) {
  console.error('Import error:', error.message);
}
