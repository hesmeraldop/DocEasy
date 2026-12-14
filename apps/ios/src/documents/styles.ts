export const styles=`
.de-doc{font:1rem/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;overflow:auto;flex:1;min-height:0;background:var(--bg);color:var(--ink);color-scheme:light}
.de-doc *{box-sizing:border-box}
.de-doc header,.de-doc .row,.de-doc .actions{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.de-doc header{padding:14px max(18px,calc((100% - 1260px)/2));background:var(--paper);border-bottom:1px solid var(--line)}
.de-doc .brand{font-size:1.4rem;font-weight:720;letter-spacing:-1px}
.de-doc .brand b{color:var(--accent)}
.de-doc h1,.de-doc h2,.de-doc h3,.de-doc p{margin:0}
.de-doc h1{font-size:clamp(1.6rem,3vw,2rem);font-weight:600;letter-spacing:-.04em}
.de-doc h2{font-size:1.1rem}
.de-doc h3{font-size:1rem}
.de-doc p,.de-doc small{font-size:.9rem;color:var(--muted)}
.de-doc .intro{margin:0 0 20px}
.de-doc .intro p{margin-top:5px}
.de-doc main{max-width:1300px;margin:auto;padding:24px 20px max(36px,env(safe-area-inset-bottom))}
.de-doc .workspace{display:grid;grid-template-columns:minmax(390px, .95fr) minmax(350px,1.05fr);gap:24px;align-items:start}
.de-doc .editor,.de-doc .group{display:grid;gap:16px;min-width:0}
.de-doc section,.de-doc details{background:var(--paper);border:1px solid var(--line);padding:20px;border-radius:14px;min-width:0}
.de-doc summary{cursor:pointer;font-weight:600;font-size:1.05rem}
.de-doc details[open] summary{margin-bottom:16px}
.de-doc label{display:grid;gap:6px;font-weight:550;font-size:.91rem;min-width:0}
.de-doc .pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.de-doc button,.de-doc input,.de-doc select,.de-doc textarea{min-height:44px;font:inherit;font-size:1rem;padding:10px 12px;background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:9px;min-width:0}
.de-doc button{cursor:pointer;font-weight:600;font-size:.9rem;display:inline-flex;gap:8px;align-items:center;justify-content:center}
.de-doc :focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.de-doc button:hover{border-color:var(--accent)}
.de-doc button.active{background:var(--tint);border-color:var(--accent);color:var(--accent)}
.de-doc button.primary{background:#28624f;border-color:#28624f;color:white}
.de-doc button:disabled{opacity:.55;cursor:default}
.de-doc .types button{justify-content:start;text-align:left;min-height:54px;line-height:1.2}
.de-doc .types svg{flex:none}
.de-doc .subtle{background:transparent;border:0;color:var(--accent)}
.de-doc input,.de-doc select,.de-doc textarea{font-weight:400;width:100%;max-width:100%;box-sizing:border-box}
.de-doc select{appearance:none;padding-right:32px;text-overflow:ellipsis;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%2376817b' stroke-width='2' d='m3 6 5 5 5-5'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center}
.de-doc textarea{resize:vertical;line-height:1.5}
.de-doc .check{display:flex;gap:10px;align-items:center}
.de-doc input[type=checkbox]{width:20px;height:20px;min-height:0;accent-color:#28624f;flex:none}
.de-doc .item{border-top:1px solid var(--line);padding-top:12px;gap:10px}
.de-doc aside{position:sticky;top:12px;min-width:0;max-height:calc(100dvh - 24px);display:flex;flex-direction:column;gap:12px}
.de-doc .canvas{overflow:auto;min-height:160px;border-radius:12px;border:1px solid var(--line);background:var(--tint);padding:16px;display:flex;flex-direction:column;gap:16px}
.de-doc .canvas svg{display:block;flex:none;background:white;width:100%;height:auto;box-shadow:0 2px 8px #18302a21}
.de-doc .actions{justify-content:flex-end}
.de-doc .notice{padding:10px 12px;background:var(--tint);color:var(--ink);border-radius:8px;font-size:.91rem}
.de-doc .err{color:#882f1b;background:#fff0ea}
.de-doc .jump,.de-print{display:none}
@media(max-width:830px){
.de-doc main{padding:18px 12px 38px}
.de-doc .workspace{grid-template-columns:minmax(0,1fr);gap:18px}
.de-doc .jump{display:inline-flex}
.de-doc .intro{margin-bottom:15px}
.de-doc aside{position:static;max-height:none}
.de-doc .canvas{padding:9px}
.de-doc section,.de-doc details{padding:15px}
.de-doc .types{gap:8px}
.de-doc .types button{padding:9px;font-size:.88rem}
.de-doc .actions button{flex:1}
}
@media(max-width:380px){.de-doc .types svg{display:none}.de-doc .pair:not(.types){grid-template-columns:1fr}}
@page{size:A4 portrait;margin:0}
@media print{
html,body{margin:0!important;height:auto!important;overflow:visible!important;display:block!important}
body>*:not(.de-print){display:none!important}
.de-print{display:block!important}
.de-print svg{display:block;width:210mm;height:296.9mm;break-after:page}
.de-print svg:last-child{break-after:auto}
}
`;
