// MongoDB initialization script
db = db.getSiblingDB('eventsphere');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['username', 'email', 'passwordHash'],
      properties: {
        username: {
          bsonType: 'string',
          minLength: 3,
          description: 'Username must be a string with minimum 3 characters'
        },
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$',
          description: 'Email must be a valid email address'
        },
        passwordHash: {
          bsonType: 'string',
          description: 'Password hash is required'
        }
      }
    }
  }
});

db.createCollection('events', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['title', 'venue', 'date', 'capacity', 'price', 'creatorId'],
      properties: {
        title: {
          bsonType: 'string',
          minLength: 3,
          description: 'Title must be a string with minimum 3 characters'
        },
        venue: {
          bsonType: 'string',
          description: 'Venue is required'
        },
        date: {
          bsonType: 'date',
          description: 'Date must be a valid date'
        },
        capacity: {
          bsonType: 'int',
          minimum: 1,
          description: 'Capacity must be a positive integer'
        },
        price: {
          bsonType: 'number',
          minimum: 0,
          description: 'Price must be a non-negative number'
        }
      }
    }
  }
});

db.createCollection('bookings', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['eventId', 'userId', 'quantity', 'totalCost'],
      properties: {
        quantity: {
          bsonType: 'int',
          minimum: 1,
          description: 'Quantity must be a positive integer'
        },
        totalCost: {
          bsonType: 'number',
          minimum: 0,
          description: 'Total cost must be a non-negative number'
        }
      }
    }
  }
});

// Create indexes for performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });

db.events.createIndex({ date: 1 });
db.events.createIndex({ creatorId: 1 });
db.events.createIndex({ title: 'text', description: 'text', venue: 'text' });

db.bookings.createIndex({ eventId: 1 });
db.bookings.createIndex({ userId: 1 });
db.bookings.createIndex({ eventId: 1, userId: 1 });

print('Database initialization completed successfully!');