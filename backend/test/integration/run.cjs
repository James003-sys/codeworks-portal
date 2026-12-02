const {spawn,spawnSync}=require('node:child_process');
const path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..');
if(!process.env.TEST_DATABASE_URL){console.error('Set TEST_DATABASE_URL to a disposable, schema-initialized PostgreSQL database. Never use the live database.');process.exit(1);}
if(!require('node:fs').existsSync(path.join(root,'dist/main.js'))){console.error('Run npm run build first.');process.exit(1);}
const env={...process.env,DATABASE_URL:process.env.TEST_DATABASE_URL,JWT_SECRET:crypto.randomBytes(32).toString('hex'),PORT:'3002'};
let child;
(async()=>{
 try{
  let occupied=false;
  try{await fetch('http://127.0.0.1:3002/api/auth/profile',{signal:AbortSignal.timeout(500)});occupied=true;}catch{}
  if(occupied)throw new Error('Port 3002 is already in use. Stop that server before running isolated tests.');
  child=spawn(process.execPath,['dist/main.js'],{cwd:root,env,stdio:'ignore'});
  let ready=false;
  for(let i=0;i<80;i++){
   if(child.exitCode!==null)throw new Error('Test backend failed to start. Check the test database and schema.');
   try{const response=await fetch('http://127.0.0.1:3002/api/auth/profile',{signal:AbortSignal.timeout(500)});if(response.status===401){ready=true;break;}}catch{}
   await new Promise(resolve=>setTimeout(resolve,250));
  }
  if(!ready)throw new Error('Test backend did not become ready.');
  for(const file of ['../jwt-secret.cjs','verify-school-admin.cjs','verify-student-redesign.cjs','verify-learning.cjs','verify-tutor-redesign.cjs','verify-admin-redesign.cjs','verify-row-actions.cjs','verify-school-redesign.cjs','verify-lesson-sessions.cjs','verify-lesson-access.cjs']){
   const result=spawnSync(process.execPath,[path.join(__dirname,file)],{cwd:root,env,stdio:'inherit'});
   if(result.status!==0)throw new Error(file+' failed.');
  }
 }finally{child?.kill();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
