import React from 'react';
import { Link } from 'react-router-dom';
import { Student } from '../../types';

interface Props {
  students: Student[];
  loading: boolean;
}

const StudentList: React.FC<Props> = ({ students, loading }) => {
  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="card">
      <h3>Students ({students.length})</h3>
      {students.length === 0 ? (
        <p className="empty-state">No students yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>DOB</th>
              <th>Gender</th>
              <th>Grade</th>
              <th>Parent</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{new Date(s.dob).toLocaleDateString()}</td>
                <td style={{ textTransform: 'capitalize' }}>{s.gender}</td>
                <td>{s.current_grade}</td>
                <td>{s.parent?.name ?? '-'}</td>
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
  );
};

export default StudentList;
