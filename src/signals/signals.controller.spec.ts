import { Test, TestingModule } from '@nestjs/testing';
import { SignalsController } from './signals.controller';
import { SignalsService } from './signals.service';
import { CreateSignalDto } from './dto/create-signal.dto';
import { UpdateSignalDto } from './dto/update-signal.dto';
import { QuerySignalDto } from './dto/query-signal.dto';

describe('SignalsController', () => {
  let controller: SignalsController;
  let service: SignalsService;

  const mockSignal = {
    _id: '507f1f77bcf86cd799439011',
    deviceId: '66bb584d4ae73e488c30a072',
    timestamp: 1735683480000,
    dataLength: 10,
    dataVolume: 1000,
    dataPoints: [
      {
        time: 762,
        coordinates: {
          x: 51.339764,
          y: 12.339223833333334,
          speed: 1.2038000000000002,
        },
      },
    ],
    statistics: {
      minX: 51.339764,
      maxX: 51.339764,
      minY: 12.339223833333334,
      maxY: 12.339223833333334,
      minSpeed: 1.2038000000000002,
      maxSpeed: 1.2038000000000002,
      avgSpeed: 1.2038000000000002,
    },
    status: 'processed',
  };

  const mockSignalsService = {
    create: jest.fn().mockResolvedValue(mockSignal),
    findAll: jest.fn().mockResolvedValue({
      data: [mockSignal],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    }),
    findOne: jest.fn().mockResolvedValue(mockSignal),
    update: jest.fn().mockResolvedValue(mockSignal),
    remove: jest.fn().mockResolvedValue(undefined),
    getStatistics: jest.fn().mockResolvedValue({
      totalSignals: 10,
      uniqueDevicesCount: 5,
      avgDataLength: 25.5,
      totalDataVolume: 10000,
      processedCount: 8,
      errorCount: 1,
      pendingCount: 1,
    }),
    findByDeviceId: jest.fn().mockResolvedValue([mockSignal]),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SignalsController],
      providers: [
        {
          provide: SignalsService,
          useValue: mockSignalsService,
        },
      ],
    }).compile();

    controller = module.get<SignalsController>(SignalsController);
    service = module.get<SignalsService>(SignalsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a signal', async () => {
      const createSignalDto: CreateSignalDto = {
        deviceId: '66bb584d4ae73e488c30a072',
        timestamp: 1735683480000,
        dataLength: 1,
        dataVolume: 100,
        dataPoints: [
          {
            time: 762,
            coordinates: {
              x: 51.339764,
              y: 12.339223833333334,
              speed: 1.2038000000000002,
            },
          },
        ],
      };

      const result = await controller.create(createSignalDto);

      expect(result).toEqual(mockSignal);
      expect(service.create).toHaveBeenCalledWith(createSignalDto);
    });
  });

  describe('findAll', () => {
    it('should return paginated signals', async () => {
      const queryDto: QuerySignalDto = { page: 1, limit: 10 };

      const result = await controller.findAll(queryDto);

      expect(result).toEqual({
        data: [mockSignal],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
      expect(service.findAll).toHaveBeenCalledWith(queryDto);
    });
  });

  describe('findOne', () => {
    it('should return a signal by id', async () => {
      const id = '507f1f77bcf86cd799439011';

      const result = await controller.findOne(id);

      expect(result).toEqual(mockSignal);
      expect(service.findOne).toHaveBeenCalledWith(id);
    });
  });

  describe('update', () => {
    it('should update a signal', async () => {
      const id = '507f1f77bcf86cd799439011';
      const updateDto: UpdateSignalDto = { status: 'error' };

      const result = await controller.update(id, updateDto);

      expect(result).toEqual(mockSignal);
      expect(service.update).toHaveBeenCalledWith(id, updateDto);
    });
  });

  describe('remove', () => {
    it('should delete a signal', async () => {
      const id = '507f1f77bcf86cd799439011';

      const result = await controller.remove(id);

      expect(result).toBeUndefined();
      expect(service.remove).toHaveBeenCalledWith(id);
    });
  });

  describe('getStatistics', () => {
    it('should return statistics', async () => {
      const result = await controller.getStatistics();

      expect(result).toEqual({
        totalSignals: 10,
        uniqueDevicesCount: 5,
        avgDataLength: 25.5,
        totalDataVolume: 10000,
        processedCount: 8,
        errorCount: 1,
        pendingCount: 1,
      });
      expect(service.getStatistics).toHaveBeenCalled();
    });
  });

  describe('findByDeviceId', () => {
    it('should return signals for a device', async () => {
      const deviceId = '66bb584d4ae73e488c30a072';
      const queryDto: QuerySignalDto = {};

      const result = await controller.findByDeviceId(deviceId, queryDto);

      expect(result).toEqual([mockSignal]);
      expect(service.findByDeviceId).toHaveBeenCalledWith(deviceId, queryDto);
    });
  });
});