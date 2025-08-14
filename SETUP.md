# Setup Guide - IoT X-ray Data Management System

## Quick Start (Recommended)

### Using Docker Compose
```bash
# Clone and enter the project directory
git clone <repository-url>
cd iot-xray-management-system

# Start all services (MongoDB, RabbitMQ, Main App, Producer)
docker-compose up -d

# Check logs
docker-compose logs -f

# Test with sample data
npm run test:sample-data

# Access the application
# - API: http://localhost:3000
# - Swagger Docs: http://localhost:3000/api/docs
# - RabbitMQ Management: http://localhost:15672 (admin/admin123)
```

## Manual Setup

### Prerequisites
1. **Node.js** (v18+): https://nodejs.org/
2. **MongoDB** (v5.0+): https://www.mongodb.com/try/download/community
3. **RabbitMQ** (v3.9+): https://www.rabbitmq.com/download.html

### Step-by-Step Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start MongoDB**
   ```bash
   # Windows (if installed as service)
   net start MongoDB

   # Or using Docker
   docker run -d --name mongodb -p 27017:27017 mongo:7.0
   ```

3. **Start RabbitMQ**
   ```bash
   # Windows (if installed as service)
   net start RabbitMQ

   # Or using Docker
   docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3.12-management
   ```

4. **Configure Environment**
   Create a `.env` file in the root directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/iot-xray-db
   RABBITMQ_URL=amqp://localhost:5672
   RABBITMQ_QUEUE_XRAY=xray-data-queue
   PORT=3000
   NODE_ENV=development
   API_PREFIX=api/v1
   ```

5. **Build the Applications**
   ```bash
   npm run build
   npm run build:producer
   ```

6. **Start the Main Application**
   ```bash
   # Development mode
   npm run start:dev

   # Production mode
   npm run start:prod
   ```

7. **Start the Producer (in another terminal)**
   ```bash
   # Development mode
   npm run producer:start

   # Production mode
   npm run producer:start:prod
   ```

## Testing the System

### 1. Health Check
```bash
curl http://localhost:3000/health
```

### 2. Send Sample Data
```bash
# Using the test script
node scripts/test-with-sample-data.js

# Or manually using the API
curl -X POST http://localhost:3000/api/v1/signals \
  -H "Content-Type: application/json" \
  -d @sample-signal.json
```

### 3. Query Data
```bash
# Get all signals
curl http://localhost:3000/api/v1/signals

# Get statistics
curl http://localhost:3000/api/v1/signals/statistics

# Get signals by device
curl "http://localhost:3000/api/v1/signals/device/66bb584d4ae73e488c30a072"
```

## Development Commands

```bash
# Development
npm run start:dev          # Start main app in dev mode
npm run producer:start     # Start producer in dev mode

# Testing
npm test                   # Run unit tests
npm run test:cov          # Run tests with coverage
npm run test:sample-data  # Test with provided x-ray data

# Building
npm run build             # Build main application
npm run build:producer    # Build producer application

# Docker
npm run docker:up         # Start all services
npm run docker:down       # Stop all services
npm run docker:logs       # View logs
npm run docker:build      # Build Docker images

# Development setup (MongoDB + RabbitMQ only)
npm run setup:dev
```

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   - Check if MongoDB (27017), RabbitMQ (5672), or the app (3000) ports are in use
   - Change ports in `.env` file if needed

2. **MongoDB Connection Failed**
   ```bash
   # Check if MongoDB is running
   # Windows:
   net start MongoDB
   
   # Or check Docker container
   docker ps | grep mongo
   ```

3. **RabbitMQ Connection Failed**
   ```bash
   # Check if RabbitMQ is running
   # Windows:
   net start RabbitMQ
   
   # Or check Docker container
   docker ps | grep rabbitmq
   ```

4. **Module Not Found Errors**
   ```bash
   # Clear cache and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

### Windows-Specific Notes

1. **PowerShell Execution Policy**
   If you get execution policy errors:
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

2. **Path Issues**
   Make sure Node.js and npm are in your PATH environment variable.

3. **Docker Desktop**
   Install Docker Desktop for Windows to use Docker commands.

## Monitoring

### Application Logs
- Main app logs: Check console output or Docker logs
- Producer logs: Check console output or Docker logs

### RabbitMQ Management UI
- URL: http://localhost:15672
- Username: admin (or guest for local setup)
- Password: admin123 (or guest for local setup)

### MongoDB
- Connection string: mongodb://localhost:27017/iot-xray-db
- Use MongoDB Compass for GUI: https://www.mongodb.com/products/compass

## API Documentation

Once the application is running, visit:
- **Swagger UI**: http://localhost:3000/api/docs
- **OpenAPI JSON**: http://localhost:3000/api/docs-json

## Next Steps

1. Check the main README.md for detailed architecture information
2. Explore the API using Swagger documentation
3. Monitor RabbitMQ queues in the management interface
4. Run the test suite to ensure everything works correctly