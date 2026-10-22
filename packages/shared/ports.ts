// Ports for later stages; no remote service or paid provider is activated.
export interface DocumentExporter { export(recordId:string):Promise<Uint8Array>; }
export interface AttachmentStorage { put(id:string,bytes:Uint8Array,mime:string):Promise<void>; }
export interface SyncOperation { id:string; recordId:string; baseVersion:number; payload:unknown; }
export interface SyncProvider { push(operation:SyncOperation):Promise<'applied'|'conflict'>; }
export interface NotificationProvider { notify(kind:'agenda'|'pending'|'technical'):Promise<void>; }