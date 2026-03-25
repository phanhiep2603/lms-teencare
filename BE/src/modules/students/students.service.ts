import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from './entities/student.entity';
import { CreateStudentDto } from './dto/create-student.dto';
import { ParentsService } from '../parents/parents.service';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private readonly studentRepo: Repository<Student>,
    private readonly parentsService: ParentsService,
  ) {}

  async create(dto: CreateStudentDto): Promise<Student> {
    await this.parentsService.findOne(dto.parent_id);
    const student = this.studentRepo.create(dto);
    return this.studentRepo.save(student);
  }

  async findOne(id: string): Promise<Student> {
    const student = await this.studentRepo.findOne({
      where: { id },
      relations: ['parent'],
    });
    if (!student) throw new NotFoundException(`Student #${id} not found`);
    return student;
  }

  async findAll(): Promise<Student[]> {
    return this.studentRepo.find({ relations: ['parent'] });
  }
}
