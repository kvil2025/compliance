import { describe, it, expect } from 'vitest';
import { extractYouTubeId, generateId } from '@/lib/academia-data';

// Helper de serialización copiado de AcademiaContext para probar de forma pura
function serialize(data: any): string {
  return JSON.stringify(data, function(key, value) {
    if (this && this[key] instanceof Date) {
      return { __type: 'Date', value: this[key].toISOString() };
    }
    return value;
  });
}

function deserialize(json: string): any {
  return JSON.parse(json, (key, value) => {
    if (value && typeof value === 'object' && value.__type === 'Date') return new Date(value.value);
    return value;
  });
}

describe('Módulo Academia - Utilidades de Datos', () => {
  describe('extractYouTubeId', () => {
    it('debe extraer ID desde url estándar watch', () => {
      const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
      expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ');
    });

    it('debe extraer ID desde url acortada youtu.be', () => {
      const url = 'https://youtu.be/dQw4w9WgXcQ?si=test';
      expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ');
    });

    it('debe extraer ID desde url de embed', () => {
      const url = 'https://www.youtube.com/embed/dQw4w9WgXcQ';
      expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ');
    });

    it('debe devolver la misma cadena si es un ID limpio de 11 caracteres', () => {
      const id = 'dQw4w9WgXcQ';
      expect(extractYouTubeId(id)).toBe('dQw4w9WgXcQ');
    });

    it('debe retornar string vacío si el input es nulo o vacío', () => {
      expect(extractYouTubeId('')).toBe('');
    });
  });

  describe('generateId', () => {
    it('debe incluir el prefijo especificado', () => {
      const id = generateId('test');
      expect(id.startsWith('test-')).toBe(true);
    });
  });

  describe('Serialización de Fechas (Parche de Estabilidad de Academia)', () => {
    it('debe serializar un objeto Date a formato JSON estructurado y deserializarlo de vuelta', () => {
      const originalDate = new Date('2026-05-21T12:00:00Z');
      const testCourse = {
        title: 'Curso de Prueba',
        startDate: originalDate,
      };

      const serialized = serialize(testCourse);
      expect(serialized).toContain('"__type":"Date"');
      expect(serialized).toContain('"value":"2026-05-21T12:00:00.000Z"');

      const deserialized = deserialize(serialized);
      expect(deserialized.startDate instanceof Date).toBe(true);
      expect(deserialized.startDate.getTime()).toBe(originalDate.getTime());
    });
  });
});
