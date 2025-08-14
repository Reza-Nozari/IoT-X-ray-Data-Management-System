import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ProducerService } from "./producer.service";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: "config.env",
    }),
  ],
  providers: [ProducerService],
})
export class ProducerModule {}
