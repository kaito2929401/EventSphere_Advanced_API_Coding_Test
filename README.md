# EventSphere API - Event Management and Ticket Booking System

A comprehensive backend API built with TypeScript, Express, and MongoDB for managing events, users, and ticket bookings with JWT authentication and comprehensive validation.

## 🚀 Features

- **User Authentication**: JWT-based signup, login, and profile management
- **Event Management**: Create, list, and manage events with pagination and filtering
- **Ticket Booking**: Secure ticket purchasing with capacity validation
- **Event Analytics**: Revenue and attendance analytics for event creators
- **Security**: Rate limiting, input validation, password hashing, and CORS protection
- **Testing**: Comprehensive Jest test suite with MongoDB memory server
- **Type Safety**: Full TypeScript implementation with strict mode

## 🛠 Tech Stack

- **Language**: TypeScript (strict mode)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod schemas
- **Testing**: Jest with Supertest
- **Security**: bcrypt, helmet, cors, express-rate-limit

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5.0 or higher)
- npm or yarn

## 🔧 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd EventSphere_Advanced_API_Coding_Test
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # Database Configuration
   MONGODB_URI=mongodb://localhost:27017/eventsphere
   MONGODB_TEST_URI=mongodb://localhost:27017/eventsphere_test

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRES_IN=7d

   # Security Configuration
   BCRYPT_ROUNDS=12
   ```

4. **Start MongoDB**
   ```bash
   # Using MongoDB service
   sudo systemctl start mongod

   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

5. **Run the application**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm run build
   npm start
   ```

## 🧪 Testing

Run the comprehensive test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### POST /api/auth/signup
Register a new user.

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "Event@123"
}
```

**Validation Rules:**
- `username`: min 3 chars, alphanumeric only
- `email`: valid email format
- `password`: min 8 chars, must include uppercase, number, and special char

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "username": "john_doe",
      "email": "john@example.com",
      "createdAt": "2025-10-19T10:00:00.000Z"
    },
    "token": "jwt_token_here"
  },
  "message": "User registered successfully"
}
```

#### POST /api/auth/login
Authenticate user and return JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "Event@123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "username": "john_doe",
      "email": "john@example.com"
    },
    "token": "jwt_token_here"
  },
  "message": "Login successful"
}
```

#### GET /api/auth/profile
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user_id",
    "username": "john_doe",
    "email": "john@example.com",
    "createdAt": "2025-10-19T10:00:00.000Z"
  },
  "message": "Profile retrieved successfully"
}
```

### Event Management Endpoints

#### POST /api/events
Create a new event (requires authentication).

**Request Body:**
```json
{
  "title": "AI Developers Conference",
  "description": "Annual event for AI enthusiasts and engineers.",
  "venue": "Tech Park Auditorium",
  "date": "2025-11-25T10:00:00Z",
  "capacity": 100,
  "price": 2500
}
```

**Validation Rules:**
- `title`: required, min length 3
- `description`: optional, max 500 chars
- `venue`: required
- `date`: valid ISO date and must be in future
- `capacity`: integer > 0
- `price`: non-negative number

#### GET /api/events
List all upcoming events with pagination and filters.

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search in title, description, venue
- `sort`: Sort by date_asc, date_desc, price_asc, price_desc

**Example:**
```
GET /api/events?page=1&limit=10&search=AI&sort=date_asc
```

#### GET /api/events/:id
Get single event details with availability info.

#### GET /api/events/:id/analytics
Get event analytics (only accessible by event creator).

**Response:**
```json
{
  "success": true,
  "data": {
    "totalTicketsSold": 80,
    "totalRevenue": 200000,
    "remainingCapacity": 20
  },
  "message": "Analytics retrieved successfully"
}
```

### Booking Endpoints

#### POST /api/bookings
Book tickets for an event (requires authentication).

**Request Body:**
```json
{
  "eventId": "event_id_here",
  "quantity": 2
}
```

**Validation Rules:**
- `eventId`: must exist
- `quantity`: integer > 0 and <= remaining capacity

#### GET /api/bookings
List all bookings for the logged-in user.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "booking_id",
      "eventTitle": "AI Developers Conference",
      "quantity": 2,
      "totalCost": 5000,
      "bookedAt": "2025-10-19T10:30:00Z"
    }
  ],
  "message": "Bookings retrieved successfully"
}
```

## 🗄 Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  username: String (unique, required),
  email: String (unique, required),
  passwordHash: String (required),
  createdAt: Date,
  updatedAt: Date
}
```

### Events Collection
```javascript
{
  _id: ObjectId,
  title: String (required),
  description: String,
  venue: String (required),
  date: Date (required),
  capacity: Number (required),
  price: Number (required),
  creatorId: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

### Bookings Collection
```javascript
{
  _id: ObjectId,
  eventId: ObjectId (ref: Event),
  userId: ObjectId (ref: User),
  quantity: Number (required),
  totalCost: Number (required),
  createdAt: Date
}
```

## 🔒 Security Features

- **Password Hashing**: bcrypt with configurable rounds
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Different limits for auth, booking, and general endpoints
- **Input Validation**: Comprehensive Zod schemas
- **CORS Protection**: Configurable cross-origin resource sharing
- **Helmet**: Security headers middleware
- **Error Handling**: Secure error responses without sensitive data exposure

## 📊 Rate Limiting

- **Authentication routes**: 5 requests per 15 minutes
- **Booking routes**: 10 requests per minute
- **General routes**: 100 requests per 15 minutes (production only)

## 🚀 Deployment

### Using Docker (Bonus Feature)

1. **Build the Docker image**
   ```bash
   docker build -t eventsphere-api .
   ```

2. **Run with Docker Compose**
   ```bash
   docker-compose up -d
   ```

### Environment Variables for Production

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://your-production-db/eventsphere
JWT_SECRET=your-super-secure-production-secret
BCRYPT_ROUNDS=12
```

## 🧪 Testing Strategy

The test suite includes:

- **Authentication Tests**: Signup, login, profile endpoints
- **Validation Tests**: Input validation for all schemas
- **Error Handling Tests**: Proper error responses
- **Security Tests**: Rate limiting, authentication middleware
- **Database Tests**: MongoDB memory server for isolated testing

## 📈 Performance Optimizations

- **Database Indexes**: Optimized queries on frequently accessed fields
- **Compression**: gzip compression for responses
- **Pagination**: Efficient data loading for large datasets
- **Connection Pooling**: MongoDB connection optimization

## 🔧 Development Scripts

```bash
# Development with hot reload
npm run dev

# Build TypeScript
npm run build

# Run production server
npm start

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint

# Format code
npm run format
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation
- Review the test files for usage examples

---

**Built with ❤️ using TypeScript, Express, and MongoDB**