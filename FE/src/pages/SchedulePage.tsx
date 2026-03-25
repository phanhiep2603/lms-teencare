import React, { useEffect, useState } from 'react';
import { classService } from '../services/class.service';
import WeeklySchedule from '../components/schedule/WeeklySchedule';
import RegisterModal from '../components/schedule/RegisterModal';
import { Class } from '../types';

const SchedulePage: React.FC = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    classService.getAll()
      .then(setClasses)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  return (
    <div className="page">
      <h1 className="page-title">Weekly Schedule</h1>
      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      {loading ? (
        <div className="loading">Loading schedule...</div>
      ) : (
        <WeeklySchedule classes={classes} onRegister={setSelectedClass} />
      )}
      <RegisterModal
        cls={selectedClass}
        onClose={() => setSelectedClass(null)}
        onSuccess={handleSuccess}
      />
    </div>
  );
};

export default SchedulePage;
