# IoT X-ray Data Management System

A comprehensive NestJS application that processes x-ray data from IoT devices using RabbitMQ, stores processed information in MongoDB, and provides RESTful API endpoints for data retrieval and analysis.

## 🚀 Features

- **RabbitMQ Integration**: Robust message queue system for processing IoT x-ray data
- **Data Processing**: Automatic processing and statistical analysis of incoming x-ray data
- **RESTful API**: Complete CRUD operations with advanced filtering and pagination
- **Real-time Statistics**: Analytics dashboard for processed data insights
- **Producer Simulation**: Simulate IoT devices sending x-ray data
- **Comprehensive Testing**: Unit tests with high coverage
- **API Documentation**: Interactive Swagger documentation
- **Docker Support**: Containerized deployment ready

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v18 or higher)
- **MongoDB** (v5.0 or higher)
- **RabbitMQ** (v3.9 or higher)
- **Docker & Docker Compose** (optional, for containerized deployment)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd iot-xray-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   # Database Configuration
   MONGODB_URI=mongodb://localhost:27017/iot-xray-db

   # RabbitMQ Configuration
   RABBITMQ_URL=amqp://localhost:5672
   RABBITMQ_QUEUE_XRAY=xray-data-queue

   # Application Configuration
   PORT=3000
   NODE_ENV=development

   # API Configuration
   API_PREFIX=api/v1
   ```

## 🚦 Quick Start

### Using Docker Compose (Recommended)

1. **Start all services**
   ```bash
   docker-compose up -d
   ```

   This will start:
   - MongoDB (port 27017)
   - RabbitMQ (port 5672, Management UI: 15672)
   - Main Application (port 3000)
   - Producer Application

2. **Access the application**
   - API: http://localhost:3000
   - Swagger Documentation: http://localhost:3000/api/docs
   - RabbitMQ Management: http://localhost:15672 (guest/guest)

### Manual Setup

1. **Start MongoDB**
   ```bash
   # Using Docker
   docker run -d --name mongodb -p 27017:27017 mongo:latest

   # Or start your local MongoDB service
   sudo systemctl start mongod
   ```

2. **Start RabbitMQ**
   ```bash
   # Using Docker
   docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management

   # Or start your local RabbitMQ service
   sudo systemctl start rabbitmq-server
   ```

3. **Start the main application**
   ```bash
   npm run start:dev
   ```

4. **Start the producer (in another terminal)**
   ```bash
   npm run producer:start
   ```

## 📊 Sample Data Format

The system processes x-ray data in the following format:

```json
{
  "66bb584d4ae73e488c30a072": {
    "data": [
      [762, [51.339764, 12.339223833333334, 1.2038000000000002]],
      [1766, [51.33977733333333, 12.339211833333334, 1.531604]]
    ],
    "time": 1735683480000
  }
}
```

Where:
- Key: Device ID
- `data`: Array of `[time, [x-coordinate, y-coordinate, speed]]`
- `time`: Unix timestamp

## 🔗 API Endpoints

### Health Check
- `GET /` - Application health check
- `GET /health` - Detailed health status

### Signals Management
- `POST /api/v1/signals` - Create a new signal
- `GET /api/v1/signals` - Get all signals with filtering and pagination
- `GET /api/v1/signals/:id` - Get signal by ID
- `PATCH /api/v1/signals/:id` - Update signal by ID
- `DELETE /api/v1/signals/:id` - Delete signal by ID

### Analytics
- `GET /api/v1/signals/statistics` - Get system statistics
- `GET /api/v1/signals/device/:deviceId` - Get signals by device ID

### Query Parameters (GET /signals)
- `deviceId` - Filter by device ID
- `status` - Filter by status (processed, error, pending)
- `timestampFrom` / `timestampTo` - Filter by timestamp range
- `dateFrom` / `dateTo` - Filter by date range
- `minDataLength` / `maxDataLength` - Filter by data length
- `page` / `limit` - Pagination (default: page=1, limit=10)
- `sortBy` / `sortOrder` - Sorting (default: timestamp desc)

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run tests with coverage
npm run test:cov

# Run tests in watch mode
npm run test:watch

# Run e2e tests
npm run test:e2e
```

## 📈 Monitoring

### RabbitMQ Management
Access the RabbitMQ management interface at http://localhost:15672
- Username: `guest`
- Password: `guest`

Monitor:
- Queue status and message rates
- Consumer performance
- Connection status

### Application Logs
The application provides structured logging for:
- Data processing events
- Error handling and recovery
- Performance metrics
- Queue operations

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   IoT Devices   │───▶│    RabbitMQ     │───▶│   Consumer      │
│   (Producer)    │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                       │
                                                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   REST API      │◀───│  SignalService  │───▶│    MongoDB      │
│  (Controller)   │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Components

1. **Producer Application**: Simulates IoT devices sending x-ray data
2. **RabbitMQ**: Message queue for reliable data processing
3. **Consumer**: Processes incoming messages and stores data
4. **SignalService**: Business logic for data processing and CRUD operations
5. **REST API**: HTTP endpoints for data access and management
6. **MongoDB**: Persistent storage for processed signals

## 🐳 Docker Deployment

### Build Images
```bash
# Build main application
docker build -t iot-xray-app .

# Build producer application
docker build -f Dockerfile.producer -t iot-xray-producer .
```

### Environment Variables
```env
MONGODB_URI=mongodb://mongodb:27017/iot-xray-db
RABBITMQ_URL=amqp://rabbitmq:5672
PORT=3000
NODE_ENV=production
```

## 🔧 Development

### Project Structure
```
src/
├── app.module.ts           # Main application module
├── main.ts                 # Application entry point
├── rabbitmq/              # RabbitMQ integration
│   ├── rabbitmq.module.ts
│   ├── rabbitmq.service.ts
│   └── consumers/
│       └── xray.consumer.ts
├── signals/               # Signals domain
│   ├── signals.module.ts
│   ├── signals.service.ts
│   ├── signals.controller.ts
│   ├── schemas/
│   │   └── signal.schema.ts
│   └── dto/
│       ├── create-signal.dto.ts
│       ├── update-signal.dto.ts
│       └── query-signal.dto.ts
└── apps/producer/         # Producer application
    ├── src/
    │   ├── main.ts
    │   ├── producer.module.ts
    │   └── producer.service.ts
    └── tsconfig.app.json
```

### Adding New Features

1. **New Data Types**: Extend the `Signal` schema in `src/signals/schemas/`
2. **Additional Queues**: Add new consumers in `src/rabbitmq/consumers/`
3. **API Endpoints**: Extend controllers with new routes
4. **Data Processing**: Add business logic to services

## 🚨 Error Handling

The system implements comprehensive error handling:

- **Message Processing**: Failed messages are nacked and can be sent to dead letter queues
- **Database Operations**: Proper error responses with meaningful messages
- **API Validation**: Input validation with detailed error responses
- **Logging**: Structured logging for debugging and monitoring

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation at `/api/docs`
- Review the logs for debugging information

## 🎯 Future Enhancements

- [ ] Real-time data streaming with WebSockets
- [ ] Advanced analytics and reporting
- [ ] Data export functionality
- [ ] Authentication and authorization
- [ ] Rate limiting and throttling
- [ ] Metrics and performance monitoring
- [ ] Multi-tenant support
- [ ] Data archiving and retention policies