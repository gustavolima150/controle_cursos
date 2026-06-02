import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  TrendingUp,
  GraduationCap,
  ArrowRight,
  PauseCircle,
  AlertCircle,
} from 'lucide-react';
import { useCourses } from '@/hooks/useCourses';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { STATUS_LABELS, STATUS_COLORS } from '@/types';

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  description,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: string;
  description?: string;
}) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
            {description && <p className="text-xs text-slate-400 mt-1">{description}</p>}
          </div>
          <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-8 w-16 mb-2" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="w-12 h-12 rounded-xl" />
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const { courses, loading } = useCourses();

  const stats = useMemo(() => {
    const totalCourses = courses.length;
    const completedCourses = courses.filter((c) => c.status === 'completed').length;
    const inProgressCourses = courses.filter((c) => c.status === 'in_progress').length;
    const pausedCourses = courses.filter((c) => c.status === 'paused').length;
    const notStartedCourses = courses.filter((c) => c.status === 'not_started').length;
    const totalHours = courses.reduce((sum, c) => sum + (c.workload || 0), 0);
    const studiedHours = courses.reduce((sum, c) => sum + Math.round((c.workload || 0) * (c.progress / 100)), 0);
    const overallProgress = totalCourses > 0
      ? Math.round(courses.reduce((sum, c) => sum + c.progress, 0) / totalCourses)
      : 0;

    return { totalCourses, completedCourses, inProgressCourses, pausedCourses, notStartedCourses, totalHours, studiedHours, overallProgress };
  }, [courses]);

  const recentCourses = useMemo(() => courses.slice(0, 5), [courses]);

  const fullName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuário';
  const firstName = fullName.split(' ')[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Olá, {firstName}! 👋
          </h1>
          <p className="text-slate-500 mt-1">Acompanhe seu progresso de estudos</p>
        </div>
        <Link to="/courses/new">
          <Button>
            <GraduationCap className="h-4 w-4" />
            Adicionar Curso
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              icon={BookOpen}
              label="Total de Cursos"
              value={stats.totalCourses}
              color="bg-indigo-500"
              description="cursos cadastrados"
            />
            <StatCard
              icon={Clock}
              label="Horas Estudadas"
              value={`${stats.studiedHours}h`}
              color="bg-violet-500"
              description={`de ${stats.totalHours}h totais`}
            />
            <StatCard
              icon={CheckCircle2}
              label="Concluídos"
              value={stats.completedCourses}
              color="bg-emerald-500"
              description="cursos finalizados"
            />
            <StatCard
              icon={TrendingUp}
              label="Em Andamento"
              value={stats.inProgressCourses}
              color="bg-blue-500"
              description="cursos ativos"
            />
          </>
        )}
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Overall Progress */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Progresso Geral</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-32 w-32 rounded-full mx-auto" />
                <Skeleton className="h-4 w-24 mx-auto" />
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="relative w-36 h-36">
                  <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="#e2e8f0" strokeWidth="10" />
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 50}`}
                      strokeDashoffset={`${2 * Math.PI * 50 * (1 - stats.overallProgress / 100)}`}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-slate-900">{stats.overallProgress}%</span>
                    <span className="text-xs text-slate-500">concluído</span>
                  </div>
                </div>

                <div className="mt-4 w-full space-y-2">
                  {[
                    { label: 'Concluídos', value: stats.completedCourses, color: 'bg-emerald-500' },
                    { label: 'Em Andamento', value: stats.inProgressCourses, color: 'bg-blue-500' },
                    { label: 'Pausados', value: stats.pausedCourses, color: 'bg-yellow-500' },
                    { label: 'Não Iniciados', value: stats.notStartedCourses, color: 'bg-slate-300' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                      <span className="text-xs text-slate-600 flex-1">{item.label}</span>
                      <span className="text-xs font-semibold text-slate-900">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Courses */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base">Cursos Recentes</CardTitle>
            <Link to="/courses">
              <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700">
                Ver todos
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                    <Skeleton className="h-2 w-full" />
                  </div>
                ))}
              </div>
            ) : recentCourses.length === 0 ? (
              <div className="text-center py-10">
                <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                  <GraduationCap className="h-7 w-7 text-slate-400" />
                </div>
                <p className="text-slate-500 text-sm font-medium">Nenhum curso cadastrado</p>
                <p className="text-slate-400 text-xs mt-1">Adicione seu primeiro curso!</p>
                <Link to="/courses/new" className="mt-4 inline-block">
                  <Button size="sm">Adicionar Curso</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentCourses.map((course) => (
                  <Link key={course.id} to={`/courses/${course.id}`} className="block group">
                    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <p className="text-sm font-medium text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                            {course.title}
                          </p>
                          <Badge className={`text-xs flex-shrink-0 ${STATUS_COLORS[course.status]}`}>
                            {STATUS_LABELS[course.status]}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Progress value={course.progress} className="flex-1 h-1.5" />
                          <span className="text-xs font-medium text-slate-500 w-9 text-right">
                            {course.progress}%
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          {course.platform} · {course.workload}h
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-indigo-500 flex-shrink-0 transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      {!loading && courses.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            {
              icon: CheckCircle2,
              label: 'Concluídos',
              value: stats.completedCourses,
              bg: 'bg-emerald-50',
              text: 'text-emerald-600',
              border: 'border-emerald-100',
            },
            {
              icon: TrendingUp,
              label: 'Em Andamento',
              value: stats.inProgressCourses,
              bg: 'bg-blue-50',
              text: 'text-blue-600',
              border: 'border-blue-100',
            },
            {
              icon: PauseCircle,
              label: 'Pausados',
              value: stats.pausedCourses,
              bg: 'bg-yellow-50',
              text: 'text-yellow-600',
              border: 'border-yellow-100',
            },
            {
              icon: AlertCircle,
              label: 'Não Iniciados',
              value: stats.notStartedCourses,
              bg: 'bg-slate-50',
              text: 'text-slate-600',
              border: 'border-slate-200',
            },
          ].map((item) => (
            <Card key={item.label} className={`border ${item.border}`}>
              <CardContent className={`p-4 ${item.bg} rounded-xl`}>
                <div className="flex items-center gap-3">
                  <item.icon className={`h-5 w-5 ${item.text}`} />
                  <div>
                    <p className="text-xs text-slate-500">{item.label}</p>
                    <p className={`text-xl font-bold ${item.text}`}>{item.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
