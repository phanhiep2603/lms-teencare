import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { ClassRegistration } from '../../registrations/entities/registration.entity';

export enum DayOfWeek {
  MONDAY = 'Monday',
  TUESDAY = 'Tuesday',
  WEDNESDAY = 'Wednesday',
  THURSDAY = 'Thursday',
  FRIDAY = 'Friday',
  SATURDAY = 'Saturday',
  SUNDAY = 'Sunday',
}

@Entity('classes')
export class ClassEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  subject: string;

  @Column({ type: 'enum', enum: DayOfWeek })
  day_of_week: DayOfWeek;

  @Column()
  time_slot: string; // format: "HH:MM-HH:MM" e.g. "08:00-09:30"

  @Column()
  teacher_name: string;

  @Column({ type: 'int' })
  max_students: number;

  @OneToMany(() => ClassRegistration, (reg) => reg.class)
  registrations: ClassRegistration[];

  @CreateDateColumn()
  created_at: Date;
}
