import React,{useEffect,useId,useRef} from 'react';
import {createPortal} from 'react-dom';
import {X} from 'lucide-react';
import {cn} from '../../lib/utils';
export interface DialogProps{isOpen:boolean;onClose:()=>void;title:string;description?:string;children:React.ReactNode;footer?:React.ReactNode;size?:'sm'|'md'|'lg'|'xl'|'full';className?:string;initialFocus?:'field'|'heading';}
export const Dialog:React.FC<DialogProps>=({isOpen,onClose,title,description,children,footer,size='md',className,initialFocus='field'})=>{
 const ref=useRef<HTMLDialogElement>(null),heading=useRef<HTMLHeadingElement>(null),id=useId();
 useEffect(()=>{if(!isOpen)return;const element=ref.current,previous=document.activeElement as HTMLElement|null;const overflow=document.body.style.overflow;document.body.style.overflow='hidden';element?.showModal();if(initialFocus==='heading')heading.current?.focus({preventScroll:true});else element?.querySelector<HTMLElement>('input:not([type=hidden]),select,textarea')?.focus();return()=>{element?.close();document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus();};},[isOpen,initialFocus]);
 if(!isOpen)return null;
 const sizes={sm:'max-w-md',md:'max-w-lg',lg:'max-w-2xl',xl:'max-w-4xl',full:'max-w-[95vw]'};
 return createPortal(<dialog ref={ref} aria-labelledby={id} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}} className="m-auto w-full max-w-none bg-transparent p-4 sm:p-6 backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm"><div className={cn('mx-auto flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-xl border border-surface-border bg-white shadow-elevated',sizes[size],className)}><header className="flex shrink-0 items-start justify-between border-b px-5 py-4"><div><h2 ref={heading} tabIndex={-1} id={id} className="text-lg font-bold">{title}</h2>{description&&<p className="mt-1 text-xs text-content-muted">{description}</p>}</div><button type="button" aria-label="Close dialog" className="rounded p-1.5 hover:bg-slate-100" onClick={onClose}><X className="h-4 w-4"/></button></header><div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">{children}</div>{footer&&<footer className="flex shrink-0 justify-end gap-3 border-t bg-surface-subtle px-5 py-3">{footer}</footer>}</div></dialog>,document.body);
};
