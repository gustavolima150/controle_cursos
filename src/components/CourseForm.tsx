import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Course, CourseFormData, CourseStatus, PLATFORMS, CATEGORIES } from '@/types';

const courseSchema = z.object({
  title: z.string().min(1, 'Nome do curso é obrigatório').max(255),
  platform: z.string().min(1, 'Plataforma é obrigatória'),
  category: z.string().min(1, 'Categoria é obrigatória'),
  instructor: z.string().min(1, 'Instrutor é obrigatório').max(255),
  workload: z
    .string()
    .min(1, 'Carga horária é obrigatória')
    .refine((v) => !isNaN(Number(v)) && Number(v) >= 1, 'Mínimo 1 hora')
    .refine((v) => Number(v) <= 9999, 'Máximo 9999 horas'),
  course_url: z.string().url('URL inválida').or(z.literal('')),
  start_date: z.string().optional().default(''),
  expected_end_date: z.string().optional().default(''),
  status: z.enum(['not_started', 'in_progress', 'completed', 'paused']),
  progress: z
    .string()
    .refine((v) => !isNaN(Number(v)) && Number(v) >= 0, 'Mínimo 0%')
    .refine((v) => Number(v) <= 100, 'Máximo 100%'),
});

type CourseSchemaData = z.infer<typeof courseSchema>;

interface CourseFormProps {
  course?: Course;
  onSubmit: (data: CourseFormData) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const STATUS_OPTIONS: { value: CourseStatus; label: string }[] = [
  { value: 'not_started', label: 'Não Iniciado' },
  { value: 'in_progress', label: 'Em Andamento' },
  { value: 'completed', label: 'Concluído' },
  { value: 'paused', label: 'Pausado' },
];

function FormField({
  label,
  error,
  children,
  required,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function CourseForm({ course, onSubmit, onCancel, loading }: CourseFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CourseSchemaData>({
    resolver: zodResolver(courseSchema) as never,
    defaultValues: {
      title: course?.title ?? '',
      platform: course?.platform ?? '',
      category: course?.category ?? '',
      instructor: course?.instructor ?? '',
      workload: String(course?.workload ?? 1),
      course_url: course?.course_url ?? '',
      start_date: course?.start_date ?? '',
      expected_end_date: course?.expected_end_date ?? '',
      status: course?.status ?? 'not_started',
      progress: String(course?.progress ?? 0),
    },
  });

  const status = watch('status');
  const progress = watch('progress');

  useEffect(() => {
    if (status === 'completed') {
      setValue('progress', '100');
    } else if (status === 'not_started') {
      setValue('progress', '0');
    }
  }, [status, setValue]);

  const handleFormSubmit = async (data: CourseSchemaData) => {
    const formData: CourseFormData = {
      title: data.title,
      platform: data.platform,
      category: data.category,
      instructor: data.instructor,
      workload: Number(data.workload),
      course_url: data.course_url ?? '',
      start_date: data.start_date ?? '',
      expected_end_date: data.expected_end_date ?? '',
      status: data.status as CourseStatus,
      progress: Number(data.progress),
    };
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit as never)} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Title */}
        <div className="sm:col-span-2">
          <FormField label="Nome do Curso" error={errors.title?.message} required>
            <Input
              placeholder="Ex: React do Zero ao Avançado"
              {...register('title')}
            />
          </FormField>
        </div>

        {/* Platform */}
        <FormField label="Plataforma" error={errors.platform?.message} required>
          <Controller
            name="platform"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a plataforma" />
                </SelectTrigger>
                <SelectContent>
                  {PLATFORMS.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        {/* Category */}
        <FormField label="Categoria" error={errors.category?.message} required>
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a categoria" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        {/* Instructor */}
        <FormField label="Instrutor" error={errors.instructor?.message} required>
          <Input
            placeholder="Nome do instrutor"
            {...register('instructor')}
          />
        </FormField>

        {/* Workload */}
        <FormField label="Carga Horária (horas)" error={errors.workload?.message} required>
          <Input
            type="number"
            min={1}
            placeholder="Ex: 40"
            {...register('workload')}
          />
        </FormField>

        {/* Course URL */}
        <div className="sm:col-span-2">
          <FormField label="Link do Curso" error={errors.course_url?.message}>
            <Input
              type="url"
              placeholder="https://www.udemy.com/course/..."
              {...register('course_url')}
            />
          </FormField>
        </div>

        {/* Start Date */}
        <FormField label="Data de Início" error={errors.start_date?.message}>
          <Input
            type="date"
            {...register('start_date')}
          />
        </FormField>

        {/* Expected End Date */}
        <FormField label="Data Prevista de Conclusão" error={errors.expected_end_date?.message}>
          <Input
            type="date"
            {...register('expected_end_date')}
          />
        </FormField>

        {/* Status */}
        <FormField label="Status" error={errors.status?.message} required>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        {/* Progress */}
        <FormField label={`Progresso: ${progress}%`} error={errors.progress?.message} required>
          <div className="space-y-2">
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              className="w-full h-2 cursor-pointer accent-indigo-600"
              {...register('progress')}
              disabled={status === 'completed' || status === 'not_started'}
            />
            <div className="flex justify-between text-xs text-slate-400">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>
        </FormField>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : course ? (
            'Salvar Alterações'
          ) : (
            'Cadastrar Curso'
          )}
        </Button>
      </div>
    </form>
  );
}
