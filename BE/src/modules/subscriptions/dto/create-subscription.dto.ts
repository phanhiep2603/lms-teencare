import { IsDateString, IsInt, IsNotEmpty, IsString, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSubscriptionDto {
  @ApiProperty({ example: 'uuid-of-student' })
  @IsUUID()
  student_id: string;

  @ApiProperty({ example: 'Basic 10 sessions' })
  @IsNotEmpty()
  @IsString()
  package_name: string;

  @ApiProperty({ example: '2026-01-01' })
  @IsDateString()
  start_date: string;

  @ApiProperty({ example: '2026-06-30' })
  @IsDateString()
  end_date: string;

  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(1)
  total_sessions: number;
}
