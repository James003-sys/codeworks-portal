import {StudentProvisioningService} from './student-provisioning.service';
import { Module } from '@nestjs/common';
import { StudentsService } from './students.service';
import { StudentsController } from './students.controller';

@Module({
  controllers: [StudentsController],
  providers: [StudentsService,StudentProvisioningService],
  exports: [StudentsService,StudentProvisioningService],
})
export class StudentsModule {}
