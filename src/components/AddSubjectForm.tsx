import { X, Plus, Save, AlertCircle } from 'lucide-react';
import { Subject } from './SubjectCard';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const subjectSchema = z.object({
  subject_name: z.string()
    .min(1, 'Course title is required')
    .min(3, 'Course title must be at least 3 characters')
    .max(100, 'Course title must be less than 100 characters')
    .regex(/^[a-zA-Z0-9\s\-]+$/, 'Course title can only contain letters, numbers, spaces, and hyphens'),
  exam_date: z.string()
    .min(1, 'Exam date is required')
    .refine((date: string) => {
      if (!date) return false;
      const selectedDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return selectedDate >= today;
    }, 'Exam date cannot be in the past')
    .refine((date: string) => {
      const selectedDate = new Date(date);
      const maxDate = new Date();
      maxDate.setFullYear(maxDate.getFullYear() + 2);
      return selectedDate <= maxDate;
    }, 'Exam date cannot be more than 2 years in the future'),
  syllabus_status: z.enum(['not_started', 'in_progress', 'completed']),
  planned_hours: z.number()
    .min(1, 'Planned hours must be at least 1')
    .max(1000, 'Planned hours must be less than 1000')
    .refine((val: number) => Number.isInteger(val), 'Planned hours must be a whole number'),
  completed_hours: z.number()
    .min(0, 'Completed hours must be at least 0')
    .max(1000, 'Completed hours must be less than 1000')
    .refine((val: number) => Number.isInteger(val), 'Completed hours must be a whole number'),
  student_id: z.string()
    .min(1, 'Student ID is required')
    .min(3, 'Student ID must be at least 3 characters')
    .max(20, 'Student ID must be less than 20 characters')
    .regex(/^[a-zA-Z0-9\-]+$/, 'Student ID can only contain letters, numbers, and hyphens'),
  student_name: z.string()
    .min(1, 'Student name is required')
    .min(2, 'Student name must be at least 2 characters')
    .max(50, 'Student name must be less than 50 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Student name can only contain letters and spaces'),
}).refine((data) => data.completed_hours <= data.planned_hours, {
  message: 'Completed hours cannot exceed planned hours',
  path: ['completed_hours'],
}).refine((data) => {
  if (data.syllabus_status === 'completed' && data.completed_hours === 0) {
    return false;
  }
  return true;
}, {
  message: 'Completed status requires at least 1 logged hour',
  path: ['completed_hours'],
});

type SubjectFormData = z.infer<typeof subjectSchema>;

interface AddSubjectFormProps {
  onAdd: (subject: Omit<Subject, 'id'>) => void;
  onCancel: () => void;
  editingSubject?: Subject | null;
}

