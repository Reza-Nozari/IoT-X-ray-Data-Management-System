import { Module } from '@nestjs/common';
import { RabbitMQService } from './rabbitmq.service';
import { XrayConsumer } from './consumers/xray.consumer';
import { SignalsModule } from '../signals/signals.module';

@Module({
  imports: [SignalsModule],
  providers: [RabbitMQService, XrayConsumer],
  exports: [RabbitMQService],
})
export class RabbitMQModule {}