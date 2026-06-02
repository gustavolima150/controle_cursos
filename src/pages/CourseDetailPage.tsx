import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit2,
  Trash2,
  ExternalLink,
  Clock,
  User,
  Tag,
  Monitor,
  Calendar,
  TrendingUp,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCourses } from '@/hooks/useCourses';
import { STATUS_LABELS, STATUS_COLORS, CourseFormData } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { CourseForm } from '@/components/CourseForm';

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { courses, loading, updateCourse, deleteCourse, updateProgress } = useCourses();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [progressValue, setProgressValue] = useState<number | null>(null);
  const [progressSaving, setProgressSaving] = useState(false);

  const course = courses.find((c) => c.id === id);
  const currentProgress = progressValue ?? course?.progress ?? 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold text-slate-700 mb-2">Curso não encontrado</h2>
        <p className="text-slate-500 mb-6">Este curso não existe ou foi removido.</p>
        <Link to="/courses">
          <Button>
            <ArrowLeft className="h-4 w-4" />
            Voltar para Cursos
          </Button>
        </Link>
      </div>
    );
  }

  const handleEdit = async (data: CourseFormData) => {
    setFormLoading(true);
    try {
      await updateCourse(course.id, data);
      toast.success('Curso atualizado com sucesso!');
      setIsEditOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao atualizar curso');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await deleteCourse(course.id);
      toast.success('Curso removido com sucesso!');
      navigate('/courses');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao remover curso');
      setDeleteLoading(false);
    }
  };

  const handleProgressSave = async () => {
    if (progressValue === null) return;
    setProgressSaving(true);
    try {
      await updateProgress(course.id, progressValue);
      toast.success('Progresso atualizado!');
      setProgressValue(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao atualizar progresso');
    } finally {
      setProgressSaving(false);
    }
  };

  const progressColor =
    currentProgress >= 80
      ? 'text-emerald-600'
      : currentProgress >= 40
      ? 'text-indigo-600'
      : 'text-slate-500';

  const progressBarColor =
    currentProgress >= 80
      ? 'bg-emerald-500'
      : currentProgress >= 40
      ? 'bg-indigo-500'
      : 'bg-slate-400';

  const studiedHours = Math.round((course.workload || 0) * (currentProgress / 100));
  const remainingHours = (course.workload || 0) - studiedHours;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/courses">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>
        <div className="flex-1" />
        <Button variant="outline" size="sm" onClick={() => setIsEditOpen(true)}>
          <Edit2 className="h-4 w-4" />
          Editar
        </Button>
        <Button variant="destructive" size="sm" onClick={() => setIsDeleteOpen(true)}>
          <Trash2 className="h-4 w-4" />
          Excluir
        </Button>
      </div>

      {/* Course Header Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <Monitor className="w-7 h-7 text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[course.status]}`}
                >
                  {STATUS_LABELS[course.status]}
                </span>
                <span className="text-xs text-slate-400 bg-slate-50 px-2.5 py-0.5 rounded-full">
                  {course.category}
                </span>
              </div>
              <h1 className="text-xl font-bold text-slate-900 mb-1">{course.title}</h1>
              <div className="flex items-center gap-4 text-sm text-slate-500 flex-wrap">
                <span className="flex items-center gap-1">
                  <Monitor className="h-4 w-4" />
                  {course.platform}
                </span>
                <span className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  {course.instructor}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {course.workload}h
                </span>
              </div>
              {course.course_url && (
                <a
                  href={course.course_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-2 text-indigo-600 hover:text-indigo-700 text-sm hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Abrir curso
                </a>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Card */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-indigo-600" />
              Controle de Progresso
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600">Progresso atual</span>
              <span className={`text-2xl font-bold ${progressColor}`}>{currentProgress}%</span>
            </div>

            <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${progressBarColor}`}
                style={{ width: `${currentProgress}%` }}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Atualizar progresso: <span className={progressColor}>{currentProgress}%</span>
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={currentProgress}
                  onChange={(e) => setProgressValue(Number(e.target.value))}
                  className="flex-1 h-2 cursor-pointer accent-indigo-600"
                />
                <span className="text-sm font-semibold text-slate-700 w-10 text-right">
                  {currentProgress}%
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>
            </div>

            {progressValue !== null && progressValue !== course.progress && (
              <div className="flex items-center gap-3 pt-2">
                <Button
                  size="sm"
                  onClick={handleProgressSave}
                  disabled={progressSaving}
                >
                  {progressSaving ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Salvar progresso
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setProgressValue(null)}
                  disabled={progressSaving}
                >
                  Cancelar
                </Button>
              </div>
            )}

            {/* Hours breakdown */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100">
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900">{course.workload}h</p>
                <p className="text-xs text-slate-500">Carga total</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-indigo-600">{studiedHours}h</p>
                <p className="text-xs text-slate-500">Estudadas</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-400">{remainingHours}h</p>
                <p className="text-xs text-slate-500">Restantes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Details Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Detalhes do Curso</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Tag className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Categoria</p>
                  <p className="text-sm font-medium text-slate-900">{course.category}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Monitor className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Plataforma</p>
                  <p className="text-sm font-medium text-slate-900">{course.platform}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <User className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Instrutor</p>
                  <p className="text-sm font-medium text-slate-900">{course.instructor}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Carga Horária</p>
                  <p className="text-sm font-medium text-slate-900">{course.workload} horas</p>
                </div>
              </div>

              {course.start_date && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400">Data de Início</p>
                    <p className="text-sm font-medium text-slate-900">
                      {new Date(course.start_date).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              )}

              {course.expected_end_date && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400">Previsão de Conclusão</p>
                    <p className="text-sm font-medium text-slate-900">
                      {new Date(course.expected_end_date).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Calendar className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Cadastrado em</p>
                  <p className="text-sm font-medium text-slate-900">
                    {new Date(course.created_at).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
            </div>

            {course.course_url && (
              <div className="pt-4 border-t border-slate-100">
                <a
                  href={course.course_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  <Button variant="outline" size="sm" className="w-full">
                    <ExternalLink className="h-4 w-4" />
                    Acessar Curso
                  </Button>
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Curso</DialogTitle>
            <DialogDescription>Atualize as informações do curso.</DialogDescription>
          </DialogHeader>
          <CourseForm
            course={course}
            onSubmit={handleEdit}
            onCancel={() => setIsEditOpen(false)}
            loading={formLoading}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir o curso{' '}
              <strong className="text-slate-900">"{course.title}"</strong>? Esta ação não pode ser
              desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)} disabled={deleteLoading}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteLoading}>
              {deleteLoading ? 'Excluindo...' : 'Sim, excluir'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
