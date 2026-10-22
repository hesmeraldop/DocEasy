import { spawn } from 'node:child_process';
const children=[spawn(process.execPath,['--import','tsx','apps/api/src/index.ts'],{stdio:'inherit'}),spawn(process.execPath,['node_modules/vite/bin/vite.js','--config','apps/web-mobile/vite.config.ts'],{stdio:'inherit'})];
function stop(){for(const c of children)c.kill();}
for(const c of children)c.on('exit',code=>{stop();process.exitCode=code||0;});
process.on('SIGINT',stop);process.on('SIGTERM',stop);