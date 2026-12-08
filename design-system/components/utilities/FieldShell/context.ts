import { createContext, useContext } from 'react';
import type { FieldContextValue } from './types';

export const FieldContext = createContext<FieldContextValue | null>(null);

/**
 * For DS controls: the id, error state, size and description of the Field
 * around them, or null outside a Field. Props passed to the control win.
 */
export const useFieldContext = () => useContext(FieldContext);
