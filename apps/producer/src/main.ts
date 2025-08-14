import { NestFactory } from '@nestjs/core';
import { ProducerModule } from './producer.module';
import { ProducerService } from './producer.service';

async function bootstrap() {
  const app = await NestFactory.create(ProducerModule);
  
  const producerService = app.get(ProducerService);
  
  console.log('🚀 X-ray Data Producer starting...');
  
  // Start producing data
  await producerService.startProducing();
  
  // Keep the application running
  process.on('SIGINT', async () => {
    console.log('\n📴 Shutting down producer...');
    await producerService.stopProducing();
    await app.close();
    process.exit(0);
  });
}

bootstrap();