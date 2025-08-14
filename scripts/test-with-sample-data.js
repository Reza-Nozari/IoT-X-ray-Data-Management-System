#!/usr/bin/env node

/**
 * Test script to send the provided sample x-ray data to the system
 * This script reads the x-ray.json file and sends it to RabbitMQ for processing
 */

const amqp = require('amqplib');
const fs = require('fs');
const path = require('path');

// Configuration
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://admin:admin123@localhost:5672';
const QUEUE_NAME = process.env.RABBITMQ_QUEUE_XRAY || 'xray-data-queue';
const SAMPLE_DATA_PATH = path.join(__dirname, '..', 'x-ray.json');

async function sendSampleData() {
  let connection;
  let channel;

  try {
    console.log('🚀 Starting sample data test...');
    console.log(`📡 Connecting to RabbitMQ: ${RABBITMQ_URL}`);

    // Connect to RabbitMQ
    connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();

    // Assert queue
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    console.log(`✅ Queue "${QUEUE_NAME}" is ready`);

    // Read sample data
    if (!fs.existsSync(SAMPLE_DATA_PATH)) {
      throw new Error(`Sample data file not found: ${SAMPLE_DATA_PATH}`);
    }

    console.log('📖 Reading sample x-ray data...');
    const sampleData = JSON.parse(fs.readFileSync(SAMPLE_DATA_PATH, 'utf8'));
    console.log(`📊 Sample data contains ${Object.keys(sampleData).length} device(s)`);

    // Send the sample data
    const message = Buffer.from(JSON.stringify(sampleData));
    const sent = channel.sendToQueue(QUEUE_NAME, message, {
      persistent: true,
      timestamp: Date.now(),
    });

    if (sent) {
      console.log('✅ Sample x-ray data sent successfully!');
      console.log('📈 Data will be processed by the consumer and stored in MongoDB');
      
      // Log some statistics about the data
      Object.entries(sampleData).forEach(([deviceId, deviceData]) => {
        if (deviceData.data && Array.isArray(deviceData.data)) {
          console.log(`   📱 Device ${deviceId}: ${deviceData.data.length} data points`);
          console.log(`   ⏰ Timestamp: ${new Date(deviceData.time).toISOString()}`);
        }
      });
    } else {
      throw new Error('Failed to send message to queue');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    // Clean up connections
    try {
      if (channel) await channel.close();
      if (connection) await connection.close();
      console.log('🔌 Disconnected from RabbitMQ');
    } catch (error) {
      console.error('Error closing connections:', error.message);
    }
  }
}

async function testAPI() {
  console.log('\n🧪 Testing API endpoints...');
  
  const baseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api/v1';
  
  try {
    // Test health endpoint
    const healthResponse = await fetch(`${baseUrl.replace('/api/v1', '')}/health`);
    if (healthResponse.ok) {
      const health = await healthResponse.json();
      console.log('✅ Health check passed:', health.status);
    } else {
      console.log('⚠️  Health check failed');
    }

    // Wait a moment for data to be processed
    console.log('⏳ Waiting 5 seconds for data processing...');
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Test signals endpoint
    const signalsResponse = await fetch(`${baseUrl}/signals`);
    if (signalsResponse.ok) {
      const signals = await signalsResponse.json();
      console.log(`✅ Signals API: Found ${signals.total || 0} signals`);
      
      if (signals.data && signals.data.length > 0) {
        const signal = signals.data[0];
        console.log(`   📊 Sample signal: Device ${signal.deviceId}, ${signal.dataLength} data points`);
      }
    } else {
      console.log('⚠️  Signals API test failed');
    }

    // Test statistics endpoint
    const statsResponse = await fetch(`${baseUrl}/signals/statistics`);
    if (statsResponse.ok) {
      const stats = await statsResponse.json();
      console.log('✅ Statistics API:', {
        totalSignals: stats.totalSignals,
        uniqueDevices: stats.uniqueDevicesCount,
        avgDataLength: stats.avgDataLength
      });
    } else {
      console.log('⚠️  Statistics API test failed');
    }

  } catch (error) {
    console.log('⚠️  API testing failed:', error.message);
    console.log('   Make sure the application is running on', baseUrl);
  }
}

// Main execution
async function main() {
  await sendSampleData();
  await testAPI();
  
  console.log('\n🎉 Test completed!');
  console.log('📚 Check the API documentation at: http://localhost:3000/api/docs');
  console.log('🐰 Check RabbitMQ management at: http://localhost:15672 (admin/admin123)');
  
  process.exit(0);
}

// Run if this file is executed directly
if (require.main === module) {
  main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

module.exports = { sendSampleData, testAPI };