import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { Parent } from '../modules/parents/entities/parent.entity';
import { Student } from '../modules/students/entities/student.entity';
import { ClassEntity } from '../modules/classes/entities/class.entity';
import { ClassRegistration } from '../modules/registrations/entities/registration.entity';
import { Subscription } from '../modules/subscriptions/entities/subscription.entity';
import { seedDatabase } from './seed';

dotenv.config();

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'lms',
  entities: [Parent, Student, ClassEntity, ClassRegistration, Subscription],
  synchronize: true,
});

async function run() {
  try {
    await dataSource.initialize();
    console.log('Connected to database');
    await seedDatabase(dataSource);
    await dataSource.destroy();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

run();
