import React from 'react';
export const FilterPanel:React.FC<{compact?:boolean;children:React.ReactNode}>=({compact=true,children})=>compact?<details className="rounded-xl border bg-white p-3"><summary className="cursor-pointer font-semibold text-sm">Filters</summary><div className="pt-4">{children}</div></details>:<>{children}</>;
