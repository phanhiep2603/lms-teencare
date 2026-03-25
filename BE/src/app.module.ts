import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ParentsModule } from './modules/parents/parents.module';
import { StudentsModule } from './modules/students/students.module';
import { ClassesModule } from './modules/classes/classes.module';
import { RegistrationsModule } from './modules/registrations/registrations.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { Parent } from './modules/parents/entities/parent.entity';
import { Student } from './modules/students/entities/student.entity';
import { ClassEntity } from './modules/classes/entities/class.entity';
import { ClassRegistration } from './modules/registrations/entities/registration.entity';
import { Subscription } from './modules/subscriptions/entities/subscription.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', 'postgres'),
        database: configService.get('DB_DATABASE', 'lms'),
        entities: [Parent, Student, ClassEntity, ClassRegistration, Subscription],
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
    ParentsModule,
    StudentsModule,
    ClassesModule,
    RegistrationsModule,
    SubscriptionsModule,
  ],
})
export class AppModule {}
