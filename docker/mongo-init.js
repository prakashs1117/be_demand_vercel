// ==============================================
// MongoDB Initialization Script
// Runs on first container startup
// ==============================================

// Get environment variables or use defaults
const dbName = process.env.MONGO_INITDB_DATABASE || 'enterprise_api_dev';
const rootUser = process.env.MONGO_INITDB_ROOT_USERNAME || 'admin';
const rootPassword = process.env.MONGO_INITDB_ROOT_PASSWORD || 'devpassword';

print('========================================');
print('Starting MongoDB initialization...');
print(`Database: ${dbName}`);
print('========================================');

// Switch to the application database
db = db.getSiblingDB(dbName);

// ==============================================
// Create Collections
// ==============================================
print('Creating collections...');

// Users collection
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'password', 'firstName', 'lastName', 'role'],
      properties: {
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
          description: 'must be a valid email address'
        },
        password: {
          bsonType: 'string',
          minLength: 8,
          description: 'must be a string and at least 8 characters'
        },
        firstName: {
          bsonType: 'string',
          description: 'must be a string'
        },
        lastName: {
          bsonType: 'string',
          description: 'must be a string'
        },
        role: {
          enum: ['super_admin', 'tenant_admin', 'user'],
          description: 'must be one of the enum values'
        },
        tenantId: {
          bsonType: 'string',
          description: 'tenant identifier'
        },
        isEmailVerified: {
          bsonType: 'bool',
          description: 'email verification status'
        },
        isActive: {
          bsonType: 'bool',
          description: 'account active status'
        }
      }
    }
  }
});

// Refresh tokens collection
db.createCollection('refreshtokens', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['token', 'userId', 'expiresAt'],
      properties: {
        token: {
          bsonType: 'string',
          description: 'refresh token string'
        },
        userId: {
          bsonType: 'objectId',
          description: 'reference to user'
        },
        expiresAt: {
          bsonType: 'date',
          description: 'token expiration date'
        }
      }
    }
  }
});

// Tenants collection
db.createCollection('tenants');

// UserProfile collection
db.createCollection('userprofiles', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId'],
      properties: {
        userId: {
          bsonType: 'string',
          description: 'Reference to user'
        },
        phone: {
          bsonType: 'string',
          description: 'User phone number'
        },
        avatar: {
          bsonType: 'string',
          description: 'User avatar URL'
        },
        bio: {
          bsonType: 'string',
          description: 'User biography'
        }
      }
    }
  }
});

// Address collection
db.createCollection('addresses', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'type', 'fullName', 'phone', 'email', 'addressLine1', 'city', 'state', 'postalCode', 'country'],
      properties: {
        userId: {
          bsonType: 'string',
          description: 'Reference to user'
        },
        type: {
          enum: ['shipping', 'billing'],
          description: 'Address type'
        },
        fullName: {
          bsonType: 'string',
          description: 'Recipient full name'
        },
        phone: {
          bsonType: 'string',
          description: 'Recipient phone'
        },
        email: {
          bsonType: 'string',
          description: 'Recipient email'
        }
      }
    }
  }
});

// UserInterest collection
db.createCollection('userinterests');

// VendorProfile collection
db.createCollection('vendorprofiles', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'businessName', 'businessType', 'businessEmail', 'businessPhone'],
      properties: {
        userId: {
          bsonType: 'string',
          description: 'Reference to user'
        },
        businessName: {
          bsonType: 'string',
          description: 'Business name'
        },
        businessType: {
          enum: ['individual', 'business', 'corporation'],
          description: 'Business type'
        },
        verificationStatus: {
          enum: ['pending', 'verified', 'rejected'],
          description: 'Vendor verification status'
        }
      }
    }
  }
});

print('✓ Collections created successfully');

// ==============================================
// Create Indexes
// ==============================================
print('Creating indexes...');

// Users indexes
db.users.createIndex({ email: 1 }, { unique: true, name: 'email_unique' });
db.users.createIndex({ tenantId: 1 }, { name: 'tenantId_index' });
db.users.createIndex({ role: 1 }, { name: 'role_index' });
db.users.createIndex({ isActive: 1 }, { name: 'isActive_index' });
db.users.createIndex({ createdAt: 1 }, { name: 'createdAt_index' });

// Refresh tokens indexes
db.refreshtokens.createIndex({ token: 1 }, { unique: true, name: 'token_unique' });
db.refreshtokens.createIndex({ userId: 1 }, { name: 'userId_index' });
db.refreshtokens.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, name: 'expiry_ttl' });

// Tenants indexes
db.tenants.createIndex({ name: 1 }, { name: 'name_index' });
db.tenants.createIndex({ isActive: 1 }, { name: 'isActive_index' });

print('✓ Indexes created successfully');

// ==============================================
// Insert Seed Data (Development Only)
// ==============================================
if (dbName.includes('dev') || dbName.includes('development')) {
  print('Inserting development seed data...');

  // Note: In real app, passwords should be hashed by the application
  // This is just placeholder data for development
  const seedUsers = [
    {
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      role: 'super_admin',
      isEmailVerified: true,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      email: 'tenant@example.com',
      firstName: 'Tenant',
      lastName: 'Admin',
      role: 'tenant_admin',
      tenantId: 'default-tenant',
      isEmailVerified: true,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  // Note: Actual password hashing should be done by the application
  // These are placeholder entries
  print('Note: Password hashing should be handled by the application');
  print('Register users via API endpoints for proper password hashing');

  print('✓ Seed data information provided');
}

// ==============================================
// Create Application User (Optional)
// ==============================================
// Uncomment if you want a separate DB user for the application
// (not recommended if using root user in connection string)
/*
db.getSiblingDB('admin').createUser({
  user: 'app_user',
  pwd: 'app_password',
  roles: [
    {
      role: 'readWrite',
      db: dbName
    }
  ]
});
print('✓ Application user created');
*/

// ==============================================
// Verification
// ==============================================
print('========================================');
print('Verifying setup...');
print('========================================');

print('Collections:');
db.getCollectionNames().forEach(function(collection) {
  print(`  - ${collection}`);
});

print('');
print('Users collection indexes:');
db.users.getIndexes().forEach(function(index) {
  print(`  - ${index.name}`);
});

print('');
print('Refresh tokens collection indexes:');
db.refreshtokens.getIndexes().forEach(function(index) {
  print(`  - ${index.name}`);
});

print('');
print('========================================');
print('✓ MongoDB initialization completed!');
print('========================================');
