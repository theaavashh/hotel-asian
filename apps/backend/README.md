# Hotel Booking System Backend

A robust, scalable backend API for the Hotel Booking System built with Node.js, Express, TypeScript, Prisma, and Redis.

## 🚀 Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **Database Management**: PostgreSQL with Prisma ORM for type-safe database operations
- **Caching**: Redis for session management, caching, and rate limiting
- **Security**: Helmet, CORS, rate limiting, input validation
- **Logging**: Winston-based structured logging with file and console outputs
- **API Documentation**: Comprehensive REST API endpoints
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **Validation**: Request validation using express-validator
- **File Upload**: Support for image uploads with Sharp optimization

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Cache**: Redis (ioredis)
- **Authentication**: JWT
- **Validation**: express-validator
- **Logging**: Winston
- **Security**: Helmet, CORS, bcryptjs
- **Testing**: Jest
- **Linting**: ESLint + Prettier

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- Redis 6+
- pnpm (recommended) or npm

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd apps/backend
pnpm install
```

### 2. Environment Setup

Copy the environment file and configure your variables:

```bash
cp env.example .env
```

Update the `.env` file with your configuration:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/hotel_booking_db"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="7d"

# Server
PORT=5000
NODE_ENV="development"
CORS_ORIGIN="http://localhost:3000"
```

### 3. Database Setup

```bash
# Generate Prisma client
pnpm db:generate

# Push schema to database
pnpm db:push

# (Optional) Run migrations
pnpm db:migrate

# (Optional) Seed database
pnpm db:seed
```

### 4. Start Development Server

```bash
pnpm dev
```

The server will start on `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh JWT token
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/change-password` - Change password

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/bookings` - Get user bookings
- `GET /api/users/reviews` - Get user reviews
- `GET /api/users/payments` - Get user payments
- `PUT /api/users/preferences` - Update user preferences
- `POST /api/users/addresses` - Add user address
- `GET /api/users/addresses` - Get user addresses
- `PUT /api/users/addresses/:id` - Update user address
- `DELETE /api/users/addresses/:id` - Delete user address

### Hotels
- `GET /api/hotels` - Get all hotels with search and filters
- `GET /api/hotels/:id` - Get hotel details
- `GET /api/hotels/:id/rooms` - Get hotel rooms
- `GET /api/hotels/:id/reviews` - Get hotel reviews
- `GET /api/hotels/search/suggestions` - Get search suggestions

### Rooms
- `GET /api/rooms/:id` - Get room details
- `POST /api/rooms/:id/availability` - Check room availability
- `GET /api/rooms/types/list` - Get room types
- `GET /api/rooms/amenities/list` - Get room amenities

### Bookings
- `POST /api/bookings` - Create a new booking
- `GET /api/bookings` - Get user bookings
- `GET /api/bookings/:id` - Get booking details
- `PATCH /api/bookings/:id/cancel` - Cancel booking
- `PUT /api/bookings/:id` - Update booking

### Payments
- `POST /api/payments` - Create payment
- `GET /api/payments` - Get user payments
- `GET /api/payments/:id` - Get payment details
- `PATCH /api/payments/:id/status` - Update payment status

### Reviews
- `POST /api/reviews` - Create a review
- `GET /api/reviews/hotel/:hotelId` - Get hotel reviews
- `GET /api/reviews/room/:roomId` - Get room reviews
- `GET /api/reviews/my-reviews` - Get user reviews
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

### Admin (Protected)
- `GET /api/admin/dashboard` - Admin dashboard statistics
- `GET /api/admin/users` - Manage users
- `PUT /api/admin/users/:id` - Update user
- `GET /api/admin/hotels` - Manage hotels
- `POST /api/admin/hotels` - Create hotel
- `PUT /api/admin/hotels/:id` - Update hotel
- `GET /api/admin/bookings` - Manage bookings
- `PATCH /api/admin/bookings/:id/status` - Update booking status
- `GET /api/admin/settings` - System settings
- `POST /api/admin/cache/clear` - Clear cache
- `GET /api/admin/health` - Admin health check

## 🔐 Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### User Roles
- **USER**: Regular user with basic permissions
- **HOTEL_MANAGER**: Can manage hotel-specific operations
- **ADMIN**: Full system access

## 🗄️ Database Schema

The system includes the following main entities:

- **Users**: User accounts with roles and preferences
- **Hotels**: Hotel information with amenities and images
- **Rooms**: Room details with pricing and availability
- **Bookings**: Reservation records with status tracking
- **Payments**: Payment processing and status
- **Reviews**: User reviews with moderation
- **Amenities**: Hotel and room features
- **Addresses**: User address management

## 🧪 Testing

```bash
# Run tests
pnpm test

# Run tests in watch mode
pnpm test:watch
```

## 🏗️ Build

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

## 📝 Scripts

- `pnpm dev` - Start development server with hot reload
- `pnpm build` - Build TypeScript to JavaScript
- `pnpm start` - Start production server
- `pnpm db:generate` - Generate Prisma client
- `pnpm db:push` - Push schema to database
- `pnpm db:migrate` - Run database migrations
- `pnpm db:studio` - Open Prisma Studio
- `pnpm db:seed` - Seed database with sample data
- `pnpm lint` - Run ESLint
- `pnpm test` - Run tests

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRES_IN` | JWT expiration time | `7d` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |

### Rate Limiting

- **Global**: 100 requests per 15 minutes
- **Per User**: Configurable per endpoint

### Caching

- **Redis TTL**: Configurable per data type
- **Hotel Details**: 10 minutes
- **User Sessions**: 7 days
- **System Stats**: 5 minutes

## 🚨 Error Handling

The API returns consistent error responses:

```json
{
  "error": {
    "message": "Error description",
    "details": "Additional error information"
  }
}
```

## 📊 Health Check

Monitor system health at `/health`:

```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "services": {
    "database": "connected",
    "redis": "connected"
  },
  "uptime": 3600,
  "memory": { ... }
}
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: Granular permission system
- **Input Validation**: Request validation and sanitization
- **Rate Limiting**: Protection against abuse
- **CORS Protection**: Cross-origin request security
- **Helmet**: Security headers
- **Password Hashing**: bcrypt with configurable rounds

## 📈 Performance Features

- **Redis Caching**: Fast data access
- **Database Indexing**: Optimized queries
- **Connection Pooling**: Efficient database connections
- **Compression**: Response compression
- **Image Optimization**: Sharp for image processing

## 🤝 Contributing

1. Follow the existing code style
2. Add tests for new features
3. Update documentation
4. Ensure all tests pass
5. Follow conventional commit messages

## 📄 License

MIT License - see LICENSE file for details
