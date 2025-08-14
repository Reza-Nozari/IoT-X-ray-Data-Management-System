import { IsOptional, IsString, IsNumber, IsDateString, IsEnum } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QuerySignalDto {
  @ApiPropertyOptional({ description: 'Filter by device ID' })
  @IsOptional()
  @IsString()
  deviceId?: string;

  @ApiPropertyOptional({ description: 'Filter by status', enum: ['processed', 'error', 'pending'] })
  @IsOptional()
  @IsEnum(['processed', 'error', 'pending'])
  status?: string;

  @ApiPropertyOptional({ description: 'Filter from timestamp (unix timestamp)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  timestampFrom?: number;

  @ApiPropertyOptional({ description: 'Filter to timestamp (unix timestamp)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  timestampTo?: number;

  @ApiPropertyOptional({ description: 'Filter from date (ISO string)' })
  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional({ description: 'Filter to date (ISO string)' })
  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @ApiPropertyOptional({ description: 'Minimum data length' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minDataLength?: number;

  @ApiPropertyOptional({ description: 'Maximum data length' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxDataLength?: number;

  @ApiPropertyOptional({ description: 'Page number (default: 1)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Number of items per page (default: 10, max: 100)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Transform(({ value }) => Math.min(value, 100))
  limit?: number = 10;

  @ApiPropertyOptional({ description: 'Sort field', enum: ['timestamp', 'deviceId', 'dataLength', 'createdAt'] })
  @IsOptional()
  @IsString()
  sortBy?: string = 'timestamp';

  @ApiPropertyOptional({ description: 'Sort order', enum: ['asc', 'desc'] })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}