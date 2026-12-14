import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage: reading', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns the initial value when the key is empty', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));
    expect(result.current[0]).toBe('initial');
  });

  it('reads an existing value from localStorage', () => {
    localStorage.setItem('test-key', JSON.stringify({ city: 'London' }));
    const { result } = renderHook(() => useLocalStorage('test-key', { city: 'Paris' }));
    expect(result.current[0]).toEqual({ city: 'London' });
  });

  it('falls back to the initial value when stored JSON is corrupted', () => {
    localStorage.setItem('broken', '{not json');
    const { result } = renderHook(() => useLocalStorage('broken', 'fallback'));
    expect(result.current[0]).toBe('fallback');
  });
});

describe('useLocalStorage: writing', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('writes the initial value on mount', () => {
    renderHook(() => useLocalStorage<string[]>('list', []));
    expect(JSON.parse(localStorage.getItem('list') ?? 'null')).toEqual([]);
  });

  it('writes updates to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('list', []));

    act(() => {
      result.current[1](['London']);
    });

    expect(result.current[0]).toEqual(['London']);
    expect(JSON.parse(localStorage.getItem('list') ?? 'null')).toEqual(['London']);
  });

  it('supports functional updates', () => {
    const { result } = renderHook(() => useLocalStorage<number[]>('numbers', [1]));

    act(() => {
      result.current[1]((prev) => [...prev, 2]);
    });

    expect(result.current[0]).toEqual([1, 2]);
    expect(JSON.parse(localStorage.getItem('numbers') ?? 'null')).toEqual([1, 2]);
  });
});
