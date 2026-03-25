import React from 'react';
import { Link } from 'react-router-dom';
import { Parent } from '../../types';

interface Props {
  parents: Parent[];
  loading: boolean;
}

const ParentList: React.FC<Props> = ({ parents, loading }) => {
  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="card">
      <h3>Parents ({parents.length})</h3>
      {parents.length === 0 ? (
        <p className="empty-state">No parents yet. Create one!</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Children</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {parents.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.phone}</td>
                <td>{p.email}</td>
                <td>{p.students?.length ?? 0}</td>
                <td>
                  <Link to={`/parents/${p.id}`} className="btn btn-sm btn-secondary">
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

export default ParentList;
