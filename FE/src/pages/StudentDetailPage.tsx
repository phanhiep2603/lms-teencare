import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studentService } from '../services/student.service';
import { registrationService } from '../services/registration.service';
import { subscriptionService } from '../services/subscription.service';
import { Student, Registration, Subscription } from '../types';

const StudentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [student, setStudent] = useState<Student | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [s, regs, subs] = await Promise.all([
        studentService.getById(id),
        registrationService.getByStudent(id),
        subscriptionService.getByStudent(id),
      ]);
      setStudent(s);
      setRegistrations(regs);
      setSubscriptions(subs);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleCancel = async (regId: string) => {
    setError('');
    setSuccessMsg('');
    try {
      const result = await registrationService.cancel(regId);
      setSuccessMsg(result.message);
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) return <div className="page"><div className="loading">Loading...</div></div>;
  if (!student) return <div className="page"><div className="alert alert-error">Student not found</div></div>;

  return (
    <div className="page">
      <button className="btn btn-secondary" style={{ marginBottom: '1rem' }} onClick={() => navigate('/students')}>
        ← Back
      </button>

      <h1 className="page-title">{student.name}</h1>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Student info */}
      <div className="card">
        <h3>Student Info</h3>
        <table className="table">
          <tbody>
            <tr><td><strong>DOB</strong></td><td>{new Date(student.dob).toLocaleDateString()}</td></tr>
            <tr><td><strong>Gender</strong></td><td style={{ textTransform: 'capitalize' }}>{student.gender}</td></tr>
            <tr><td><strong>Grade</strong></td><td>{student.current_grade}</td></tr>
            <tr><td><strong>Parent</strong></td><td>{student.parent?.name ?? '—'} {student.parent?.phone ? `(${student.parent.phone})` : ''}</td></tr>
          </tbody>
        </table>
      </div>

      {/* Registrations */}
      <div className="card">
        <h3>Class Registrations ({registrations.length})</h3>
        {registrations.length === 0 ? (
          <p className="empty-state">No class registrations</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Subject</th>
                <th>Day</th>
                <th>Time Slot</th>
                <th>Teacher</th>
                <th>Registered At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg) => (
                <tr key={reg.id}>
                  <td>{reg.class?.name ?? '—'}</td>
                  <td>{reg.class?.subject ?? '—'}</td>
                  <td>{reg.class?.day_of_week ?? '—'}</td>
                  <td><span className="badge">{reg.class?.time_slot ?? '—'}</span></td>
                  <td>{reg.class?.teacher_name ?? '—'}</td>
                  <td>{new Date(reg.created_at).toLocaleString()}</td>
                  <td>
                    <button
                      className="btn btn-sm"
                      style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}
                      onClick={() => handleCancel(reg.id)}
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Subscriptions */}
      <div className="card">
        <h3>Subscriptions ({subscriptions.length})</h3>
        {subscriptions.length === 0 ? (
          <p className="empty-state">No subscriptions</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Package</th>
                <th>Valid Until</th>
                <th>Used</th>
                <th>Remaining</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((sub) => {
                const expired = new Date(sub.end_date) < new Date();
                const remaining = sub.total_sessions - sub.used_sessions;
                return (
                  <tr key={sub.id}>
                    <td>{sub.package_name}</td>
                    <td>{new Date(sub.end_date).toLocaleDateString()}</td>
                    <td>{sub.used_sessions}</td>
                    <td><strong>{remaining}</strong></td>
                    <td>{sub.total_sessions}</td>
                    <td>
                      <span className={`sub-badge ${expired ? 'badge-expired' : remaining === 0 ? 'badge-expired' : 'badge-active'}`}>
                        {expired ? 'Expired' : remaining === 0 ? 'Exhausted' : 'Active'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default StudentDetailPage;
