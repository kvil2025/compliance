import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { AcademiaProvider, useAcademia } from '@/contexts/AcademiaContext';
import { ComplianceCategory } from '@/types';

describe('AcademiaContext - Gestión de Cursos y Módulos', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <AcademiaProvider>{children}</AcademiaProvider>
  );

  it('debe inicializar con los cursos por defecto', () => {
    const { result } = renderHook(() => useAcademia(), { wrapper });

    expect(result.current.courses.length).toBeGreaterThan(0);
    expect(result.current.loading).toBe(false);
  });

  it('debe permitir agregar un nuevo curso y persistirlo en localStorage', () => {
    const { result } = renderHook(() => useAcademia(), { wrapper });

    const newCourseData = {
      title: 'Curso de Prueba',
      description: 'Descripción del curso',
      category: ComplianceCategory.LABORAL,
      thumbnail: '📚',
      instructor: 'Instructor Test',
      instructorOrg: 'Empresa Test',
      mandatory: true,
      status: 'active' as const,
      tags: ['test', 'laboral'],
      startDate: '2026-05-21T00:00:00.000Z',
      dueDate: '2026-06-21T00:00:00.000Z',
      objectives: ['Objetivo 1', 'Objetivo 2'],
      totalParticipants: 10,
      rating: 5,
    };

    let addedCourse: any;
    act(() => {
      addedCourse = result.current.addCourse(newCourseData);
    });

    expect(addedCourse).toBeDefined();
    expect(addedCourse.id).toContain('course-');
    expect(addedCourse.title).toBe('Curso de Prueba');
    expect(addedCourse.startDate).toBeInstanceOf(Date);

    // Debe persistir el curso agregado en la lista
    expect(result.current.courses.some(c => c.id === addedCourse.id)).toBe(true);

    // Debe persistir en localStorage
    const stored = localStorage.getItem('compliance-pro-academia-courses');
    expect(stored).toContain('Curso de Prueba');
  });

  it('debe permitir actualizar un curso existente', () => {
    const { result } = renderHook(() => useAcademia(), { wrapper });
    const originalCourse = result.current.courses[0];

    act(() => {
      result.current.updateCourse(originalCourse.id, {
        title: 'Título Actualizado',
        description: 'Descripción Actualizada',
      });
    });

    const updated = result.current.getCourse(originalCourse.id);
    expect(updated?.title).toBe('Título Actualizado');
    expect(updated?.description).toBe('Descripción Actualizada');
  });

  it('debe permitir eliminar un curso', () => {
    const { result } = renderHook(() => useAcademia(), { wrapper });
    const originalCount = result.current.courses.length;
    const courseIdToDelete = result.current.courses[0].id;

    act(() => {
      result.current.deleteCourse(courseIdToDelete);
    });

    expect(result.current.courses.length).toBe(originalCount - 1);
    expect(result.current.getCourse(courseIdToDelete)).toBeUndefined();
  });

  it('ACA-01: debe sumar la duración del módulo agregado a la duración total del curso', () => {
    const { result } = renderHook(() => useAcademia(), { wrapper });
    const courseId = result.current.courses[0].id;
    const initialDuration = result.current.courses[0].totalDuration;

    const moduleData = {
      title: 'Módulo Nuevo',
      description: 'Descripción del módulo',
      duration: 35, // 35 minutos
      youtubeUrl: 'dQw4w9WgXcQ',
    };

    let addedModule: any;
    act(() => {
      addedModule = result.current.addModule(courseId, moduleData);
    });

    expect(addedModule).toBeDefined();
    expect(addedModule.id).toContain('mod-');
    expect(addedModule.duration).toBe(35);

    const updatedCourse = result.current.getCourse(courseId);
    expect(updatedCourse?.totalDuration).toBe(initialDuration + 35);
    expect(updatedCourse?.modules.some(m => m.id === addedModule.id)).toBe(true);
  });

  it('ACA-02: debe restar la duración del módulo eliminado de la duración total del curso', () => {
    const { result } = renderHook(() => useAcademia(), { wrapper });
    const courseId = result.current.courses[0].id;

    // Primero agregamos un módulo para asegurarnos de que hay uno
    const moduleData = {
      title: 'Módulo Temporal',
      description: 'Descripción',
      duration: 20,
      youtubeUrl: 'dQw4w9WgXcQ',
    };

    let addedModule: any;
    act(() => {
      addedModule = result.current.addModule(courseId, moduleData);
    });

    const durationAfterAdd = result.current.getCourse(courseId)?.totalDuration || 0;

    // Ahora eliminamos el módulo
    act(() => {
      result.current.deleteModule(courseId, addedModule.id);
    });

    const durationAfterDelete = result.current.getCourse(courseId)?.totalDuration || 0;
    expect(durationAfterDelete).toBe(durationAfterAdd - 20);
    expect(result.current.getCourse(courseId)?.modules.some(m => m.id === addedModule.id)).toBe(false);
  });

  it('ACA-03: debe permitir reordenar posicionalmente los módulos del curso', () => {
    const { result } = renderHook(() => useAcademia(), { wrapper });
    const courseId = result.current.courses[0].id;

    // Asegurarnos de que el curso tiene al menos 2 módulos
    act(() => {
      result.current.addModule(courseId, {
        title: 'Módulo A',
        description: 'Módulo A',
        duration: 10,
        youtubeUrl: 'URL_A',
      });
      result.current.addModule(courseId, {
        title: 'Módulo B',
        description: 'Módulo B',
        duration: 15,
        youtubeUrl: 'URL_B',
      });
    });

    const course = result.current.getCourse(courseId);
    const modulesCount = course?.modules.length || 0;
    expect(modulesCount).toBeGreaterThanOrEqual(2);

    const firstModuleIdBefore = course?.modules[modulesCount - 2].id;
    const secondModuleIdBefore = course?.modules[modulesCount - 1].id;

    act(() => {
      result.current.reorderModules(courseId, modulesCount - 2, modulesCount - 1);
    });

    const updatedCourse = result.current.getCourse(courseId);
    expect(updatedCourse?.modules[modulesCount - 1].id).toBe(firstModuleIdBefore);
    expect(updatedCourse?.modules[modulesCount - 2].id).toBe(secondModuleIdBefore);
  });

  it('debe permitir resetear el estado a los valores por defecto', () => {
    const { result } = renderHook(() => useAcademia(), { wrapper });

    // Modificamos un curso
    const courseId = result.current.courses[0].id;
    act(() => {
      result.current.updateCourse(courseId, { title: 'Modificado para reset' });
    });

    expect(result.current.getCourse(courseId)?.title).toBe('Modificado para reset');

    // Reseteamos
    act(() => {
      result.current.resetToDefaults();
    });

    // Debe haber vuelto al título original por defecto
    expect(result.current.getCourse(courseId)?.title).not.toBe('Modificado para reset');
    
    // Y localStorage debe haberse actualizado de vuelta a los defaults
    const stored = localStorage.getItem('compliance-pro-academia-courses');
    expect(stored).not.toBeNull();
    expect(stored).not.toContain('Modificado para reset');
  });
});
