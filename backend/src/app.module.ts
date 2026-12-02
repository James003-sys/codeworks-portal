import {DashboardModule} from './dashboard/dashboard.module';
import {SchoolAdminModule} from './school-admin/school-admin.module';
import {LearningModule} from './learning/learning.module';
import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { SchoolsModule } from './schools/schools.module';
import { TutorsModule } from './tutors/tutors.module';
import { StudentsModule } from './students/students.module';
import { LessonsModule } from './lessons/lessons.module';
import { ReportsModule } from './reports/reports.module';
import { ProjectsModule } from './projects/projects.module';
import { ReviewsModule } from './reviews/reviews.module';
import { RatingsModule } from './ratings/ratings.module';
import { PerformanceModule } from './performance/performance.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    PrismaModule,
    DashboardModule,
    SchoolAdminModule,
    LearningModule,
    AuthModule,
    UsersModule,
    SchoolsModule,
    TutorsModule,
    StudentsModule,
    LessonsModule,
    ReportsModule,
    ProjectsModule,
    ReviewsModule,
    RatingsModule,
    PerformanceModule,
    NotificationsModule,
  ],
})
export class AppModule {}
