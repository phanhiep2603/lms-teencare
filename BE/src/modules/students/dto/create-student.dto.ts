import { IsEnum, IsNotEmpty, IsString, IsUUID, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Gender } from '../entities/student.entity';

export class CreateStudentDto {
  @ApiProperty({ example: 'Nguyen Van B' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: '2010-05-15' })
  @IsDateString()
  dob: string;

  @ApiProperty({ enum: Gender, example: Gender.MALE })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ example: '5' })
  @IsNotEmpty()
  @IsString()
  current_grade: string;

  @ApiProperty({ example: 'uuid-of-parent' })
  @IsUUID()
  parent_id: string;
}
