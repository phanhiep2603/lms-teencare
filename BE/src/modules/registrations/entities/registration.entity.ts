import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ClassEntity } from '../../classes/entities/class.entity';
import { Student } from '../../students/entities/student.entity';

@Entity('class_registrations')
export class ClassRegistration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  class_id: string;

  @Column()
  student_id: string;

  @ManyToOne(() => ClassEntity, (cls) => cls.registrations, { eager: false })
  @JoinColumn({ name: 'class_id' })
  class: ClassEntity;

  @ManyToOne(() => Student, (student) => student.registrations, { eager: false })
  @JoinColumn({ name: 'student_id' })
  student: Student;

  @CreateDateColumn()
  created_at: Date;
}
