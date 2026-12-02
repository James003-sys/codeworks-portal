import React from 'react';
import {Dialog} from './Dialog';
export const DetailPanel:React.FC<{modal:boolean;title:string;onClose:()=>void;children:React.ReactNode;size?:'lg'|'xl'|'full'}>=({modal,title,onClose,children,size='xl'})=>modal?<Dialog isOpen onClose={onClose} title={title} size={size} initialFocus="heading">{children}</Dialog>:<>{children}</>;
