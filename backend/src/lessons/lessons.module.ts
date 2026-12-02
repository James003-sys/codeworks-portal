import {LessonAccessService} from './lesson-access.service';
import { Module } from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { LessonsController } from './lessons.controller';

@Module({
  controllers: [LessonsController],
  providers: [LessonsService,LessonAccessService],
  exports: [LessonsService],
})
export class LessonsModule {}
