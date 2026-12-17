import {defineConfig} from "@playwright/test";
export default defineConfig({
 testDir:"./tests/browser",
 timeout:45000,
 retries:0,
 reporter:"list",
 use:{baseURL:"http://127.0.0.1:3000",trace:"retain-on-failure",screenshot:"only-on-failure"},
 webServer:{command:"npm run start -- --hostname 127.0.0.1",url:"http://127.0.0.1:3000",timeout:60000,reuseExistingServer:false},
 projects:[{name:"desktop",use:{viewport:{width:1440,height:960}}},{name:"mobile",use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}]
});
