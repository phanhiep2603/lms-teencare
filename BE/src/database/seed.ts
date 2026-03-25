import { DataSource } from 'typeorm';
import { Parent } from '../modules/parents/entities/parent.entity';
import { Student, Gender } from '../modules/students/entities/student.entity';
import { ClassEntity, DayOfWeek } from '../modules/classes/entities/class.entity';
import { Subscription } from '../modules/subscriptions/entities/subscription.entity';

export async function seedDatabase(dataSource: DataSource) {
  const parentRepo = dataSource.getRepository(Parent);
  const studentRepo = dataSource.getRepository(Student);
  const classRepo = dataSource.getRepository(ClassEntity);
  const subscriptionRepo = dataSource.getRepository(Subscription);

  // Seed Parents
  const parent1 = await parentRepo.save(parentRepo.create({
    name: 'Nguyen Van An',
    phone: '0901234567',
    email: 'an.nguyen@example.com',
  }));

  const parent2 = await parentRepo.save(parentRepo.create({
    name: 'Tran Thi Bich',
    phone: '0912345678',
    email: 'bich.tran@example.com',
  }));

  // Seed Students
  const student1 = await studentRepo.save(studentRepo.create({
    name: 'Nguyen Van Minh',
    dob: new Date('2012-03-15'),
    gender: Gender.MALE,
    current_grade: '6',
    parent_id: parent1.id,
  }));

  const student2 = await studentRepo.save(studentRepo.create({
    name: 'Nguyen Thi Lan',
    dob: new Date('2014-07-20'),
    gender: Gender.FEMALE,
    current_grade: '4',
    parent_id: parent1.id,
  }));

  const student3 = await studentRepo.save(studentRepo.create({
    name: 'Tran Van Duc',
    dob: new Date('2011-11-05'),
    gender: Gender.MALE,
    current_grade: '7',
    parent_id: parent2.id,
  }));

  // Seed Classes
  await classRepo.save([
    classRepo.create({
      name: 'Math Advanced A1',
      subject: 'Mathematics',
      day_of_week: DayOfWeek.MONDAY,
      time_slot: '08:00-09:30',
      teacher_name: 'Mr. Tuan',
      max_students: 15,
    }),
    classRepo.create({
      name: 'English Basic B2',
      subject: 'English',
      day_of_week: DayOfWeek.WEDNESDAY,
      time_slot: '14:00-15:30',
      teacher_name: 'Ms. Linh',
      max_students: 20,
    }),
    classRepo.create({
      name: 'Physics Grade 7',
      subject: 'Physics',
      day_of_week: DayOfWeek.FRIDAY,
      time_slot: '09:00-10:30',
      teacher_name: 'Mr. Hung',
      max_students: 12,
    }),
  ]);

  // Seed Subscriptions
  await subscriptionRepo.save([
    subscriptionRepo.create({
      student_id: student1.id,
      package_name: 'Standard 10 Sessions',
      start_date: new Date('2026-01-01'),
      end_date: new Date('2026-06-30'),
      total_sessions: 10,
      used_sessions: 2,
    }),
    subscriptionRepo.create({
      student_id: student2.id,
      package_name: 'Premium 20 Sessions',
      start_date: new Date('2026-02-01'),
      end_date: new Date('2026-08-31'),
      total_sessions: 20,
      used_sessions: 0,
    }),
    subscriptionRepo.create({
      student_id: student3.id,
      package_name: 'Standard 10 Sessions',
      start_date: new Date('2026-01-15'),
      end_date: new Date('2026-07-15'),
      total_sessions: 10,
      used_sessions: 5,
    }),
  ]);

  console.log('Database seeded successfully!');
}
