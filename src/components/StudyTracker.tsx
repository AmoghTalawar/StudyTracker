import { useState, useEffect } from 'react';
import Dashboard from './Dashboard';
import { Subject } from './SubjectCard';

const API_URL = 'http://localhost:5000/api/subjects';

export default function StudyTracker() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch subjects');
      const data = await response.json();
      setSubjects(data || []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubject = async (subjectData: Omit<Subject, 'id'>) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subjectData),
      });

      if (!response.ok) throw new Error('Failed to add subject');
      const data = await response.json();

      if (data) {
        setSubjects((prev) => [...prev, data]);
      }
    } catch (error) {
      console.error('Error adding subject:', error);
    }
  };

  const handleDeleteSubject = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete subject');

      setSubjects((prev) => prev.filter((s) => s.id !== id));
    } catch (error) {
      console.error('Error deleting subject:', error);
    }
  };

  const handleUpdateSubject = async (id: string, subjectData: Omit<Subject, 'id'>) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subjectData),
      });

      if (!response.ok) throw new Error('Failed to update subject');
      const data = await response.json();

      if (data) {
        setSubjects((prev) =>
          prev.map((s) => (s.id === id ? data : s))
        );
      }
    } catch (error) {
      console.error('Error updating subject:', error);
    }
  };

  return (
    <Dashboard
      subjects={subjects}
      onAddSubject={handleAddSubject}
      onDeleteSubject={handleDeleteSubject}
      onUpdateSubject={handleUpdateSubject}
      loading={loading}
    />
  );
}
