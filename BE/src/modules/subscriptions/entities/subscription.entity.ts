import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Student } from '../../students/entities/student.entity';

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  student_id: string;

  @ManyToOne(() => Student, (student) => student.subscriptions, { eager: false })
  @JoinColumn({ name: 'student_id' })
  student: Student;

  @Column()
  package_name: string;

  @Column({ type: 'date' })
  start_date: Date;

  @Column({ type: 'date' })
  end_date: Date;

  @Column({ type: 'int' })
  total_sessions: number;

  @Column({ type: 'int', default: 0 })
  used_sessions: number;

  @CreateDateColumn()
  created_at: Date;
}
