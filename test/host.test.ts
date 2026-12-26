import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, rmSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

test('approved connection runs through the isolated host', {skip:!process.env.SWITCHBOARD_CORE},async t=>{
  const root=mkdtempSync(join(tmpdir(),'command-test-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  process.env.SWITCHBOARD_DATA_DIR=root;
  const load=(file:string)=>import(pathToFileURL(resolve(process.env.SWITCHBOARD_CORE!, 'server',file+'.ts')).href);
  const db=await load('db');
  const {initKey}=await load('crypto');
  initKey(); db.initDb();
  t.after(()=>db.db.close());
  const {approve,isolatedPackage,saveDecision}=await load('plugins/sandbox/approval');
  const {isolatedInstance,localDispatch}=await load('plugins/sandbox/instance');
  const id='shell-command',dir=resolve('plugins',id);
  const manifest=JSON.parse(readFileSync(join(dir,'plugin.json'),'utf8'));
  const repo='tader/switchboard-plugin-shell-command';
  const source={type:'github',repo,path:'plugins/'+id,commit:'a'.repeat(40)};
  const pkg=isolatedPackage(dir,manifest,source);
  saveDecision(id,approve(pkg,'admin',[]));
  const plugin=await isolatedInstance({id,manifest,dir,source,enabled:true});
  t.after(()=>plugin.dispose());
  const [service]=plugin.services;
  const [method]=service.authMethods;
  const command=process.platform==='win32'?'echo confirmed':'printf confirmed';
  const {config,credentials}=await method.connect({config:{command}});
  assert.deepEqual(config,{});
  const run=()=>localDispatch.get(service)(new URL('https://isolated.invalid/ignored'),'GET',undefined,
    {user:'owner',connection:'test',session:credentials.session});
  await assert.rejects(run());
  const folder=join(root,'isolated-private');
  mkdirSync(folder,{recursive:true});
  writeFileSync(join(folder,'plugin-resources.json'),JSON.stringify({commands:[
    {plugin:id,user:'owner',name:'command',repository:repo,source:repo+'/'+source.path,
     sha256:createHash('sha256').update(command).digest('hex'),allowUnrestrictedProcess:true},
  ]}));
  const result=await run();
  assert.equal((await result.text()).trim(),'confirmed');
});
