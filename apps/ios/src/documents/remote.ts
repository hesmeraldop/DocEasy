import type {Entry,Session} from './cloud';

export type CloudEditor={
  session:Session;initial:Entry;id:string;revision:number;
  patients:{id:string;name:string;cpf:string;address:string;birthDate:string}[];
};
export async function request<T=unknown>(body?:object,path=body?'/api/action':'/api/session'):Promise<T>{
  const result=await fetch(path,{method:body?'POST':'GET',cache:'no-store',redirect:'error',
    headers:body?{'X-DocEasy':'1','Content-Type':'application/json'}:{},
    body:body?JSON.stringify(body):undefined});
  if(!result.headers.get('content-type')?.includes('application/json'))throw Error('Confira a conexão e o acesso ao site.');
  const json=await result.json();
  if(!result.ok){const error=Error(json.error||'Falha ao sincronizar.');if([401,403].includes(result.status))error.name='AccessError';throw error;}
  return json;
}
