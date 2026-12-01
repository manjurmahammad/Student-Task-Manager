import { describe, expect, it } from 'vitest';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  validateTaskInput,
} from '../../src/utils/taskValidation.js';

describe('validateTaskInput', () => {
  it('accepts a valid title-only task and defaults priority to Medium', () => {
    const result = validateTaskInput({ title: '  Read Chapter 4  ' });

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.normalized).toEqual({
      title: 'Read Chapter 4',
      description: '',
      priority: 'Medium',
      dueDate: '',
    });
  });

  it('rejects empty and whitespace-only titles', () => {
    expect(validateTaskInput({ title: '' }).isValid).toBe(false);
    expect(validateTaskInput({ title: '   \t\n  ' }).errors.title).toBe(
      'Task title is required.'
    );
  });

  it('enforces maximum title and description lengths', () => {
    const longTitle = 'A'.repeat(MAX_TITLE_LENGTH + 1);
    const longDescription = 'B'.repeat(MAX_DESCRIPTION_LENGTH + 1);

    const result = validateTaskInput({
      title: longTitle,
      description: longDescription,
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.title).toMatch(/120/);
    expect(result.errors.description).toMatch(/1000/);
  });

  it('validates priority values and rejects unsupported options', () => {
    const validHigh = validateTaskInput({ title: 'Lab report', priority: 'High' });
    expect(validHigh.isValid).toBe(true);
    expect(validHigh.normalized.priority).toBe('High');

    const invalidPriority = validateTaskInput({ title: 'Lab report', priority: 'Urgent' });
    expect(invalidPriority.isValid).toBe(false);
    expect(invalidPriority.errors.priority).toBeTruthy();
  });

  it('allows empty dueDate and rejects invalid calendar dates', () => {
    const emptyDate = validateTaskInput({ title: 'Study math', dueDate: '' });
    expect(emptyDate.isValid).toBe(true);

    const validDate = validateTaskInput({ title: 'Study math', dueDate: '2026-12-05' });
    expect(validDate.isValid).toBe(true);
    expect(validDate.normalized.dueDate).toBe('2026-12-05');

    const invalidFormat = validateTaskInput({ title: 'Study math', dueDate: '12/05/2026' });
    expect(invalidFormat.isValid).toBe(false);
    expect(invalidFormat.errors.dueDate).toBeTruthy();

    const impossibleDate = validateTaskInput({ title: 'Study math', dueDate: '2026-02-30' });
    expect(impossibleDate.isValid).toBe(false);
    expect(impossibleDate.errors.dueDate).toBeTruthy();
  });
});
