import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as amqp from 'amqplib';

@Injectable()
export class ProducerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ProducerService.name);
  private connection: amqp.Connection;
  private channel: amqp.Channel;
  private isProducing = false;
  private producingInterval: NodeJS.Timeout;

  private readonly rabbitmqUrl: string;
  private readonly xrayQueue: string;

  // Sample device IDs
  private readonly deviceIds = [
    '66bb584d4ae73e488c30a072',
    '66bb584d4ae73e488c30a073',
    '66bb584d4ae73e488c30a074',
    '66bb584d4ae73e488c30a075',
    '66bb584d4ae73e488c30a076',
  ];

  constructor() {
    this.rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
    this.xrayQueue = process.env.RABBITMQ_QUEUE_XRAY || 'xray-data-queue';
  }

  async onModuleInit() {
    await this.connect();
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private async connect(): Promise<void> {
    try {
      this.connection = await amqp.connect(this.rabbitmqUrl);
      this.channel = await this.connection.createChannel();
      
      // Assert the queue
      await this.channel.assertQueue(this.xrayQueue, { durable: true });
      
      this.logger.log('Connected to RabbitMQ');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }

  private async disconnect(): Promise<void> {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      this.logger.log('Disconnected from RabbitMQ');
    } catch (error) {
      this.logger.error('Error disconnecting from RabbitMQ:', error);
    }
  }

  async startProducing(): Promise<void> {
    if (this.isProducing) {
      this.logger.warn('Producer is already running');
      return;
    }

    this.isProducing = true;
    this.logger.log('Starting x-ray data production...');

    // Send initial batch
    await this.sendBatchData();

    // Set up interval to send data every 10 seconds
    this.producingInterval = setInterval(async () => {
      try {
        await this.sendBatchData();
      } catch (error) {
        this.logger.error('Error sending batch data:', error);
      }
    }, 10000);

    this.logger.log('Producer started successfully');
  }

  async stopProducing(): Promise<void> {
    if (!this.isProducing) {
      return;
    }

    this.isProducing = false;
    
    if (this.producingInterval) {
      clearInterval(this.producingInterval);
    }

    this.logger.log('Producer stopped');
  }

  private async sendBatchData(): Promise<void> {
    const promises = this.deviceIds.map(deviceId => this.sendXrayData(deviceId));
    await Promise.all(promises);
    this.logger.log(`Sent x-ray data for ${this.deviceIds.length} devices`);
  }

  private async sendXrayData(deviceId: string): Promise<void> {
    try {
      const xrayData = this.generateXrayData(deviceId);
      const message = Buffer.from(JSON.stringify(xrayData));
      
      await this.channel.sendToQueue(this.xrayQueue, message, {
        persistent: true,
        timestamp: Date.now(),
      });

      this.logger.debug(`Sent x-ray data for device: ${deviceId}`);
    } catch (error) {
      this.logger.error(`Error sending x-ray data for device ${deviceId}:`, error);
    }
  }

  private generateXrayData(deviceId: string): any {
    const timestamp = Date.now();
    const dataPoints = this.generateDataPoints();

    return {
      [deviceId]: {
        data: dataPoints,
        time: timestamp,
      },
    };
  }

  private generateDataPoints(): Array<[number, [number, number, number]]> {
    const numPoints = Math.floor(Math.random() * 50) + 20; // 20-70 data points
    const dataPoints: Array<[number, [number, number, number]]> = [];
    
    let currentTime = Math.floor(Math.random() * 1000);
    
    // Base coordinates (simulating movement around a central point)
    const baseX = 51.3397 + (Math.random() - 0.5) * 0.001; // Small variation around base
    const baseY = 12.3392 + (Math.random() - 0.5) * 0.001;

    for (let i = 0; i < numPoints; i++) {
      currentTime += Math.floor(Math.random() * 1000) + 500; // 500-1500ms intervals
      
      // Generate coordinates with realistic movement patterns
      const x = baseX + (Math.random() - 0.5) * 0.0005; // Small movements
      const y = baseY + (Math.random() - 0.5) * 0.0005;
      const speed = Math.random() * 3 + 0.1; // 0.1 to 3.1 speed units

      dataPoints.push([currentTime, [x, y, speed]]);
    }

    return dataPoints;
  }

  // Method to send custom x-ray data (useful for testing)
  async sendCustomData(data: any): Promise<void> {
    try {
      const message = Buffer.from(JSON.stringify(data));
      await this.channel.sendToQueue(this.xrayQueue, message, {
        persistent: true,
        timestamp: Date.now(),
      });
      this.logger.log('Custom x-ray data sent successfully');
    } catch (error) {
      this.logger.error('Error sending custom x-ray data:', error);
      throw error;
    }
  }
}