import { IsEnum, IsInt, IsNotEmpty, IsString, Min, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DayOfWeek } from '../entities/class.entity';

export class CreateClassDto {
  @ApiProperty({ example: 'Math Advanced A1' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'Mathematics' })
  @IsNotEmpty()
  @IsString()
  subject: string;

  @ApiProperty({ enum: DayOfWeek, example: DayOfWeek.MONDAY })
  @IsEnum(DayOfWeek)
  day_of_week: DayOfWeek;

  @ApiProperty({ example: '08:00-09:30', description: 'Format: HH:MM-HH:MM' })
  @IsString()
  @Matches(/^\d{2}:\d{2}-\d{2}:\d{2}$/, { message: 'time_slot must be in HH:MM-HH:MM format' })
  time_slot: string;

  @ApiProperty({ example: 'Mr. Tuan' })
  @IsNotEmpty()
  @IsString()
  teacher_name: string;

  @ApiProperty({ example: 20 })
  @IsInt()
  @Min(1)
  max_students: number;
}
