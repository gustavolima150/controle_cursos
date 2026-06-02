import { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  GraduationCap,
  ExternalLink,
  Edit2,
  Trash2,
  Eye,
  ChevronDown,
  X,
  Clock,
  BookOpen,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCourses } from '@/hooks/useCourses';
import { Course, STATUS_LABELS, STATUS_COLORS } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CourseForm } from '@/components/CourseForm';
import { CourseFormData } from '@/types';

const ALL_VALUE = '__all__';

function CourseCard({
  course,
  onEdit,
  onDelete,
}: {
  course: Course;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
}) {
  const progressColor =
    course.progress >= 80
      ? 'bg-emerald-500'
      : course.progress >= 40
      ? 'bg-indigo-500'
      : 'bg-slate-400';

  return (
    <Card className="hover:shadow-md transition-shadow duration-200 group">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_COLORS[course.status]}`}
              >
                {STATUS_LABELS[course.status]}
              </span>
              <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">
                {course.category}
              </span>
            </div>
            <h3 className="font-semibold text-slate-900 text-sm leading-snug truncate group-hover:text-indigo-600 transition-colors">
              {course.title}
            </h3>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            {course.course_url && (
              <a
                href={course.course_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                title="Abrir curso"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <Link to={`/courses/${course.id}`}>
              <button className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                <Eye className="h-3.5 w-3.5" />
              </button>
            </Link>
            <button
              onClick={() => onEdit(course)}
              className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onDelete(course)}
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
          <span className="flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5" />
            {course.platform}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {course.workload}h
          </span>
          {course.instructor && (
            <span className="truncate">📋 {course.instructor}</span>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Progresso</span>
            <span className={`text-xs font-semibold ${progressColor.replace('bg-', 'text-')}`}>
              {course.progress}%
            </span>
          </div>
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
              style={{ width: `${course.progress}%` }}
            />
          </div>
        </div>

        {(course.start_date || course.expected_end_date) && (
          <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
            {course.start_date && (
              <span>Início: {new Date(course.start_date).toLocaleDateString('pt-BR')}</span>
            )}
            {course.expected_end_date && (
              <span>Fim: {new Date(course.expected_end_date).toLocaleDateString('pt-BR')}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CourseCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
        <Skeleton className="h-3 w-32 mb-3" />
        <Skeleton className="h-1.5 w-full rounded-full" />
      </CardContent>
    </Card>
  );
}

export function CoursesPage() {
  const { courses, loading, createCourse, updateCourse, deleteCourse } = useCourses();
  const location = useLocation();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(ALL_VALUE);
  const [platformFilter, setPlatformFilter] = useState<string>(ALL_VALUE);
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL_VALUE);
  const [showFilters, setShowFilters] = useState(false);

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    if (location.pathname === '/courses/new') {
      setIsCreateOpen(true);
    }
  }, [location.pathname]);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.platform.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.instructor.toLowerCase().includes(q);

      const matchesStatus = statusFilter === ALL_VALUE || course.status === statusFilter;
      const matchesPlatform = platformFilter === ALL_VALUE || course.platform === platformFilter;
      const matchesCategory = categoryFilter === ALL_VALUE || course.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesPlatform && matchesCategory;
    });
  }, [courses, search, statusFilter, platformFilter, categoryFilter]);

  const hasActiveFilters =
    statusFilter !== ALL_VALUE || platformFilter !== ALL_VALUE || categoryFilter !== ALL_VALUE;

  const clearFilters = () => {
    setStatusFilter(ALL_VALUE);
    setPlatformFilter(ALL_VALUE);
    setCategoryFilter(ALL_VALUE);
    setSearch('');
  };

  const handleCreate = async (data: CourseFormData) => {
    setFormLoading(true);
    try {
      await createCourse(data);
      toast.success('Curso cadastrado com sucesso!');
      setIsCreateOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao cadastrar curso');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = async (data: CourseFormData) => {
    if (!editingCourse) return;
    setFormLoading(true);
    try {
      await updateCourse(editingCourse.id, data);
      toast.success('Curso atualizado com sucesso!');
      setEditingCourse(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao atualizar curso');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingCourse) return;
    setDeleteLoading(true);
    try {
      await deleteCourse(deletingCourse.id);
      toast.success('Curso removido com sucesso!');
      setDeletingCourse(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao remover curso');
    } finally {
      setDeleteLoading(false);
    }
  };

  const availablePlatforms = useMemo(
    () => [...new Set(courses.map((c) => c.platform))].sort(),
    [courses]
  );
  const availableCategories = useMemo(
    () => [...new Set(courses.map((c) => c.category))].sort(),
    [courses]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Meus Cursos</h1>
          <p className="text-slate-500 text-sm mt-1">
            {courses.length} {courses.length === 1 ? 'curso cadastrado' : 'cursos cadastrados'}
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Adicionar Curso
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar por nome, plataforma ou categoria..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button
              variant={showFilters ? 'default' : 'outline'}
              onClick={() => setShowFilters(!showFilters)}
              className="gap-2"
            >
              <Filter className="h-4 w-4" />
              Filtros
              {hasActiveFilters && (
                <Badge className="bg-white text-indigo-600 text-xs px-1.5 py-0">
                  {[statusFilter !== ALL_VALUE, platformFilter !== ALL_VALUE, categoryFilter !== ALL_VALUE].filter(Boolean).length}
                </Badge>
              )}
              <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </Button>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos os status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL_VALUE}>Todos os status</SelectItem>
                      <SelectItem value="not_started">Não Iniciado</SelectItem>
                      <SelectItem value="in_progress">Em Andamento</SelectItem>
                      <SelectItem value="completed">Concluído</SelectItem>
                      <SelectItem value="paused">Pausado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Plataforma</label>
                  <Select value={platformFilter} onValueChange={setPlatformFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todas as plataformas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL_VALUE}>Todas as plataformas</SelectItem>
                      {availablePlatforms.map((p) => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Categoria</label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todas as categorias" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL_VALUE}>Todas as categorias</SelectItem>
                      {availableCategories.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="mt-3 text-red-500 hover:text-red-600 hover:bg-red-50"
                >
                  <X className="h-3.5 w-3.5" />
                  Limpar filtros
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Courses Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="h-10 w-10 text-slate-300" />
          </div>
          {courses.length === 0 ? (
            <>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">
                Nenhum curso cadastrado ainda
              </h3>
              <p className="text-slate-500 text-sm mb-6">
                Comece adicionando seu primeiro curso online!
              </p>
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="h-4 w-4" />
                Adicionar Primeiro Curso
              </Button>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">
                Nenhum curso encontrado
              </h3>
              <p className="text-slate-500 text-sm mb-6">
                Tente ajustar os filtros ou a busca.
              </p>
              <Button variant="outline" onClick={clearFilters}>
                <X className="h-4 w-4" />
                Limpar filtros
              </Button>
            </>
          )}
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-500">
            {filteredCourses.length} {filteredCourses.length === 1 ? 'resultado' : 'resultados'} encontrado{filteredCourses.length === 1 ? '' : 's'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onEdit={setEditingCourse}
                onDelete={setDeletingCourse}
              />
            ))}
          </div>
        </>
      )}

      {/* Create Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Adicionar Novo Curso</DialogTitle>
            <DialogDescription>
              Preencha as informações do curso que deseja cadastrar.
            </DialogDescription>
          </DialogHeader>
          <CourseForm
            onSubmit={handleCreate}
            onCancel={() => setIsCreateOpen(false)}
            loading={formLoading}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={!!editingCourse} onOpenChange={(open) => !open && setEditingCourse(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Curso</DialogTitle>
            <DialogDescription>
              Atualize as informações do curso selecionado.
            </DialogDescription>
          </DialogHeader>
          {editingCourse && (
            <CourseForm
              course={editingCourse}
              onSubmit={handleEdit}
              onCancel={() => setEditingCourse(null)}
              loading={formLoading}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={!!deletingCourse} onOpenChange={(open) => !open && setDeletingCourse(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir o curso{' '}
              <strong className="text-slate-900">"{deletingCourse?.title}"</strong>? Esta ação não
              pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDeletingCourse(null)}
              disabled={deleteLoading}
            >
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
