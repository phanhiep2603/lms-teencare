import React, { useEffect, useState } from 'react';
import { studentService } from '../services/student.service';
import { subscriptionService } from '../services/subscription.service';
import { Student, Subscription, CreateSubscriptionDto } from '../types';

const SubscriptionsPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  // form state (left panel)
  const [selectedStudentId, setSelectedStudentId] = useState('');
  // view state (right panel) — independent of the form
  const [viewStudentId, setViewStudentId] = useState('');
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState<CreateSubscriptionDto>({
    student_id: '',
    package_name: '',
    start_date: '',
    end_date: '',
    total_sessions: 10,
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    studentService.getAll().then(setStudents).catch(console.error);
  }, []);

  const loadSubscriptions = async (studentId: string) => {
    if (!studentId) { setSubscriptions([]); return; }
    setLoadingSubs(true);
    try {
      const subs = await subscriptionService.getByStudent(studentId);
      setSubscriptions(subs);
    } catch {
      setSubscriptions([]);
    } finally {
      setLoadingSubs(false);
    }
  };

  const handleViewStudentChange = (id: string) => {
    setViewStudentId(id);
    loadSubscriptions(id);
  };

  const handleStudentChange = (id: string) => {
    setSelectedStudentId(id);
    setForm((f) => ({ ...f, student_id: id }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError('');
    setSuccessMsg('');
    try {
      const sub = await subscriptionService.create(form);
      setSuccessMsg(`Package "${sub.package_name}" created successfully!`);
      setForm((f) => ({ ...f, package_name: '', start_date: '', end_date: '', total_sessions: 10 }));
      // Refresh right panel if viewing the same student
      if (viewStudentId === form.student_id) loadSubscriptions(viewStudentId);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleUseSession = async (subId: string) => {
    try {
      await subscriptionService.useSession(subId);
      setSuccessMsg('1 session marked as used');
      loadSubscriptions(viewStudentId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const remaining = (sub: Subscription) => sub.total_sessions - sub.used_sessions;
  const isExpired = (sub: Subscription) => new Date(sub.end_date) < new Date();

  return (
    <div className="page">
      <h1 className="page-title">Subscriptions</h1>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="page-layout">
        {/* Create form */}
        <div className="card">
          <h3>Create Subscription Package</h3>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>Student</label>
              <select
                value={form.student_id}
                onChange={(e) => handleStudentChange(e.target.value)}
                required
              >
                <option value="">-- Select Student --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Grade {s.current_grade})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Package Name</label>
              <input
                type="text"
                value={form.package_name}
                onChange={(e) => setForm({ ...form, package_name: e.target.value })}
                placeholder="Standard 10 Sessions"
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Total Sessions</label>
              <input
                type="number"
                min="1"
                value={form.total_sessions}
                onChange={(e) => setForm({ ...form, total_sessions: parseInt(e.target.value) })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create Package'}
            </button>
          </form>
        </div>

        {/* Subscription list */}
        <div className="card">
          <h3>Subscription Status</h3>

          {/* Independent student selector for the view panel */}
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label>Select Student to View</label>
            <select value={viewStudentId} onChange={(e) => handleViewStudentChange(e.target.value)}>
              <option value="">-- Select Student --</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Grade {s.current_grade})
                </option>
              ))}
            </select>
          </div>

          {!viewStudentId ? (
            <p className="empty-state">Select a student above to view their subscriptions</p>
          ) : loadingSubs ? (
            <div className="loading">Loading...</div>
          ) : subscriptions.length === 0 ? (
            <p className="empty-state">No subscriptions found for {students.find(s => s.id === viewStudentId)?.name}</p>
          ) : (
            <div className="sub-list">
              {subscriptions.map((sub) => {
                const pct = Math.round((sub.used_sessions / sub.total_sessions) * 100);
                const expired = isExpired(sub);
                return (
                  <div key={sub.id} className={`sub-card ${expired ? 'sub-expired' : ''}`}>
                    <div className="sub-header">
                      <span className="sub-name">{sub.package_name}</span>
                      <span className={`sub-badge ${expired ? 'badge-expired' : 'badge-active'}`}>
                        {expired ? 'Expired' : 'Active'}
                      </span>
                    </div>
                    <div className="sub-dates">
                      {new Date(sub.start_date).toLocaleDateString()} →{' '}
                      {new Date(sub.end_date).toLocaleDateString()}
                    </div>
                    <div className="sub-sessions">
                      <div className="sessions-text">
                        <span>{sub.used_sessions} used</span>
                        <span>{remaining(sub)} remaining / {sub.total_sessions} total</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    {!expired && remaining(sub) > 0 && (
                      <button
                        className="btn btn-sm btn-secondary"
                        style={{ marginTop: '0.5rem' }}
                        onClick={() => handleUseSession(sub.id)}
                      >
                        Mark 1 Session Used
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionsPage;
