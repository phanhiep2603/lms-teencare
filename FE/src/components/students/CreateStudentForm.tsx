import React, { useState } from 'react';
import { studentService } from '../../services/student.service';
import { CreateStudentDto, Parent, Student } from '../../types';

interface Props {
  parents: Parent[];
  onCreated: (student: Student) => void;
}

const CreateStudentForm: React.FC<Props> = ({ parents, onCreated }) => {
  const [form, setForm] = useState<CreateStudentDto>({
    name: '',
    dob: '',
    gender: 'male',
    current_grade: '',
    parent_id: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const student = await studentService.create(form);
      onCreated(student);
      setForm({ name: '', dob: '', gender: 'male', current_grade: '', parent_id: '' });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>Add New Student</h3>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Nguyen Van B"
            required
          />
        </div>
        <div className="form-group">
          <label>Date of Birth</label>
          <input
            type="date"
            value={form.dob}
            onChange={(e) => setForm({ ...form, dob: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label>Gender</label>
          <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as any })}>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="form-group">
          <label>Current Grade</label>
          <input
            type="text"
            value={form.current_grade}
            onChange={(e) => setForm({ ...form, current_grade: e.target.value })}
            placeholder="Grade 5"
            required
          />
        </div>
        <div className="form-group">
          <label>Parent</label>
          <select
            value={form.parent_id}
            onChange={(e) => setForm({ ...form, parent_id: e.target.value })}
            required
          >
            <option value="">-- Select Parent --</option>
            {parents.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.phone})</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Student'}
        </button>
      </form>
    </div>
  );
};

export default CreateStudentForm;
