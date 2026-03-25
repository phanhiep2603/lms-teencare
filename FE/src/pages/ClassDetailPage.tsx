import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { classService } from '../services/class.service';
import { registrationService } from '../services/registration.service';
import { Class, Registration } from '../types';

const ClassDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [cls, setCls] = useState<Class | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    Promise.all([classService.getById(id), registrationService.getByClass(id)])
      .then(([c, regs]) => { setCls(c); setRegistrations(regs); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page"><div className="loading">Loading...</div></div>;
  if (error || !cls) return <div className="page"><div className="alert alert-error">{error || 'Class not found'}</div></div>;

  const spotsLeft = cls.max_students - registrations.length;

  return (
    <div className="page">
      <button className="btn btn-secondary" style={{ marginBottom: '1rem' }} onClick={() => navigate(-1)}>
        ← Back
      </button>

      <h1 className="page-title">{cls.name}</h1>

      {/* Class info */}
      <div className="card">
        <h3>Class Info</h3>
        <table className="table">
          <tbody>
            <tr><td><strong>Subject</strong></td><td>{cls.subject}</td></tr>
            <tr><td><strong>Day</strong></td><td>{cls.day_of_week}</td></tr>
            <tr><td><strong>Time Slot</strong></td><td><span className="badge">{cls.time_slot}</span></td></tr>
            <tr><td><strong>Teacher</strong></td><td>{cls.teacher_name}</td></tr>
            <tr>
              <td><strong>Capacity</strong></td>
              <td>
                <span style={{ color: spotsLeft === 0 ? 'var(--error)' : 'var(--success)', fontWeight: 600 }}>
                  {registrations.length}/{cls.max_students} registered
                </span>
                {spotsLeft > 0
                  ? <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>({spotsLeft} spots left)</span>
                  : <span style={{ color: 'var(--error)', marginLeft: 8 }}>(Full)</span>
                }
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Registered students */}
      <div className="card">
        <h3>Registered Students ({registrations.length})</h3>
        {registrations.length === 0 ? (
          <p className="empty-state">No students registered yet</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Grade</th>
                <th>Gender</th>
                <th>Registered At</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg, idx) => (
                <tr key={reg.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                  <td>{reg.student?.name ?? '—'}</td>
                  <td>{reg.student?.current_grade ?? '—'}</td>
                  <td style={{ textTransform: 'capitalize' }}>{reg.student?.gender ?? '—'}</td>
                  <td>{new Date(reg.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ClassDetailPage;
