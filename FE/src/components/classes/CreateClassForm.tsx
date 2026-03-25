import React, { useState } from 'react';
import { classService } from '../../services/class.service';
import { Class, CreateClassDto, DayOfWeek } from '../../types';

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

interface Props {
  onCreated: (cls: Class) => void;
}

const CreateClassForm: React.FC<Props> = ({ onCreated }) => {
  const [form, setForm] = useState<CreateClassDto>({
    name: '',
    subject: '',
    day_of_week: 'Monday',
    time_slot: '',
    teacher_name: '',
    max_students: 20,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const cls = await classService.create(form);
      onCreated(cls);
      setForm({ name: '', subject: '', day_of_week: 'Monday', time_slot: '', teacher_name: '', max_students: 20 });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>Create New Class</h3>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Class Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Math Advanced A1" required />
          </div>
          <div className="form-group">
            <label>Subject</label>
            <input type="text" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Mathematics" required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Day of Week</label>
            <select value={form.day_of_week} onChange={(e) => setForm({ ...form, day_of_week: e.target.value as DayOfWeek })}>
              {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Time Slot (HH:MM-HH:MM)</label>
            <input type="text" value={form.time_slot} onChange={(e) => setForm({ ...form, time_slot: e.target.value })} placeholder="08:00-09:30" pattern="^\d{2}:\d{2}-\d{2}:\d{2}$" required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Teacher Name</label>
            <input type="text" value={form.teacher_name} onChange={(e) => setForm({ ...form, teacher_name: e.target.value })} placeholder="Mr. Tuan" required />
          </div>
          <div className="form-group">
            <label>Max Students</label>
            <input type="number" min="1" value={form.max_students} onChange={(e) => setForm({ ...form, max_students: parseInt(e.target.value) })} required />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Class'}
        </button>
      </form>
    </div>
  );
};

export default CreateClassForm;
