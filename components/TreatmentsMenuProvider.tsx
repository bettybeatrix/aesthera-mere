"use client";

import { createContext, useContext, useState, type Dispatch, type SetStateAction, type ReactNode } from "react";
import type { TreatmentNavigationCategory } from "@/lib/public-content";

type MenuState = { treatmentsOpen: boolean; setTreatmentsOpen: Dispatch<SetStateAction<boolean>>; categories: TreatmentNavigationCategory[] };
const TreatmentsMenuContext = createContext<MenuState | null>(null);

export function TreatmentsMenuProvider({ children, categories }: { children: ReactNode; categories: TreatmentNavigationCategory[] }) {
  const [treatmentsOpen, setTreatmentsOpen] = useState(false);
  return <TreatmentsMenuContext.Provider value={{ treatmentsOpen, setTreatmentsOpen, categories }}>{children}</TreatmentsMenuContext.Provider>;
}

export function useTreatmentsMenu() {
  const menu = useContext(TreatmentsMenuContext);
  if (!menu) throw new Error("Treatments menu must be inside TreatmentsMenuProvider.");
  return menu;
}
