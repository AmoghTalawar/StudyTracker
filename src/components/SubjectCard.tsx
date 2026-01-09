import { Calendar, Clock, TrendingUp, Trash2, Edit, User } from 'lucide-react';
import ProgressBar from './ProgressBar';

export interface Subject {
  id: string;
  subject_name: string;
  exam_date: string;
  syllabus_status: 'not_started' | 'in_progress' | 'completed';
  planned_hours: number;
  completed_hours: number;
  student_id: string;
  student_name: string;
}

interface SubjectCardProps {
  subject: Subject;
  onDelete?: (id: string) => void;
  onEdit?: (subject: Subject) => void;
}

export default function SubjectCard({ subject, onDelete, onEdit }: SubjectCardProps) {
  const examDate = new Date(subject.exam_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  examDate.setHours(0, 0, 0, 0);

  const daysUntilExam = Math.ceil((examDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const isUrgent = daysUntilExam >= 0 && daysUntilExam <= 7;
  const isCompleted = daysUntilExam < 0;

  const syllabusStatusConfig = {
    not_started: {
      label: 'Planning',
      color: 'bg-slate-100 text-slate-600 border-slate-200',
      dotColor: 'bg-slate-400',
    },
    in_progress: {
      label: 'Active Study',
      color: 'bg-blue-50 text-blue-700 border-blue-100',
      dotColor: 'bg-blue-600',
    },
    completed: {
      label: 'Concluded',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      dotColor: 'bg-emerald-600',
    },
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getCountdownText = () => {
    if (isCompleted) return 'Archived';
    if (daysUntilExam === 0) return 'Scheduled Today';
    if (daysUntilExam === 1) return 'Tomorrow';
    return `${daysUntilExam} Days Remaining`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-lg transition-all duration-500 relative group flex flex-col h-full">
      <div className="flex justify-between items-start mb-6">
        <div className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border ${syllabusStatusConfig[subject.syllabus_status].color}`}>
          {syllabusStatusConfig[subject.syllabus_status].label}
        </div>

        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onEdit && (
            <button
              onClick={() => onEdit(subject)}
              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
            >
              <Edit size={16} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(subject.id)}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-bold text-slate-900 leading-tight">
            {subject.subject_name}
          </h3>
          <div className="flex items-center gap-2 px-2 py-1 bg-blue-50 rounded-lg">
            <User size={14} className="text-blue-600" />
            <div className="text-xs">
              <div className="font-semibold text-blue-900">{subject.student_name}</div>
              <div className="text-blue-600">{subject.student_id}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-slate-500 mb-6">
          <div className="flex items-center gap-1.5 text-xs font-medium">
            <Calendar size={14} className="text-slate-400" />
            {formatDate(examDate)}
          </div>
          <div className={`flex items-center gap-1.5 text-xs font-bold ${isUrgent ? 'text-amber-600' : 'text-slate-500'}`}>
            <Clock size={14} />
            {getCountdownText()}
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex justify-between items-end mb-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Course Coverage</span>
            <span className="text-xs font-bold text-slate-700">
              {Math.round((subject.completed_hours / subject.planned_hours) * 100) || 0}%
            </span>
          </div>
          <ProgressBar
            current={subject.completed_hours}
            total={subject.planned_hours}
            color={
              subject.completed_hours >= subject.planned_hours
                ? 'green'
                : subject.completed_hours / subject.planned_hours >= 0.7
                  ? 'blue'
                  : 'slate'
            }
            showPercentage={false}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-slate-500">
        <div className="flex items-center gap-2">
          <TrendingUp size={16} className="text-slate-400" />
          <span className="text-xs font-semibold">{subject.completed_hours} hrs logged</span>
        </div>
        <div className="text-[10px] font-bold text-slate-400 uppercase">
          Target: {subject.planned_hours}h
        </div>
      </div>
    </div>
  );
}
