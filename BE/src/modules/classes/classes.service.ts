import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClassEntity, DayOfWeek } from './entities/class.entity';
import { CreateClassDto } from './dto/create-class.dto';
import { ClassRegistration } from '../registrations/entities/registration.entity';

type ClassWithCount = ClassEntity & { registered_count: number };

@Injectable()
export class ClassesService {
  constructor(
    @InjectRepository(ClassEntity)
    private readonly classRepo: Repository<ClassEntity>,
    @InjectRepository(ClassRegistration)
    private readonly registrationRepo: Repository<ClassRegistration>,
  ) {}

  async create(dto: CreateClassDto): Promise<ClassEntity> {
    const cls = this.classRepo.create(dto);
    return this.classRepo.save(cls);
  }

  async findAll(): Promise<ClassWithCount[]> {
    const classes = await this.classRepo.find();
    return this.attachCounts(classes);
  }

  async findByDay(day: DayOfWeek): Promise<ClassWithCount[]> {
    const classes = await this.classRepo.find({ where: { day_of_week: day } });
    return this.attachCounts(classes);
  }

  async findOne(id: string): Promise<ClassWithCount> {
    const cls = await this.classRepo.findOne({ where: { id } });
    if (!cls) throw new NotFoundException(`Class #${id} not found`);
    const registered_count = await this.registrationRepo.count({ where: { class_id: id } });
    return { ...cls, registered_count };
  }

  private async attachCounts(classes: ClassEntity[]): Promise<ClassWithCount[]> {
    if (classes.length === 0) return [];

    const counts = await this.registrationRepo
      .createQueryBuilder('reg')
      .select('reg.class_id', 'class_id')
      .addSelect('COUNT(reg.id)', 'count')
      .where('reg.class_id IN (:...ids)', { ids: classes.map((c) => c.id) })
      .groupBy('reg.class_id')
      .getRawMany();

    const countMap = new Map(counts.map((c) => [c.class_id, parseInt(c.count)]));
    return classes.map((cls) => ({ ...cls, registered_count: countMap.get(cls.id) ?? 0 }));
  }
}
