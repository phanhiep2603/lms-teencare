import React from 'react';
import { Class } from '../../types';

interface Props {
  cls: Class;
}

const ClassCard: React.FC<Props> = ({ cls }) => {
  return (
    <div className="card">
      <div className="class-time">{cls.time_slot}</div>
      <div className="class-name">{cls.name}</div>
      <div className="class-subject">{cls.subject}</div>
      <div className="class-teacher">👨‍🏫 {cls.teacher_name}</div>
      <div className="class-capacity">👥 max {cls.max_students}</div>
      <div><span className="badge">{cls.day_of_week}</span></div>
    </div>
  );
};

export default ClassCard;
