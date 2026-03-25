import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { ClassRegistration } from './entities/registration.entity';
import { CreateRegistrationDto } from './dto/create-registration.dto';
import { ClassEntity } from '../classes/entities/class.entity';
import { Student } from '../students/entities/student.entity';
import { Subscription } from '../subscriptions/entities/subscription.entity';

@Injectable()
export class RegistrationsService {
  constructor(
    @InjectRepository(ClassRegistration)
    private readonly registrationRepo: Repository<ClassRegistration>,
    @InjectRepository(ClassEntity)
    private readonly classRepo: Repository<ClassEntity>,
    @InjectRepository(Student)
    private readonly studentRepo: Repository<Student>,
    @InjectRepository(Subscription)
    private readonly subscriptionRepo: Repository<Subscription>,
  ) {}

  async register(classId: string, dto: CreateRegistrationDto): Promise<{
    id: string;
    class_id: string;
    student_id: string;
    created_at: Date;
    sessions_remaining: number;
    sessions_used: number;
    total_sessions: number;
  }> {
    const cls = await this.classRepo.findOne({ where: { id: classId } });
    if (!cls) throw new NotFoundException(`Class #${classId} not found`);

    // Check max students
    const currentCount = await this.registrationRepo.count({ where: { class_id: classId } });
    if (currentCount >= cls.max_students) {
      throw new BadRequestException('Class is full');
    }

    const student = await this.studentRepo.findOne({ where: { id: dto.student_id } });
    if (!student) throw new NotFoundException(`Student #${dto.student_id} not found`);

    // Check valid subscription
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const subscription = await this.subscriptionRepo.findOne({
      where: {
        student_id: dto.student_id,
        end_date: MoreThanOrEqual(today),
      },
      order: { end_date: 'DESC' },
    });
    if (!subscription) {
      throw new BadRequestException('No valid subscription found for this student');
    }
    if (subscription.used_sessions >= subscription.total_sessions) {
      throw new BadRequestException('No sessions remaining in subscription');
    }

    // Check duplicate registration
    const alreadyRegistered = await this.registrationRepo.findOne({
      where: { class_id: classId, student_id: dto.student_id },
    });
    if (alreadyRegistered) {
      throw new BadRequestException('Student is already registered for this class');
    }

    // Check schedule conflict
    const existingRegistrations = await this.registrationRepo.find({
      where: { student_id: dto.student_id },
      relations: ['class'],
    });

    for (const reg of existingRegistrations) {
      if (reg.class.day_of_week === cls.day_of_week) {
        if (this.isTimeSlotOverlapping(reg.class.time_slot, cls.time_slot)) {
          throw new BadRequestException(
            `Schedule conflict: student already has class "${reg.class.name}" at ${reg.class.time_slot} on ${reg.class.day_of_week}`,
          );
        }
      }
    }

    // Create registration
    const registration = this.registrationRepo.create({
      class_id: classId,
      student_id: dto.student_id,
    });
    await this.registrationRepo.save(registration);

    // Consume 1 session
    subscription.used_sessions += 1;
    await this.subscriptionRepo.save(subscription);

    return {
      id: registration.id,
      class_id: registration.class_id,
      student_id: registration.student_id,
      created_at: registration.created_at,
      sessions_remaining: subscription.total_sessions - subscription.used_sessions,
      sessions_used: subscription.used_sessions,
      total_sessions: subscription.total_sessions,
    };
  }

  async cancel(id: string): Promise<{ message: string; refunded: boolean }> {
    const registration = await this.registrationRepo.findOne({
      where: { id },
      relations: ['class'],
    });
    if (!registration) throw new NotFoundException(`Registration #${id} not found`);

    const withinWindow = this.isWithin24Hours(registration.class);

    await this.registrationRepo.remove(registration);

    if (!withinWindow) {
      // Refund 1 session
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const subscription = await this.subscriptionRepo.findOne({
        where: {
          student_id: registration.student_id,
          end_date: MoreThanOrEqual(today),
        },
        order: { end_date: 'DESC' },
      });
      if (subscription && subscription.used_sessions > 0) {
        subscription.used_sessions -= 1;
        await this.subscriptionRepo.save(subscription);
      }
      return { message: 'Registration cancelled and 1 session refunded', refunded: true };
    }

    return { message: 'Registration cancelled (within 24h window, no refund)', refunded: false };
  }

  async findByStudent(studentId: string): Promise<ClassRegistration[]> {
    return this.registrationRepo.find({
      where: { student_id: studentId },
      relations: ['class'],
    });
  }

  async findByClass(classId: string): Promise<ClassRegistration[]> {
    const cls = await this.classRepo.findOne({ where: { id: classId } });
    if (!cls) throw new NotFoundException(`Class #${classId} not found`);
    return this.registrationRepo.find({
      where: { class_id: classId },
      relations: ['student'],
    });
  }

  private isTimeSlotOverlapping(slot1: string, slot2: string): boolean {
    const [start1, end1] = slot1.split('-').map((t) => this.timeToMinutes(t));
    const [start2, end2] = slot2.split('-').map((t) => this.timeToMinutes(t));
    return start1 < end2 && start2 < end1;
  }

  private timeToMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  }

  private isWithin24Hours(cls: ClassEntity): boolean {
    const now = new Date();
    const dayOfWeekMap: Record<string, number> = {
      Sunday: 0,
      Monday: 1,
      Tuesday: 2,
      Wednesday: 3,
      Thursday: 4,
      Friday: 5,
      Saturday: 6,
    };
    const classDayNumber = dayOfWeekMap[cls.day_of_week];
    const [startTime] = cls.time_slot.split('-');
    const [hours, minutes] = startTime.split(':').map(Number);

    const nextClass = new Date(now);
    nextClass.setHours(hours, minutes, 0, 0);

    const currentDay = now.getDay();
    let daysUntilClass = (classDayNumber - currentDay + 7) % 7;
    if (daysUntilClass === 0 && now >= nextClass) {
      daysUntilClass = 7;
    }
    nextClass.setDate(nextClass.getDate() + daysUntilClass);

    const diffMs = nextClass.getTime() - now.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);

    return diffHours < 24;
  }
}
