export interface Parent {
  id: string;
  name: string;
  phone: string;
  email: string;
  students?: Student[];
  created_at: string;
}

export interface Student {
  id: string;
  name: string;
  dob: string;
  gender: 'male' | 'female' | 'other';
  current_grade: string;
  parent_id: string;
  parent?: Parent;
  created_at: string;
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface Class {
  id: string;
  name: string;
  subject: string;
  day_of_week: DayOfWeek;
  time_slot: string;
  teacher_name: string;
  max_students: number;
  registered_count?: number; // returned by BE
  created_at: string;
}

export interface Registration {
  id: string;
  class_id: string;
  student_id: string;
  created_at: string;
  class?: Class;
  student?: Student;
}

// Returned by POST /api/classes/:id/register — includes session info
export interface RegisterResponse {
  id: string;
  class_id: string;
  student_id: string;
  created_at: string;
  sessions_remaining: number;
  sessions_used: number;
  total_sessions: number;
}

export interface Subscription {
  id: string;
  student_id: string;
  package_name: string;
  start_date: string;
  end_date: string;
  total_sessions: number;
  used_sessions: number;
  student?: Student;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface CreateParentDto {
  name: string;
  phone: string;
  email: string;
}

export interface CreateStudentDto {
  name: string;
  dob: string;
  gender: 'male' | 'female' | 'other';
  current_grade: string;
  parent_id: string;
}

export interface CreateClassDto {
  name: string;
  subject: string;
  day_of_week: DayOfWeek;
  time_slot: string;
  teacher_name: string;
  max_students: number;
}

export interface CreateSubscriptionDto {
  student_id: string;
  package_name: string;
  start_date: string;
  end_date: string;
  total_sessions: number;
}
