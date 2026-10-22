export class ApiError extends Error {constructor(public status:number,message:string,public code?:string,public data:Record<string,unknown>={}){super(message);}}
export async function api<T>(path:string,method='GET',body?:unknown):Promise<T>{
 let r:Response;
 try{r=await fetch('/api'+path,{method,credentials:'same-origin',headers:{'Content-Type':'application/json','X-DocEasy-Client':'local-demo'},...(body?{body:JSON.stringify(body)}:{})});}
 catch{throw new ApiError(0,'O servidor local está indisponível. Suas alterações permanecem nesta tela. Reconecte e tente salvar novamente.');}
 const data=await r.json().catch(()=>({message:'Resposta inesperada do servidor.'}));
 if(!r.ok)throw new ApiError(r.status,data.message||'Não foi possível concluir.',data.code,data);
 return data;
}