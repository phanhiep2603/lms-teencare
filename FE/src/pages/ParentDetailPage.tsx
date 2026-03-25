import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { parentService } from '../services/parent.service';
import { Parent } from '../types';

const ParentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [parent, setParent] = useState<Parent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    parentService.getById(id)
      .then(setParent)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page"><div className="loading">Loading...</div></div>;
  if (error || !parent) return <div className="page"><div className="alert alert-error">{error || 'Parent not found'}</div></div>;

  return (
    <div className="page">
      <button className="btn btn-secondary" style={{ marginBottom: '1rem' }} onClick={() => navigate(-1)}>
        ← Back
      </button>

      <h1 className="page-title">{parent.name}</h1>

      {/* Parent info */}
      <div className="card">
        <h3>Contact Info</h3>
        <table className="table">
          <tbody>
            <tr><td><strong>Phone</strong></td><td>{parent.phone}</td></tr>
            <tr><td><strong>Email</strong></td><td>{parent.email}</td></tr>
            <tr><td><strong>Joined</strong></td><td>{new Date(parent.created_at).toLocaleDateString()}</td></tr>
          </tbody>
        </table>
      </div>

      {/* Children */}
      <div className="card">
        <h3>Children ({parent.students?.length ?? 0})</h3>
        {!parent.students || parent.students.length === 0 ? (
          <p className="empty-state">No students linked to this parent</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Date of Birth</th>
                <th>Gender</th>
                <th>Grade</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {parent.students.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{new Date(s.dob).toLocaleDateString()}</td>
                  <td style={{ textTransform: 'capitalize' }}>{s.gender}</td>
                  <td>{s.current_grade}</td>
                  <td>
                    <Link to={`/students/${s.id}`} className="btn btn-sm btn-secondary">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ParentDetailPage;
