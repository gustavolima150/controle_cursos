export type CourseStatus = 'not_started' | 'in_progress' | 'completed' | 'paused';

export interface Course {
  id: string;
  user_id: string;
  title: string;
  platform: string;
  category: string;
  instructor: string;
  workload: number;
  course_url: string;
  start_date: string | null;
  expected_end_date: string | null;
  status: CourseStatus;
  progress: number;
  created_at: string;
  updated_at: string;
}

export interface CourseFormData {
  title: string;
  platform: string;
  category: string;
  instructor: string;
  workload: number;
  course_url: string;
  start_date: string;
  expected_end_date: string;
  status: CourseStatus;
  progress: number;
}

export interface DashboardStats {
  totalCourses: number;
  totalHours: number;
  completedCourses: number;
  inProgressCourses: number;
  overallProgress: number;
}

export interface User {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
  };
}

export const STATUS_LABELS: Record<CourseStatus, string> = {
  not_started: 'Não Iniciado',
  in_progress: 'Em Andamento',
  completed: 'Concluído',
  paused: 'Pausado',
};

export const STATUS_COLORS: Record<CourseStatus, string> = {
  not_started: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  paused: 'bg-yellow-100 text-yellow-700',
};

export const PLATFORMS = [
  'Udemy',
  'Coursera',
  'Alura',
  'Rocketseat',
  'DIO',
  'YouTube',
  'LinkedIn Learning',
  'Pluralsight',
  'edX',
  'Khan Academy',
  'Outro',
];

export const CATEGORIES = [
  'Programação',
  'Design',
  'Marketing Digital',
  'Data Science',
  'DevOps',
  'Mobile',
  'Frontend',
  'Backend',
  'Full Stack',
  'UX/UI',
  'Gestão',
  'Idiomas',
  'Outro',
];
