import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Course, CourseFormData } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

export function useCourses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCourses(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar cursos');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const createCourse = async (formData: CourseFormData) => {
    if (!user) throw new Error('Usuário não autenticado');

    const { data, error } = await supabase
      .from('courses')
      .insert([
        {
          ...formData,
          user_id: user.id,
          start_date: formData.start_date || null,
          expected_end_date: formData.expected_end_date || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) throw error;
    setCourses((prev) => [data, ...prev]);
    return data;
  };

  const updateCourse = async (id: string, formData: Partial<CourseFormData>) => {
    if (!user) throw new Error('Usuário não autenticado');

    const { data, error } = await supabase
      .from('courses')
      .update({
        ...formData,
        start_date: formData.start_date || null,
        expected_end_date: formData.expected_end_date || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;
    setCourses((prev) => prev.map((c) => (c.id === id ? data : c)));
    return data;
  };

  const deleteCourse = async (id: string) => {
    if (!user) throw new Error('Usuário não autenticado');

    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const updateProgress = async (id: string, progress: number) => {
    return updateCourse(id, { progress });
  };

  return {
    courses,
    loading,
    error,
    fetchCourses,
    createCourse,
    updateCourse,
    deleteCourse,
    updateProgress,
  };
}
