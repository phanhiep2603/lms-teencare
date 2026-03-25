import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { RegistrationsService } from './registrations.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { CreateRegistrationDto } from './dto/create-registration.dto';

@ApiTags('registrations')
@Controller('api')
export class RegistrationsController {
  constructor(
    private readonly registrationsService: RegistrationsService,
    private readonly subscriptionsService: SubscriptionsService,
  ) {}

  @Post('classes/:class_id/register')
  @ApiOperation({ summary: 'Register a student to a class' })
  register(
    @Param('class_id', ParseUUIDPipe) classId: string,
    @Body() dto: CreateRegistrationDto,
  ) {
    return this.registrationsService.register(classId, dto);
  }

  @Delete('registrations/:id')
  @ApiOperation({ summary: 'Cancel a registration (refund if > 24h before class)' })
  cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.registrationsService.cancel(id);
  }

  @Get('students/:student_id/registrations')
  @ApiOperation({ summary: 'Get all registrations for a student' })
  findByStudent(@Param('student_id', ParseUUIDPipe) studentId: string) {
    return this.registrationsService.findByStudent(studentId);
  }

  @Get('classes/:class_id/registrations')
  @ApiOperation({ summary: 'Get all registrations for a class (with student info)' })
  findByClass(@Param('class_id', ParseUUIDPipe) classId: string) {
    return this.registrationsService.findByClass(classId);
  }

  @Get('students/:student_id/subscriptions')
  @ApiOperation({ summary: 'Get all subscriptions for a student' })
  findSubscriptionsByStudent(@Param('student_id', ParseUUIDPipe) studentId: string) {
    return this.subscriptionsService.findByStudent(studentId);
  }
}
