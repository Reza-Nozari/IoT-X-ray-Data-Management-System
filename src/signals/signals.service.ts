import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Signal, SignalDocument } from "./schemas/signal.schema";
import { CreateSignalDto } from "./dto/create-signal.dto";
import { UpdateSignalDto } from "./dto/update-signal.dto";
import { QuerySignalDto } from "./dto/query-signal.dto";

@Injectable()
export class SignalsService {
  private readonly logger = new Logger(SignalsService.name);

  constructor(
    @InjectModel(Signal.name) private signalModel: Model<SignalDocument>
  ) {}

  async processXrayData(rawData: any): Promise<SignalDocument> {
    try {
      this.logger.log(
        `Processing x-ray data for device: ${Object.keys(rawData)[0]}`
      );

      const deviceId = Object.keys(rawData)[0];
      const deviceData = rawData[deviceId];

      if (!deviceData || !deviceData.data || !deviceData.time) {
        throw new Error("Invalid x-ray data format");
      }

      // Transform raw data to our format
      const dataPoints = deviceData.data.map(([time, coordinates]) => ({
        time,
        coordinates: {
          x: coordinates[0],
          y: coordinates[1],
          speed: coordinates[2],
        },
      }));

      // Calculate statistics
      const statistics = this.calculateStatistics(dataPoints);

      // Calculate data metrics
      const dataLength = dataPoints.length;
      const dataVolume = JSON.stringify(rawData).length;

      const signalData: CreateSignalDto = {
        deviceId,
        timestamp: deviceData.time,
        dataLength,
        dataVolume,
        dataPoints,
        statistics,
        status: "processed",
      };

      return await this.create(signalData);
    } catch (error) {
      this.logger.error("Error processing x-ray data:", error);
      throw error;
    }
  }

  private calculateStatistics(dataPoints: any[]): any {
    if (dataPoints.length === 0) {
      return null;
    }

    const xCoords = dataPoints.map((dp) => dp.coordinates.x);
    const yCoords = dataPoints.map((dp) => dp.coordinates.y);
    const speeds = dataPoints.map((dp) => dp.coordinates.speed);

    return {
      minX: Math.min(...xCoords),
      maxX: Math.max(...xCoords),
      minY: Math.min(...yCoords),
      maxY: Math.max(...yCoords),
      minSpeed: Math.min(...speeds),
      maxSpeed: Math.max(...speeds),
      avgSpeed: speeds.reduce((sum, speed) => sum + speed, 0) / speeds.length,
    };
  }

  async create(createSignalDto: CreateSignalDto): Promise<SignalDocument> {
    try {
      const createdSignal = new this.signalModel(createSignalDto);
      const savedSignal = await createdSignal.save();
      this.logger.log(`Signal created with ID: ${savedSignal._id}`);
      return savedSignal;
    } catch (error) {
      this.logger.error("Error creating signal:", error);
      throw error;
    }
  }

