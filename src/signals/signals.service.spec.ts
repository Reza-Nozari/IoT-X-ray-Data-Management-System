import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SignalsService } from './signals.service';
import { Signal, SignalDocument } from './schemas/signal.schema';
import { CreateSignalDto } from './dto/create-signal.dto';
import { NotFoundException } from '@nestjs/common';

describe('SignalsService', () => {
  let service: SignalsService;
  let model: Model<SignalDocument>;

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
    save: jest.fn().mockResolvedValue(this),
  };

  const mockModel = {
    new: jest.fn().mockResolvedValue(mockSignal),
    constructor: jest.fn().mockResolvedValue(mockSignal),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    countDocuments: jest.fn(),
    aggregate: jest.fn(),
    exec: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SignalsService,
        {
          provide: getModelToken(Signal.name),
          useValue: mockModel,
        },
      ],
    }).compile();

    service = module.get<SignalsService>(SignalsService);
    model = module.get<Model<SignalDocument>>(getModelToken(Signal.name));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new signal', async () => {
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

      const mockCreatedSignal = {
        ...mockSignal,
        save: jest.fn().mockResolvedValue(mockSignal),
      };

      jest.spyOn(model, 'constructor' as any).mockImplementation(() => mockCreatedSignal);

      const result = await service.create(createSignalDto);

      expect(mockCreatedSignal.save).toHaveBeenCalled();
      expect(result).toEqual(mockSignal);
    });
  });

  describe('processXrayData', () => {
    it('should process raw x-ray data correctly', async () => {
      const rawData = {
        '66bb584d4ae73e488c30a072': {
          data: [
            [762, [51.339764, 12.339223833333334, 1.2038000000000002]],
            [1766, [51.33977733333333, 12.339211833333334, 1.531604]],
          ],
          time: 1735683480000,
        },
      };

      const mockCreatedSignal = {
        ...mockSignal,
        save: jest.fn().mockResolvedValue(mockSignal),
      };

      jest.spyOn(model, 'constructor' as any).mockImplementation(() => mockCreatedSignal);

      const result = await service.processXrayData(rawData);

      expect(mockCreatedSignal.save).toHaveBeenCalled();
      expect(result).toEqual(mockSignal);
    });

    it('should throw error for invalid data format', async () => {
      const invalidData = { invalid: 'data' };

      await expect(service.processXrayData(invalidData)).rejects.toThrow();
    });
  });

  describe('findAll', () => {
    it('should return paginated results', async () => {
      const mockSignals = [mockSignal];
      const mockCount = 1;

      mockModel.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          skip: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue({
              exec: jest.fn().mockResolvedValue(mockSignals),
            }),
          }),
        }),
      });

      mockModel.countDocuments.mockResolvedValue(mockCount);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result).toEqual({
        data: mockSignals,
        total: mockCount,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });
  });

  describe('findOne', () => {
    it('should return a signal by id', async () => {
      const id = '507f1f77bcf86cd799439011';

      mockModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockSignal),
      });

      const result = await service.findOne(id);

      expect(result).toEqual(mockSignal);
      expect(mockModel.findById).toHaveBeenCalledWith(id);
    });

    it('should throw NotFoundException when signal not found', async () => {
      const id = '507f1f77bcf86cd799439011';

      mockModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a signal', async () => {
      const id = '507f1f77bcf86cd799439011';
      const updateDto = { status: 'error' };
      const updatedSignal = { ...mockSignal, ...updateDto };

      mockModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(updatedSignal),
      });

      const result = await service.update(id, updateDto);

      expect(result).toEqual(updatedSignal);
      expect(mockModel.findByIdAndUpdate).toHaveBeenCalledWith(id, updateDto, { new: true });
    });

    it('should throw NotFoundException when signal not found', async () => {
      const id = '507f1f77bcf86cd799439011';
      const updateDto = { status: 'error' };

      mockModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.update(id, updateDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete a signal', async () => {
      const id = '507f1f77bcf86cd799439011';

      mockModel.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockSignal),
      });

      await service.remove(id);

      expect(mockModel.findByIdAndDelete).toHaveBeenCalledWith(id);
    });

    it('should throw NotFoundException when signal not found', async () => {
      const id = '507f1f77bcf86cd799439011';

      mockModel.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.remove(id)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getStatistics', () => {
    it('should return statistics', async () => {
      const mockStats = {
        totalSignals: 10,
        uniqueDevicesCount: 5,
        avgDataLength: 25.5,
        totalDataVolume: 10000,
        processedCount: 8,
        errorCount: 1,
        pendingCount: 1,
      };

      mockModel.aggregate.mockResolvedValue([mockStats]);

      const result = await service.getStatistics();

      expect(result).toEqual(mockStats);
    });

    it('should return default statistics when no data', async () => {
      mockModel.aggregate.mockResolvedValue([]);

      const result = await service.getStatistics();

      expect(result).toEqual({
        totalSignals: 0,
        uniqueDevicesCount: 0,
        avgDataLength: 0,
        totalDataVolume: 0,
        processedCount: 0,
        errorCount: 0,
        pendingCount: 0,
      });
    });
  });
});