import {api,type Env} from './api';
declare const PWA:Record<string,[string,string]>;
export default {
  async fetch(request:Request,env:Env){
    const url=new URL(request.url);
    if(url.pathname.startsWith('/api/'))return api(request,env);
    if(url.pathname==='/'||url.pathname==='/mobile')return Response.redirect(url.origin+'/mobile/',302);
    const path=url.pathname==='/favicon.ico'?'/mobile/icons/192.png':url.pathname==='/mobile/'?'/mobile/index.html':url.pathname;
    const file=PWA[path];
    if(!file||!['HEAD','GET'].includes(request.method))return new Response('Não encontrado',{status:404});
    const packed=Uint8Array.from(atob(file[1]),c=>c.charCodeAt(0));
    const stream=new Response(packed).body!.pipeThrough(new DecompressionStream('gzip'));
    return new Response(request.method==='HEAD'?null:stream,{headers:{
      'Content-Type':file[0],'Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff',
      'Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow',
      'Content-Security-Policy':"default-src 'self'; script-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    }});
  }
};
