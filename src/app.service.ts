import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'IoT X-ray Data Management System is running!';
  }

  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'IoT X-ray Data Management System',
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
    };
  }
}