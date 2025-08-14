// MongoDB initialization script
// This script runs when the MongoDB container starts for the first time

print('Starting MongoDB initialization...');

// Switch to the application database
db = db.getSiblingDB('iot-xray-db');

// Create collections with validation
db.createCollection('signals', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['deviceId', 'timestamp', 'dataLength', 'dataVolume', 'dataPoints'],
      properties: {
        deviceId: {
          bsonType: 'string',
          description: 'Device ID must be a string and is required'
        },
        timestamp: {
          bsonType: 'number',
          description: 'Timestamp must be a number and is required'
        },
        dataLength: {
          bsonType: 'number',
          minimum: 0,
          description: 'Data length must be a non-negative number and is required'
        },
        dataVolume: {
          bsonType: 'number',
          minimum: 0,
          description: 'Data volume must be a non-negative number and is required'
        },
        dataPoints: {
          bsonType: 'array',
          description: 'Data points must be an array and is required',
          items: {
            bsonType: 'object',
            required: ['time', 'coordinates'],
            properties: {
              time: {
                bsonType: 'number',
                description: 'Time must be a number'
              },
              coordinates: {
                bsonType: 'object',
                required: ['x', 'y', 'speed'],
                properties: {
                  x: { bsonType: 'number', description: 'X coordinate must be a number' },
                  y: { bsonType: 'number', description: 'Y coordinate must be a number' },
                  speed: { bsonType: 'number', description: 'Speed must be a number' }
                }
              }
            }
          }
        },
        status: {
          bsonType: 'string',
          enum: ['processed', 'error', 'pending'],
          description: 'Status must be one of: processed, error, pending'
        }
      }
    }
  }
});

// Create indexes for better performance
db.signals.createIndex({ deviceId: 1 });
db.signals.createIndex({ timestamp: 1 });
db.signals.createIndex({ status: 1 });
db.signals.createIndex({ createdAt: 1 });
db.signals.createIndex({ deviceId: 1, timestamp: -1 });

// Create compound index for common queries
db.signals.createIndex({ 
  deviceId: 1, 
  status: 1, 
  timestamp: -1 
});

print('MongoDB initialization completed successfully!');

// Optional: Insert sample data for testing
if (process.env.NODE_ENV === 'development') {
  print('Inserting sample data for development...');
  
  const sampleSignal = {
    deviceId: '66bb584d4ae73e488c30a072',
    timestamp: Date.now(),
    dataLength: 2,
    dataVolume: 150,
    dataPoints: [
      {
        time: 762,
        coordinates: {
          x: 51.339764,
          y: 12.339223833333334,
          speed: 1.2038000000000002
        }
      },
      {
        time: 1766,
        coordinates: {
          x: 51.33977733333333,
          y: 12.339211833333334,
          speed: 1.531604
        }
      }
    ],
    statistics: {
      minX: 51.339764,
      maxX: 51.33977733333333,
      minY: 12.339211833333334,
      maxY: 12.339223833333334,
      minSpeed: 1.2038000000000002,
      maxSpeed: 1.531604,
      avgSpeed: 1.367702
    },
    status: 'processed',
    processedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  db.signals.insertOne(sampleSignal);
  print('Sample data inserted successfully!');
}