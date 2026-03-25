import React from 'react';
import { Link } from 'react-router-dom';
import { Class, DayOfWeek } from '../../types';

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

interface Props {
  classes: Class[];
  onRegister: (cls: Class) => void;
}

const WeeklySchedule: React.FC<Props> = ({ classes, onRegister }) => {
  const getClassesForDay = (day: DayOfWeek) =>
    classes.filter((c) => c.day_of_week === day).sort((a, b) => a.time_slot.localeCompare(b.time_slot));

  return (
    <div className="weekly-schedule">
      {DAYS.map((day) => {
        const dayClasses = getClassesForDay(day);
        return (
          <div key={day} className={`day-column ${dayClasses.length > 0 ? 'has-classes' : ''}`}>
            <div className="day-header">{day}</div>
            <div className="day-classes">
              {dayClasses.length === 0 ? (
                <div className="no-class">—</div>
              ) : (
                dayClasses.map((cls) => {
                  const registered = cls.registered_count ?? 0;
                  const isFull = registered >= cls.max_students;
                  return (
                    <div key={cls.id} className={`class-card ${isFull ? 'class-full' : ''}`}>
                      <div className="class-time">{cls.time_slot}</div>
                      <div className="class-name">{cls.name}</div>
                      <div className="class-subject">{cls.subject}</div>
                      <div className="class-teacher">👨‍🏫 {cls.teacher_name}</div>
                      <div className={`class-spots ${isFull ? 'spots-full' : 'spots-ok'}`}>
                        👥 {registered}/{cls.max_students} {isFull ? '(Full)' : 'spots'}
                      </div>
                      <div className="class-actions">
                        <Link to={`/classes/${cls.id}`} className="btn btn-sm btn-secondary">
                          Detail
                        </Link>
                        <button
                          className="btn btn-sm btn-register"
                          onClick={() => onRegister(cls)}
                          disabled={isFull}
                        >
                          {isFull ? 'Full' : 'Register'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default WeeklySchedule;
