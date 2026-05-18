import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './environment';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: config.appName + ' API Documentation',
      version: config.apiVersion,
      description: `
        Enterprise-grade RESTful API with multi-tenant support, authentication, and authorization.

        ## Features
        - JWT-based authentication with refresh tokens
        - Multi-tenant database architecture
        - Role-based access control (RBAC)
        - Rate limiting
        - File upload support
        - Email notifications

        ## Authentication
        Most endpoints require authentication. Include the access token in the Authorization header:
        \`\`\`
        Authorization: Bearer YOUR_ACCESS_TOKEN
        \`\`\`
      `,
      contact: {
        name: 'API Support',
        email: 'support@example.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${config.port}/api/${config.apiVersion}`,
        description: 'Development server',
      },
      {
        url: `https://api.example.com/api/${config.apiVersion}`,
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      responses: {
        Unauthorized: {
          description: 'Missing or invalid access token',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
              example: { success: false, message: 'Not authenticated' },
            },
          },
        },
        Forbidden: {
          description: 'Insufficient role permissions',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
              example: { success: false, message: 'You do not have permission to perform this action' },
            },
          },
        },
        NotFound: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
              example: { success: false, message: 'Resource not found' },
            },
          },
        },
        BadRequest: {
          description: 'Invalid request body or parameters',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
              example: { success: false, message: 'Validation error' },
            },
          },
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Error message',
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
            },
            email: {
              type: 'string',
              format: 'email',
            },
            firstName: {
              type: 'string',
            },
            lastName: {
              type: 'string',
            },
            role: {
              type: 'string',
              enum: ['super_admin', 'tenant_admin', 'user'],
            },
            tenantId: {
              type: 'string',
            },
            isEmailVerified: {
              type: 'boolean',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Tenant: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
            },
            name: {
              type: 'string',
            },
            slug: {
              type: 'string',
            },
            domain: {
              type: 'string',
            },
            plan: {
              type: 'string',
              enum: ['free', 'basic', 'premium', 'enterprise'],
            },
            status: {
              type: 'string',
              enum: ['active', 'suspended', 'cancelled'],
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization endpoints',
      },
      {
        name: 'Profiles',
        description: 'User profile management endpoints',
      },
      {
        name: 'Addresses',
        description: 'User address management endpoints',
      },
      {
        name: 'Vendors',
        description: 'Vendor management endpoints',
      },
      {
        name: 'Users',
        description: 'User management endpoints',
      },
      {
        name: 'Submissions',
        description: 'Demand submission lifecycle endpoints',
      },
      {
        name: 'Notifications',
        description: 'User notification endpoints',
      },
      {
        name: 'Tenants',
        description: 'Tenant/Organization management endpoints',
      },
      {
        name: 'Files',
        description: 'File upload and management endpoints',
      },
      {
        name: 'Health',
        description: 'Health check and system status endpoints',
      },
    ],
  },
  apis: [
    './src/modules/*/routes.ts',
    './src/modules/*/routes/*.ts',
    './src/shared/routes/*.ts',
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