export default function AddSubjectForm({ onAdd, onCancel, editingSubject }: AddSubjectFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch
  } = useForm<SubjectFormData>({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      subject_name: editingSubject?.subject_name || '',
      exam_date: editingSubject?.exam_date || '',
      syllabus_status: editingSubject?.syllabus_status || 'not_started',
      planned_hours: editingSubject?.planned_hours || 0,
      completed_hours: editingSubject?.completed_hours || 0,
      student_id: editingSubject?.student_id || '',
      student_name: editingSubject?.student_name || '',
    },
  });

  const plannedHours = watch('planned_hours');
  const completedHours = watch('completed_hours');

  const onSubmit = (data: SubjectFormData) => {
    const subjectData: Omit<Subject, 'id'> = {
      ...data,
      syllabus_status: data.syllabus_status as 'not_started' | 'in_progress' | 'completed'
    };
    onAdd(subjectData);
    if (!editingSubject) {
      reset();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-hidden flex flex-col border border-slate-100 animate-in fade-in zoom-in duration-300">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {editingSubject ? 'Update Module' : 'New Academic Entry'}
            </h2>
            <p className="text-slate-500 text-sm mt-1">Fill in the details for your study plan</p>
          </div>
          <button
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl p-2.5 transition-all shadow-sm"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="student_id" className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                Student ID
              </label>
              <input
                type="text"
                id="student_id"
                {...register('student_id')}
                className={`pro-input ${errors.student_id ? 'border-red-300 focus:border-red-500' : ''}`}
                placeholder="e.g. STU001"
              />
              {errors.student_id && (
                <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                  <AlertCircle size={12} />
                  {errors.student_id.message as string}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="student_name" className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                Student Name
              </label>
              <input
                type="text"
                id="student_name"
                {...register('student_name')}
                className={`pro-input ${errors.student_name ? 'border-red-300 focus:border-red-500' : ''}`}
                placeholder="e.g. Amogh T"
              />
              {errors.student_name && (
                <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                  <AlertCircle size={12} />
                  {errors.student_name.message as string}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="subject_name" className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
              Course Title
            </label>
            <input
              type="text"
              id="subject_name"
              {...register('subject_name')}
              className={`pro-input ${errors.subject_name ? 'border-red-300 focus:border-red-500' : ''}`}
              placeholder="e.g. Advanced Calculus"
            />
            {errors.subject_name && (
              <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                <AlertCircle size={12} />
                {errors.subject_name.message as string}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="exam_date" className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                Assessment Date
              </label>
              <input
                type="date"
                id="exam_date"
                {...register('exam_date')}
                min={new Date().toISOString().split('T')[0]}
                max={new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                className={`pro-input ${errors.exam_date ? 'border-red-300 focus:border-red-500' : ''}`}
              />
              {errors.exam_date && (
                <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                  <AlertCircle size={12} />
                  {errors.exam_date.message as string}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="syllabus_status" className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                Status
              </label>
              <select
                id="syllabus_status"
                {...register('syllabus_status')}
                className="pro-input cursor-pointer"
              >
                <option value="not_started">Planning</option>
                <option value="in_progress">Active Study</option>
                <option value="completed">Concluded</option>
              </select>
              {errors.syllabus_status && (
                <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                  <AlertCircle size={12} />
                  {errors.syllabus_status.message as string}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 p-5 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="space-y-2">
              <label htmlFor="planned_hours" className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
                Planned  (Hrs)
              </label>
              <input
                type="number"
                id="planned_hours"
                min="1"
                {...register('planned_hours', { valueAsNumber: true })}
                className={`pro-input border-slate-100 ${errors.planned_hours ? 'border-red-300 focus:border-red-500' : ''}`}
              />
              {errors.planned_hours && (
                <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                  <AlertCircle size={12} />
                  {errors.planned_hours.message as string}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="completed_hours" className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
                Completed (Hrs)
              </label>
              <input
                type="number"
                id="completed_hours"
                min="0"
                {...register('completed_hours', { valueAsNumber: true })}
                className={`pro-input border-slate-100 ${errors.completed_hours ? 'border-red-300 focus:border-red-500' : ''}`}
              />
              {errors.completed_hours && (
                <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                  <AlertCircle size={12} />
                  {errors.completed_hours.message as string}
                </div>
              )}
              {plannedHours > 0 && completedHours > plannedHours && (
                <div className="flex items-center gap-1 text-amber-600 text-xs mt-1">
                  <AlertCircle size={12} />
                  Completed hours exceed planned hours
                </div>
              )}
              {watch('syllabus_status') === 'completed' && completedHours === 0 && (
                <div className="flex items-center gap-1 text-amber-600 text-xs mt-1">
                  <AlertCircle size={12} />
                  Completed status requires at least 1 logged hour
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-4 pt-4 sticky bottom-0 bg-white">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-3 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-all font-bold text-sm"
            >
              Discard
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              ) : editingSubject ? (
                <Save size={18} />
              ) : (
                <Plus size={18} />
              )}
              {isSubmitting ? 'Saving...' : editingSubject ? 'Save Changes' : 'Initialize Plan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
