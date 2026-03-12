import { ReactNode } from "react";
import { RiUserStarLine } from "react-icons/ri";

export const getUsuariosColumns = () => [
  {
    header: "Responsable",
    key: "proprietary.name",
    render: (user: any) => (
      <div className="flex items-center gap-3">
        <div className="size-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
          <RiUserStarLine size={20} />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-slate-800 text-sm">
            {user.proprietary?.name}
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
            CI: {user.proprietary?.id}
          </span>
        </div>
      </div>
    ),
  },
  {
    header: "RIF",
    key: "proprietary.rif",
    render: (user: any) => (
      <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
        {user.proprietary?.rif}
      </span>
    ),
  },
  {
    header: "Permisos",
    key: "permits",
    render: (user: any) => {
      const permits = user.permits || [];
      return (
        <div className="flex gap-1.5 items-center">
          {permits.slice(0, 2).map((p: string) => (
            <span
              key={p}
              className="text-[10px] font-black uppercase px-2 py-1 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100"
            >
              {p}
            </span>
          ))}
          {permits.length > 2 && (
            <span className="text-[10px] font-bold text-slate-400 ml-1">
              +{permits.length - 2}
            </span>
          )}
        </div>
      );
    },
  },
  {
    header: "Teléfono",
    key: "proprietary.number",
    render: (user: any) => (
      <span className="text-slate-600 text-sm font-semibold italic">
        {user.proprietary?.number || "N/A"}
      </span>
    ),
  },
];
