import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SignalDocument = Signal & Document;

@Schema({
  collection: 'signals',
  timestamps: true,
})
export class Signal {
  @Prop({ required: true, index: true })
  deviceId: string;

  @Prop({ required: true, index: true })
  timestamp: number;

  @Prop({ required: true })
  dataLength: number;

  @Prop({ required: true })
  dataVolume: number;

  @Prop({
    type: [{
      time: { type: Number, required: true },
      coordinates: {
        x: { type: Number, required: true },
        y: { type: Number, required: true },
        speed: { type: Number, required: true },
      }
    }],
    required: true,
  })
  dataPoints: Array<{
    time: number;
    coordinates: {
      x: number;
      y: number;
      speed: number;
    };
  }>;

  @Prop({
    type: {
      minX: Number,
      maxX: Number,
      minY: Number,
      maxY: Number,
      minSpeed: Number,
      maxSpeed: Number,
      avgSpeed: Number,
    },
  })
  statistics: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    minSpeed: number;
    maxSpeed: number;
    avgSpeed: number;
  };

  @Prop({ default: Date.now })
  processedAt: Date;

  @Prop({ default: 'processed', enum: ['processed', 'error', 'pending'] })
  status: string;
}

export const SignalSchema = SchemaFactory.createForClass(Signal);