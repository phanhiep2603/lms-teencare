import React, { useEffect, useState } from 'react';
import { parentService } from '../services/parent.service';
import CreateParentForm from '../components/parents/CreateParentForm';
import ParentList from '../components/parents/ParentList';
import { Parent } from '../types';

const ParentsPage: React.FC = () => {
  const [parents, setParents] = useState<Parent[]>([]);
  const [loading, setLoading] = useState(true);

  const loadParents = async () => {
    setLoading(true);
    try {
      const data = await parentService.getAll();
      setParents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadParents(); }, []);

  return (
    <div className="page">
      <h1 className="page-title">Parents Management</h1>
      <div className="page-layout">
        <CreateParentForm onCreated={(p) => setParents([p, ...parents])} />
        <ParentList parents={parents} loading={loading} />
      </div>
    </div>
  );
};

export default ParentsPage;
