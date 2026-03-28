"use client";

import React, { ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { NegocioIndicator } from "@/components/shared/indicators/SelectorIndicator";
import { usePermissions } from "@/hooks/usePermissions";
import { SelectorNegocioModal } from "@/components/shared/modals/SelectorNegocioModal";

interface PageHeaderProps {
  title: string;
  negocioName?: string;
  children?: ReactNode; // For action buttons
  className?: string;
}

export function PageHeader({
  title,
  negocioName,
  children,
  className,
}: PageHeaderProps) {
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const { isReadOnly } = usePermissions();

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12",
        className,
      )}
    >
      <div className="flex flex-col gap-2 md:gap-3 animate-in slide-in-from-left duration-700">
        <div className="flex flex-col">
          <h2 className="text-2xl md:text-5xl font-black text-gray-800 tracking-tighter leading-tight md:leading-[1.1] drop-shadow-sm">
            {title}
          </h2>
          <NegocioIndicator
            name={negocioName}
            onClick={() => setIsSelectorOpen(true)}
            className="mt-4 md:mt-6 border-none bg-transparent p-0 shadow-none hover:translate-y-0"
          />
        </div>
      </div>

      {children && (
        <div className="w-full md:w-auto flex items-center gap-3 animate-in fade-in slide-in-from-right duration-1000 delay-200">
          {children}
        </div>
      )}

      <SelectorNegocioModal
        isOpen={isSelectorOpen}
        onClose={() => setIsSelectorOpen(false)}
      />
    </div>
  );
}
