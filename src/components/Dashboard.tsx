import { useState, useEffect } from 'react';
import { Plus, Filter, SortAsc, BookOpen, Calendar, TrendingUp, BarChart2, PieChart as PieIcon } from 'lucide-react';
import SubjectCard, { Subject } from './SubjectCard';
import AddSubjectForm from './AddSubjectForm';
import NotificationPanel from './NotificationPanel';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

interface Notification {
  id: string;
  type: 'urgent' | 'upcoming' | 'today';
  title: string;
  message: string;
  subject: Subject;
  daysUntil: number;
}

interface DashboardProps {
  subjects: Subject[];
  onAddSubject: (subject: Omit<Subject, 'id'>) => void;
  onDeleteSubject: (id: string) => void;
  onUpdateSubject: (id: string, subject: Omit<Subject, 'id'>) => void;
  loading?: boolean;
}

export default function Dashboard({
  subjects,
  onAddSubject,
  onDeleteSubject,
  onUpdateSubject,
  loading = false,
}: DashboardProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'name'>('date');
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Generate notifications based on upcoming exams
  useEffect(() => {
    const newNotifications: Notification[] = [];

    subjects.forEach((subject) => {
      const examDate = new Date(subject.exam_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      examDate.setHours(0, 0, 0, 0);
      const daysUntil = Math.ceil((examDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      if (daysUntil >= 0 && daysUntil <= 7) {
        let type: 'urgent' | 'today' | 'upcoming';
        let title: string;
        let message: string;

        if (daysUntil === 0) {
          type = 'today';
          title = 'Exam Today!';
          message = `${subject.subject_name} exam is scheduled for today. Make sure you're prepared!`;
        } else if (daysUntil <= 3) {
          type = 'urgent';
          title = 'Urgent: Exam Soon';
          message = `${subject.subject_name} exam is in ${daysUntil} day${daysUntil > 1 ? 's' : ''}. Finalize your preparation!`;
        } else {
          type = 'upcoming';
          title = 'Exam Coming Up';
          message = `${subject.subject_name} exam is in ${daysUntil} days. Keep up the good work!`;
        }

        newNotifications.push({
          id: `${subject.id}-${Date.now()}`,
          type,
          title,
          message,
          subject,
          daysUntil
        });
      }
    });

    setNotifications(newNotifications);
  }, [subjects]);

  const clearNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const getExamStatus = (examDate: string) => {
    const exam = new Date(examDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    exam.setHours(0, 0, 0, 0);
    const daysUntil = Math.ceil((exam.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntil < 0) return 'completed';
    if (daysUntil <= 7) return 'urgent';
    return 'upcoming';
  };

  const filteredSubjects = subjects.filter((subject) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'upcoming') {
      return getExamStatus(subject.exam_date) === 'upcoming' || getExamStatus(subject.exam_date) === 'urgent';
    }
    if (filterStatus === 'urgent') return getExamStatus(subject.exam_date) === 'urgent';
    if (filterStatus === 'completed') return getExamStatus(subject.exam_date) === 'completed';
    return subject.syllabus_status === filterStatus;
  });

  const sortedSubjects = [...filteredSubjects].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime();
    }
    return a.subject_name.localeCompare(b.subject_name);
  });

  const stats = {
    total: subjects.length,
    upcoming: subjects.filter((s) => {
      const status = getExamStatus(s.exam_date);
      return status === 'upcoming' || status === 'urgent';
    }).length,
    urgent: subjects.filter((s) => getExamStatus(s.exam_date) === 'urgent').length,
    completed: subjects.filter((s) => getExamStatus(s.exam_date) === 'completed').length,
    totalPlannedHours: subjects.reduce((sum, s) => sum + s.planned_hours, 0),
    totalCompletedHours: subjects.reduce((sum, s) => sum + s.completed_hours, 0),
  };

  // Chart Data
  const chartData = subjects.map(s => ({
    name: s.subject_name,
    Planned: s.planned_hours,
    Completed: s.completed_hours
  }));

  const pieData = [
    { name: 'Completed', value: subjects.filter(s => s.syllabus_status === 'completed').length },
    { name: 'In Progress', value: subjects.filter(s => s.syllabus_status === 'in_progress').length },
    { name: 'Not Started', value: subjects.filter(s => s.syllabus_status === 'not_started').length },
  ].filter(d => d.value > 0);

  const COLORS = ['#1e3a8a', '#3b82f6', '#94a3b8'];

  const handleEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setShowAddForm(true);
  };

  const handleFormSubmit = (subjectData: Omit<Subject, 'id'>) => {
    if (editingSubject) {
      onUpdateSubject(editingSubject.id, subjectData);
      setEditingSubject(null);
    } else {
      onAddSubject(subjectData);
    }
    setShowAddForm(false);
  };

  const handleFormCancel = () => {
    setShowAddForm(false);
    setEditingSubject(null);
  };

  return (
    <div className="min-h-screen pb-20">
      <NotificationPanel
        notifications={notifications}
        onClear={clearNotification}
        onClearAll={clearAllNotifications}
      />
      {/* Header */}
      <div className="bg-slate-900 text-white pt-12 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight mb-2">
                Study Management
              </h1>
              <p className="text-slate-400 text-lg">
                Professional academic tracking and analytics portal
              </p>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="btn-primary flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              Add New Subject
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Courses', value: stats.total, icon: BookOpen, color: 'text-blue-600' },
            { label: 'Exams Soon', value: stats.urgent, icon: Calendar, color: 'text-amber-600' },
            { label: 'Completed', value: stats.completed, icon: TrendingUp, color: 'text-emerald-600' },
            { label: 'Total Hours', value: `${stats.totalCompletedHours}/${stats.totalPlannedHours}`, icon: BarChart2, color: 'text-indigo-600' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
              </div>
              <div className={`p-4 bg-slate-50 rounded-xl ${stat.color}`}>
                <stat.icon size={24} />
              </div>
            </div>
          ))}
        </div>

        {/* Analytics Section */}
        {subjects.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-slate-900">Study Progress Analysis</h3>
                <BarChart2 className="text-slate-400" size={20} />
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      cursor={{ fill: '#f8fafc' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar dataKey="Completed" fill="#1e3a8a" radius={[4, 4, 0, 0]} barSize={20} />
                    <Bar dataKey="Planned" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-slate-900">Course Breakdown</h3>
                <PieIcon className="text-slate-400" size={20} />
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend verticalAlign="bottom" align="center" iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex flex-wrap gap-2 items-center">
              <Filter size={18} className="text-slate-400 mr-2" />
              {['all', 'urgent', 'upcoming', 'completed'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${filterStatus === status
                    ? 'bg-blue-900 text-white shadow-md'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>

            <div className="flex gap-3 items-center w-full sm:w-auto">
              <SortAsc size={18} className="text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'name')}
                className="pro-input py-2 text-sm font-semibold pr-10 cursor-pointer"
              >
                <option value="date">Exam Date</option>
                <option value="name">Subject Name</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-blue-600"></div>
          </div>
        ) : sortedSubjects.length === 0 ? (
          <div className="bg-white rounded-3xl p-20 text-center border border-dashed border-slate-200">
            <div className="p-6 bg-slate-50 w-20 h-20 rounded-3xl mx-auto mb-6 flex items-center justify-center">
              <BookOpen size={40} className="text-slate-300" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">No Records Found</h3>
            <p className="text-slate-500 mb-8 max-w-sm mx-auto">
              Start building your academic portfolio by adding your first course module.
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              className="btn-primary"
            >
              Get Started
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sortedSubjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                onDelete={onDeleteSubject}
                onEdit={handleEdit}
              />
            ))}
          </div>
        )}

        {showAddForm && (
          <AddSubjectForm
            onAdd={handleFormSubmit}
            onCancel={handleFormCancel}
            editingSubject={editingSubject}
          />
        )}
      </div>
    </div>
  );
}
