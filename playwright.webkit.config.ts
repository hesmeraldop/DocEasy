import {defineConfig} from '@playwright/test';
import base from './playwright.config';
export default defineConfig({
 ...base,
 testMatch:['mobile.spec.ts','mobile-continuity.spec.ts','pwa.spec.ts','documents.spec.ts'],
 timeout:60000,
 use:{...base.use,browserName:'webkit',channel:undefined,launchOptions:{},baseURL:'http://127.0.0.1:3003'},
 webServer:{command:'"'+process.execPath+'" --import tsx apps/api/src/index.ts',url:'http://127.0.0.1:3003/api/health',reuseExistingServer:false,timeout:30000,env:{DOCEASY_PORT:'3003',DOCEASY_DATA_DIR:'.local/e2e-webkit-'+Date.now()}}
});