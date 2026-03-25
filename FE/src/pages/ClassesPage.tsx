import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { classService } from '../services/class.service';
import CreateClassForm from '../components/classes/CreateClassForm';
import { Class } from '../types';

const ClassesPage: React.FC = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    classService.getAll()
      .then(setClasses)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <h1 className="page-title">Classes Management</h1>
      <CreateClassForm onCreated={(c) => setClasses([c, ...classes])} />
      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>All Classes ({classes.length})</h3>
        {loading ? (
          <div className="loading">Loading...</div>
        ) : classes.length === 0 ? (
          <p className="empty-state">No classes yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Subject</th>
                <th>Day</th>
                <th>Time Slot</th>
                <th>Teacher</th>
                <th>Registered / Max</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {classes.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.subject}</td>
                  <td>{c.day_of_week}</td>
                  <td><span className="badge">{c.time_slot}</span></td>
                  <td>{c.teacher_name}</td>
                  <td>
                    <span style={{ color: (c.registered_count ?? 0) >= c.max_students ? 'var(--error)' : 'var(--success)', fontWeight: 600 }}>
                      {c.registered_count ?? 0}/{c.max_students}
                    </span>
                  </td>
                  <td>
                    <Link to={`/classes/${c.id}`} className="btn btn-sm btn-secondary">Detail</Link>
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

export default ClassesPage;