  async findAll(queryDto: QuerySignalDto = {}): Promise<{
    data: SignalDocument[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const {
        page = 1,
        limit = 10,
        sortBy = "timestamp",
        sortOrder = "desc",
        deviceId,
        status,
        timestampFrom,
        timestampTo,
        dateFrom,
        dateTo,
        minDataLength,
        maxDataLength,
      } = queryDto;

      // Build filter object
      const filter: any = {};

      if (deviceId) {
        filter.deviceId = deviceId;
      }

      if (status) {
        filter.status = status;
      }

      if (timestampFrom || timestampTo) {
        filter.timestamp = {};
        if (timestampFrom) filter.timestamp.$gte = timestampFrom;
        if (timestampTo) filter.timestamp.$lte = timestampTo;
      }

      if (dateFrom || dateTo) {
        filter.createdAt = {};
        if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
        if (dateTo) filter.createdAt.$lte = new Date(dateTo);
      }

      if (minDataLength || maxDataLength) {
        filter.dataLength = {};
        if (minDataLength) filter.dataLength.$gte = minDataLength;
        if (maxDataLength) filter.dataLength.$lte = maxDataLength;
      }

      // Calculate pagination
      const skip = (page - 1) * limit;
      const sortObj: any = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

      // Execute queries
      const [data, total] = await Promise.all([
        this.signalModel
          .find(filter)
          .sort(sortObj)
          .skip(skip)
          .limit(limit)
          .exec(),
        this.signalModel.countDocuments(filter),
      ]);

      const totalPages = Math.ceil(total / limit);

      this.logger.log(`Found ${total} signals with current filters`);

      return {
        data,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      this.logger.error("Error finding signals:", error);
      throw error;
    }
  }

  async findOne(id: string): Promise<SignalDocument> {
    try {
      const signal = await this.signalModel.findById(id).exec();
      if (!signal) {
        throw new NotFoundException(`Signal with ID ${id} not found`);
      }
      return signal;
    } catch (error) {
      this.logger.error(`Error finding signal with ID ${id}:`, error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw error;
    }
  }

  async update(
    id: string,
    updateSignalDto: UpdateSignalDto
  ): Promise<SignalDocument> {
    try {
      const updatedSignal = await this.signalModel
        .findByIdAndUpdate(id, updateSignalDto, { new: true })
        .exec();

      if (!updatedSignal) {
        throw new NotFoundException(`Signal with ID ${id} not found`);
      }

      this.logger.log(`Signal updated with ID: ${id}`);
      return updatedSignal;
    } catch (error) {
      this.logger.error(`Error updating signal with ID ${id}:`, error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const result = await this.signalModel.findByIdAndDelete(id).exec();
      if (!result) {
        throw new NotFoundException(`Signal with ID ${id} not found`);
      }
      this.logger.log(`Signal deleted with ID: ${id}`);
    } catch (error) {
      this.logger.error(`Error deleting signal with ID ${id}:`, error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw error;
    }
  }

  async getStatistics(): Promise<any> {
    try {
      const stats = await this.signalModel.aggregate([
        {
          $group: {
            _id: null,
            totalSignals: { $sum: 1 },
            uniqueDevices: { $addToSet: "$deviceId" },
            avgDataLength: { $avg: "$dataLength" },
            totalDataVolume: { $sum: "$dataVolume" },
            statusCounts: {
              $push: "$status",
            },
          },
        },
        {
          $project: {
            _id: 0,
            totalSignals: 1,
            uniqueDevicesCount: { $size: "$uniqueDevices" },
            avgDataLength: { $round: ["$avgDataLength", 2] },
            totalDataVolume: 1,
            processedCount: {
              $size: {
                $filter: {
                  input: "$statusCounts",
                  cond: { $eq: ["$$this", "processed"] },
                },
              },
            },
            errorCount: {
              $size: {
                $filter: {
                  input: "$statusCounts",
                  cond: { $eq: ["$$this", "error"] },
                },
              },
            },
            pendingCount: {
              $size: {
                $filter: {
                  input: "$statusCounts",
                  cond: { $eq: ["$$this", "pending"] },
                },
              },
            },
          },
        },
      ]);

      return (
        stats[0] || {
          totalSignals: 0,
          uniqueDevicesCount: 0,
          avgDataLength: 0,
          totalDataVolume: 0,
          processedCount: 0,
          errorCount: 0,
          pendingCount: 0,
        }
      );
    } catch (error) {
      this.logger.error("Error getting statistics:", error);
      throw error;
    }
  }

  async findByDeviceId(
    deviceId: string,
    queryDto: QuerySignalDto = {}
  ): Promise<SignalDocument[]> {
    try {
      const filter = { deviceId, ...queryDto };
      delete filter.deviceId; // Remove to avoid duplication

      const result = await this.findAll({ ...queryDto, deviceId });
      return result.data;
    } catch (error) {
      this.logger.error(`Error finding signals for device ${deviceId}:`, error);
      throw error;
    }
  }
}
