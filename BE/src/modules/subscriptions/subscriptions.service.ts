import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription } from './entities/subscription.entity';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { Student } from '../students/entities/student.entity';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepo: Repository<Subscription>,
    @InjectRepository(Student)
    private readonly studentRepo: Repository<Student>,
  ) {}

  async create(dto: CreateSubscriptionDto): Promise<Subscription> {
    const student = await this.studentRepo.findOne({ where: { id: dto.student_id } });
    if (!student) throw new NotFoundException(`Student #${dto.student_id} not found`);

    const subscription = this.subscriptionRepo.create({ ...dto, used_sessions: 0 });
    return this.subscriptionRepo.save(subscription);
  }

  async findOne(id: string): Promise<Subscription> {
    const sub = await this.subscriptionRepo.findOne({
      where: { id },
      relations: ['student'],
    });
    if (!sub) throw new NotFoundException(`Subscription #${id} not found`);
    return sub;
  }

  async useSession(id: string): Promise<Subscription> {
    const sub = await this.findOne(id);
    if (sub.used_sessions >= sub.total_sessions) {
      throw new BadRequestException('No sessions remaining');
    }
    sub.used_sessions += 1;
    return this.subscriptionRepo.save(sub);
  }

  async findByStudent(studentId: string): Promise<Subscription[]> {
    return this.subscriptionRepo.find({ where: { student_id: studentId } });
  }
}
