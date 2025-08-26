console.log('Starting simple test...');

try {
  const express = require('express');
  console.log('Express imported successfully');
  
  const app = express();
  console.log('Express app created');
  
  app.listen(5001, () => {
    console.log('Server listening on port 5001');
  });
} catch (error) {
  console.error('Error:', error);
}
