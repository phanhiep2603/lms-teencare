import React, { useEffect, useState } from 'react';
import { registrationService } from '../../services/registration.service';
import { subscriptionService } from '../../services/subscription.service';
import { studentService } from '../../services/student.service';
import { Class, Student, Subscription } from '../../types';

interface Props {
  cls: Class | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

const RegisterModal: React.FC<Props> = ({ cls, onClose, onSuccess }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    studentService.getAll().then(setStudents).catch(console.error);
  }, []);

  // Load subscription info when student is selected
  useEffect(() => {
    if (!selectedStudentId) { setSubscription(null); return; }
    subscriptionService.getByStudent(selectedStudentId)
      .then((subs) => {
        const today = new Date();
        const valid = subs
          .filter((s) => new Date(s.end_date) >= today && s.used_sessions < s.total_sessions)
          .sort((a, b) => new Date(b.end_date).getTime() - new Date(a.end_date).getTime());
        setSubscription(valid[0] ?? null);
      })
      .catch(() => setSubscription(null));
  }, [selectedStudentId]);

  const handleRegister = async () => {
    if (!cls || !selectedStudentId) return;
    setLoading(true);
    setError('');
    try {
      const result = await registrationService.register(cls.id, selectedStudentId);
      onSuccess(
        `Registered for "${cls.name}"! Sessions remaining: ${result.sessions_remaining}/${result.total_sessions}`
      );
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!cls) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Register for Class</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="class-info">
            <p><strong>Class:</strong> {cls.name}</p>
            <p><strong>Subject:</strong> {cls.subject}</p>
            <p><strong>Schedule:</strong> {cls.day_of_week} at {cls.time_slot}</p>
            <p><strong>Teacher:</strong> {cls.teacher_name}</p>
            <p>
              <strong>Spots:</strong>{' '}
              <span style={{ color: (cls.registered_count ?? 0) >= cls.max_students ? 'var(--error)' : 'var(--success)' }}>
                {cls.registered_count ?? 0}/{cls.max_students} registered
              </span>
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group">
            <label>Select Student</label>
            <select value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)}>
              <option value="">-- Select Student --</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Grade {s.current_grade})
                </option>
              ))}
            </select>
          </div>

          {selectedStudentId && (
            <div className={`sub-preview ${subscription ? 'sub-preview-ok' : 'sub-preview-warn'}`}>
              {subscription ? (
                <>
                  <strong>Active Package:</strong> {subscription.package_name}<br />
                  <span>
                    {subscription.total_sessions - subscription.used_sessions} sessions remaining
                    &nbsp;·&nbsp;
                    Expires {new Date(subscription.end_date).toLocaleDateString()}
                  </span>
                </>
              ) : (
                <span>⚠️ No valid subscription — registration will be rejected</span>
              )}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={handleRegister}
            disabled={!selectedStudentId || loading || !subscription}
          >
            {loading ? 'Registering...' : 'Confirm Registration'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegisterModal;
