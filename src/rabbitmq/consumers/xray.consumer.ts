import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitMQService } from '../rabbitmq.service';
import { SignalsService } from '../../signals/signals.service';

@Injectable()
export class XrayConsumer implements OnModuleInit {
  private readonly logger = new Logger(XrayConsumer.name);

  constructor(
    private readonly rabbitmqService: RabbitMQService,
    private readonly signalsService: SignalsService,
  ) {}

  async onModuleInit() {
    await this.startConsuming();
  }

  private async startConsuming() {
    try {
      const queueName = this.rabbitmqService.getXrayQueue();
      
      await this.rabbitmqService.consumeFromQueue(
        queueName,
        this.processXrayMessage.bind(this),
        { prefetch: 5 } // Process up to 5 messages concurrently
      );

      this.logger.log(`Started consuming x-ray data from queue: ${queueName}`);
    } catch (error) {
      this.logger.error('Failed to start consuming x-ray data:', error);
    }
  }

  private async processXrayMessage(message: any): Promise<void> {
    try {
      this.logger.log('Processing x-ray message:', JSON.stringify(message).substring(0, 100) + '...');

      // Validate message structure
      if (!message || typeof message !== 'object') {
        throw new Error('Invalid message format');
      }

      // Process and store the x-ray data
      const signal = await this.signalsService.processXrayData(message);
      
      this.logger.log(`Successfully processed x-ray data. Signal ID: ${signal._id}`);
    } catch (error) {
      this.logger.error('Error processing x-ray message:', error);
      // In a production environment, you might want to:
      // 1. Send to a dead letter queue
      // 2. Store error information
      // 3. Send alerts
      throw error; // This will cause the message to be nacked
    }
  }
}