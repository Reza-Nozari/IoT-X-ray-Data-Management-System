import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as amqp from 'amqplib';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQService.name);
  private connection: amqp.Connection;
  private channel: amqp.Channel;
  private readonly rabbitmqUrl: string;
  private readonly xrayQueue: string;

  constructor() {
    this.rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
    this.xrayQueue = process.env.RABBITMQ_QUEUE_XRAY || 'xray-data-queue';
  }

  async onModuleInit() {
    await this.connect();
    await this.setupQueues();
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private async connect(): Promise<void> {
    try {
      this.connection = await amqp.connect(this.rabbitmqUrl);
      this.channel = await this.connection.createChannel();
      
      this.connection.on('error', (err) => {
        this.logger.error('RabbitMQ connection error:', err);
      });

      this.connection.on('close', () => {
        this.logger.warn('RabbitMQ connection closed');
      });

      this.logger.log('Successfully connected to RabbitMQ');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }

  private async setupQueues(): Promise<void> {
    try {
      // Assert x-ray data queue
      await this.channel.assertQueue(this.xrayQueue, {
        durable: true,
        arguments: {
          'x-message-ttl': 86400000, // 24 hours TTL
        },
      });

      this.logger.log(`Queue "${this.xrayQueue}" asserted successfully`);
    } catch (error) {
      this.logger.error('Failed to setup queues:', error);
      throw error;
    }
  }

  async publishToQueue(queue: string, message: any): Promise<boolean> {
    try {
      const messageBuffer = Buffer.from(JSON.stringify(message));
      return this.channel.sendToQueue(queue, messageBuffer, {
        persistent: true,
        timestamp: Date.now(),
      });
    } catch (error) {
      this.logger.error(`Failed to publish message to queue ${queue}:`, error);
      return false;
    }
  }

  async publishXrayData(data: any): Promise<boolean> {
    return this.publishToQueue(this.xrayQueue, data);
  }

  async consumeFromQueue(
    queue: string,
    callback: (message: any) => Promise<void>,
    options: { prefetch?: number } = {},
  ): Promise<void> {
    try {
      // Set prefetch count for better load balancing
      await this.channel.prefetch(options.prefetch || 1);

      await this.channel.consume(
        queue,
        async (msg) => {
          if (msg) {
            try {
              const content = JSON.parse(msg.content.toString());
              await callback(content);
              this.channel.ack(msg);
            } catch (error) {
              this.logger.error('Error processing message:', error);
              // Reject and don't requeue to avoid infinite loops
              this.channel.nack(msg, false, false);
            }
          }
        },
        {
          noAck: false,
        },
      );

      this.logger.log(`Started consuming from queue: ${queue}`);
    } catch (error) {
      this.logger.error(`Failed to consume from queue ${queue}:`, error);
      throw error;
    }
  }

  getChannel(): amqp.Channel {
    return this.channel;
  }

  getXrayQueue(): string {
    return this.xrayQueue;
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
}