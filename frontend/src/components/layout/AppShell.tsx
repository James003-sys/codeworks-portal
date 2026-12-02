import React,{useState} from 'react';
import {Outlet} from 'react-router-dom';
import {Sidebar} from './Sidebar';
import {Topbar} from './Topbar';
export const AppShell:React.FC=()=>{
 const [open,setOpen]=useState(false);
 return <div className="flex h-dvh overflow-hidden bg-surface-bg font-sans"><Sidebar isOpen={open} onClose={()=>setOpen(false)}/><div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"><Topbar onToggleSidebar={()=>setOpen(!open)}/><div className="min-h-0 flex-1 overflow-y-auto"><div className="flex min-h-full flex-col"><main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8"><Outlet/></main><footer className="shrink-0 border-t bg-white px-6 py-3 text-center text-xs text-content-muted">© 2026 Codeworks Academy Kenya</footer></div></div></div></div>;
};
