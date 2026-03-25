import React, { useEffect, useState } from 'react';
import { studentService } from '../services/student.service';
import { parentService } from '../services/parent.service';
import CreateStudentForm from '../components/students/CreateStudentForm';
import StudentList from '../components/students/StudentList';
import { Parent, Student } from '../types';

const StudentsPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([studentService.getAll(), parentService.getAll()])
      .then(([s, p]) => { setStudents(s); setParents(p); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <h1 className="page-title">Students Management</h1>
      <div className="page-layout">
        <CreateStudentForm parents={parents} onCreated={(s) => setStudents([s, ...students])} />
        <StudentList students={students} loading={loading} />
      </div>
    </div>
  );
};

export default StudentsPage;
