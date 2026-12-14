import type {MobileVault} from '../../../packages/clinical-core/mobile';
export type DocumentSession = {draft:import('./documents/layout').Draft; doctor:number; facility:number; id:string}|null;
export type DocumentsProps = {
  session: {current:DocumentSession};
  status:string;
  data: MobileVault;
  mutate: (fn:(v:MobileVault)=>MobileVault)=>void;
  onClose: ()=>void;
};
export function Documents(_props: DocumentsProps){return null;}
