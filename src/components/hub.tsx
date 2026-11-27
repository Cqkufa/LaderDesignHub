'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { HubData, Perfil } from '@/lib/types';

const Ctx = createContext<(HubData & { perfil: Perfil | null }) | null>(null);

export function HubProvider({ value, children }: { value: HubData & { perfil: Perfil | null }; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useHub() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useHub fuera del HubProvider');
  return v;
}
