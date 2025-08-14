import { IsString, IsNumber, IsArray, ValidateNested, IsOptional, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CoordinatesDto {
  @ApiProperty({ description: 'X coordinate' })
  @IsNumber()
  x: number;

  @ApiProperty({ description: 'Y coordinate' })
  @IsNumber()
  y: number;

  @ApiProperty({ description: 'Speed value' })
  @IsNumber()
  speed: number;
}

class DataPointDto {
  @ApiProperty({ description: 'Time value' })
  @IsNumber()
  time: number;

  @ApiProperty({ description: 'Coordinate data', type: CoordinatesDto })
  @ValidateNested()
  @Type(() => CoordinatesDto)
  coordinates: CoordinatesDto;
}

class StatisticsDto {
  @ApiProperty({ description: 'Minimum X coordinate' })
  @IsNumber()
  minX: number;

  @ApiProperty({ description: 'Maximum X coordinate' })
  @IsNumber()
  maxX: number;

  @ApiProperty({ description: 'Minimum Y coordinate' })
  @IsNumber()
  minY: number;

  @ApiProperty({ description: 'Maximum Y coordinate' })
  @IsNumber()
  maxY: number;

  @ApiProperty({ description: 'Minimum speed' })
  @IsNumber()
  minSpeed: number;

  @ApiProperty({ description: 'Maximum speed' })
  @IsNumber()
  maxSpeed: number;

  @ApiProperty({ description: 'Average speed' })
  @IsNumber()
  avgSpeed: number;
}

export class CreateSignalDto {
  @ApiProperty({ description: 'Device ID that sent the x-ray data' })
  @IsString()
  deviceId: string;

  @ApiProperty({ description: 'Timestamp when data was collected' })
  @IsNumber()
  timestamp: number;

  @ApiProperty({ description: 'Number of data points' })
  @IsNumber()
  dataLength: number;

  @ApiProperty({ description: 'Total volume of data in bytes' })
  @IsNumber()
  dataVolume: number;

  @ApiProperty({ description: 'Array of x-ray data points', type: [DataPointDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DataPointDto)
  dataPoints: DataPointDto[];

  @ApiPropertyOptional({ description: 'Statistical analysis of the data', type: StatisticsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => StatisticsDto)
  statistics?: StatisticsDto;

  @ApiPropertyOptional({ description: 'Processing status', enum: ['processed', 'error', 'pending'] })
  @IsOptional()
  @IsEnum(['processed', 'error', 'pending'])
  status?: string;
}