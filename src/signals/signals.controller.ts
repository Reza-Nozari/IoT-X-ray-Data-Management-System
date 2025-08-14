import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { SignalsService } from './signals.service';
import { CreateSignalDto } from './dto/create-signal.dto';
import { UpdateSignalDto } from './dto/update-signal.dto';
import { QuerySignalDto } from './dto/query-signal.dto';

@ApiTags('signals')
@Controller('signals')
export class SignalsController {
  constructor(private readonly signalsService: SignalsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new signal' })
  @ApiResponse({ status: 201, description: 'Signal created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  create(@Body() createSignalDto: CreateSignalDto) {
    return this.signalsService.create(createSignalDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all signals with optional filtering' })
  @ApiResponse({ status: 200, description: 'Signals retrieved successfully' })
  findAll(@Query() queryDto: QuerySignalDto) {
    return this.signalsService.findAll(queryDto);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get signal statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  getStatistics() {
    return this.signalsService.getStatistics();
  }

  @Get('device/:deviceId')
  @ApiOperation({ summary: 'Get signals by device ID' })
  @ApiParam({ name: 'deviceId', description: 'Device ID to filter by' })
  @ApiResponse({ status: 200, description: 'Device signals retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Device not found' })
  findByDeviceId(
    @Param('deviceId') deviceId: string,
    @Query() queryDto: QuerySignalDto,
  ) {
    return this.signalsService.findByDeviceId(deviceId, queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a signal by ID' })
  @ApiParam({ name: 'id', description: 'Signal ID' })
  @ApiResponse({ status: 200, description: 'Signal retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Signal not found' })
  findOne(@Param('id') id: string) {
    return this.signalsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a signal by ID' })
  @ApiParam({ name: 'id', description: 'Signal ID' })
  @ApiResponse({ status: 200, description: 'Signal updated successfully' })
  @ApiResponse({ status: 404, description: 'Signal not found' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  update(@Param('id') id: string, @Body() updateSignalDto: UpdateSignalDto) {
    return this.signalsService.update(id, updateSignalDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a signal by ID' })
  @ApiParam({ name: 'id', description: 'Signal ID' })
  @ApiResponse({ status: 204, description: 'Signal deleted successfully' })
  @ApiResponse({ status: 404, description: 'Signal not found' })
  remove(@Param('id') id: string) {
    return this.signalsService.remove(id);
  }
}