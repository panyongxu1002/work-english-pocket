'use strict';
// The recording never enters a request. Only a user action can export a file.
const voicePractice=(()=>{
 const temporary=new Map();
 const pad=n=>String(n).padStart(2,'0');
 const clock=s=>pad(Math.floor(s/60))+':'+pad(s%60);
 const filename=(when,lesson,ext)=>{
  const t=new Date(when+8*3600000).toISOString();
  return 'Speaking-'+t.slice(0,10)+'-L'+pad(lesson)+'-'+t.slice(11,19).replaceAll(':','')+'-'+t.slice(20,23)+'.'+ext;
 };
 const node=(type,title,cls)=>{
  const n=document.createElement(type);if(title)n.textContent=title;if(cls)n.className=cls;return n
 };
 const action=(title,cls,run)=>{
  const n=node('button',title,cls);n.type='button';n.onclick=run;return n
 };
 function dbRun(mode,run){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('work-english-pocket-audio',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('takes',{keyPath:'name'}).createIndex('lesson','lesson');
   req.onerror=req.onblocked=()=>reject(new Error('无法打开本机存储'));
   req.onsuccess=()=>{
    const db=req.result;
    try{
     const tx=db.transaction('takes',mode);
     const result=run(tx.objectStore('takes'));
     tx.oncomplete=()=>resolve(result.result);
     tx.onabort=tx.onerror=()=>reject(tx.error);
    }catch(error){reject(error)}finally{db.close()}
   }
  })
 }
 async function historyFor(lesson){
  let saved=[];
  try{saved=await dbRun('readonly',s=>s.index('lesson').getAll(lesson))}catch{}
  const all=new Map(saved.map(r=>[r.name,r]));
  for(const r of temporary.values())if(r.lesson===lesson)all.set(r.name,r);
  return Array.from(all.values()).sort((a,b)=>b.when-a.when)
 }
 // Browser codecs vary. A single-channel PCM file also plays in the Mac review tool.
 async function encode(source,lesson,when){
  let bytes=await source.arrayBuffer(),type=source.type.split(';')[0].toLowerCase();
  let ext=({'audio/mp4':'m4a','video/mp4':'m4a','audio/x-m4a':'m4a','audio/webm':'webm','video/webm':'webm','audio/ogg':'ogg','audio/mpeg':'mp3','audio/wav':'wav','audio/x-wav':'wav','audio/aac':'aac'})[type];
  let seconds,quiet=false;
  try{
   const offline=new OfflineAudioContext(1,1,16000);
   const b=await offline.decodeAudioData(bytes.slice(0));
   if(!b.length||b.duration>185)throw Error('duration');
   const length=b.length,rate=b.sampleRate;
   const view=new DataView(new ArrayBuffer(44+2*length));
   const tag=(i,t)=>[...t].forEach((c,j)=>view.setUint8(i+j,c.charCodeAt(0)));
   const u32=(i,n)=>view.setUint32(i,n,true),u16=(i,n)=>view.setUint16(i,n,true);
   tag(0,'RIFF');u32(4,36+length*2);tag(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);
   u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);tag(36,'data');u32(40,length*2);
   const samples=b.getChannelData(0);let peak=0;
   for(let i=0;i<length;i++){
    peak=Math.max(peak,Math.abs(samples[i]));
    view.setInt16(44+2*i,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true)
   }
   bytes=view.buffer;type='audio/wav';ext='wav';seconds=b.duration;quiet=peak<.004
  }catch{
   // Some Safari builds record AAC that they cannot decode with Web Audio.
   if(!ext)throw Error('unknown encoding')
  }
  return {name:filename(when,lesson,ext),lesson,when,bytes,type,seconds,quiet}
 }
 // Keep directory permission separate from the recordings database. Existing tabs
 // can still use the original takes store without a schema upgrade.
 let directory;
 function rememberFolder(value){
  return new Promise((resolve,reject)=>{
   const request=indexedDB.open('work-english-pocket-export',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('settings');
   request.onerror=request.onblocked=()=>reject(request.error);
   request.onsuccess=()=>{
    const db=request.result;
    try{
     const tx=db.transaction('settings',value?'readwrite':'readonly');
     const store=tx.objectStore('settings');
     const op=value?store.put(value,'folder'):store.get('folder');
     tx.oncomplete=()=>resolve(op.result);
     tx.onabort=tx.onerror=()=>reject(tx.error);
    }catch(err){reject(err)}finally{db.close()}
   };
  });
 }
 const canSave=typeof window.showDirectoryPicker==='function' && window.isSecureContext && window.top===window;
 const folderReady=canSave?rememberFolder().then(saved=>{
  if(saved?.kind==='directory' && typeof saved.getFileHandle==='function')directory=saved;
 }).catch(()=>{}):Promise.resolve();
 async function sameTake(handle,file){
  const found=await handle.getFile();
  if(found.size!==file.size)return false;
  const a=new Uint8Array(await found.arrayBuffer()),b=new Uint8Array(await file.arrayBuffer());
  return a.every((v,i)=>v===b[i]);
 }
 async function writeTake(dir,file){
  // Never replace an earlier recording, even after a repeated export.
  if(!file.size || !/^Speaking-\d{4}-\d\d-\d\d-L\d\d-\d{6}-\d{3}\.(?:wav|webm|mp3|m4a|ogg|aac)$/.test(file.name))
   throw Error('invalid take');
  let handle;
  try{handle=await dir.getFileHandle(file.name)}
  catch(err){if(err.name!=='NotFoundError')throw err}
  if(handle){
   if(await sameTake(handle,file))return 'exists';
   return 'conflict';
  }
  handle=await dir.getFileHandle(file.name,{create:true});
  const stream=await handle.createWritable({mode:'exclusive'});
  try{
   if((await handle.getFile()).size>0){await stream.abort();return 'conflict'}
   await stream.write(file);
   await stream.close();
  }catch(error){await stream.abort().catch(()=>{});throw error}
  if(!await sameTake(handle,file))throw Error('unverified');
  return 'saved';
 }
 function folderActions(controls,guidance,file,current,notify){
  const save=action('选择文件夹并保存','primary',()=>exportFile(!directory));
  const change=action('更换文件夹','plain',()=>exportFile(true));
  save.disabled=true;change.hidden=true;
  controls.append(save,change);
  const update=()=>{
   save.textContent=directory?'保存到「'+directory.name+'」':'选择文件夹并保存';
   change.hidden=!directory;
   guidance.textContent=directory?'点击保存会写入上次选择的文件夹。换设备后需要重新选择。':'首次请选择 Mac 或 iCloud 云盘里的「英语录音」，允许写入。可在下次保存时直接使用。';
  };
  folderReady.then(()=>{update();save.disabled=false});
  async function exportFile(pick){
   if(save.disabled||!current())return;
   save.disabled=change.disabled=true;
   const options={mode:'readwrite'};
   let dir=directory,remembered=true;
   try{
    // Launch the picker or permission request inside the button gesture.
    if(pick){
     dir=await window.showDirectoryPicker({...options,id:'work-english-takes'});
     if(dir.name!=='英语录音'){
      notify('请选择名为「英语录音」的专用文件夹，本次未写入。',true);return;
     }
    }else if(await dir.requestPermission(options)!=='granted'){
     notify('未获写入权限。请点「更换文件夹」重新授权，或下载音频。',true);return;
    }
    if(!current())return;
    notify('正在保存并核对录音…');
    const result=await writeTake(dir,file);
    if(result==='conflict'){
     notify('文件夹里已有不同的同名文件，未覆盖。请先下载保留这条录音。',true);return;
    }
    directory=dir;
    try{await rememberFolder(dir)}catch{remembered=false}
    notify((result==='exists'?'「英语录音」已存有这条录音，无需重复保存。':'已保存到「英语录音」并核对成功。')+(remembered?'':'下次打开网页可能需要重新选文件夹。'));
   }catch(err){
    if(err.name==='AbortError')notify('已取消保存，仍可回听或下载。');
    else notify('未能确认文件已存好。请检查写入权限和磁盘连接，重新选择文件夹或下载音频。',true);
   }finally{save.disabled=change.disabled=false;update()}
  }
 }
 function mount(host,dialog,lesson){
  const isOpen=()=>!closed&&dialog.open&&host.isConnected;
  let closed=false,busy=false,waiting=false,active=null,timer,previewURL,selected,preview,version=0;
  const button=action('开始录音','mic-toggle',()=>active?stop():start());
  const time=node('span','00:00','voice-time');time.setAttribute('aria-hidden','true');
  const status=node('p','','voice-status');status.setAttribute('role','status');
  const hint=node('p','录 30–60 秒即可。录音只保留在当前浏览器。','voice-hint');
  const head=node('div',null,'voice-controls');head.append(button,time);
  const results=node('div',null,'voice-results');
  const fallback=node('details',null,'voice-help');
  const input=node('input');input.type='file';input.accept='audio/*,.m4a,.wav';input.setAttribute('aria-label','选取练习音频');
  fallback.append(node('summary','无法录音？'),node('p','请用 Safari 或 Chrome 打开链接，并允许麦克风访问。也可以选取语音备忘录中已存好的短录音。'),input);
  host.append(head,hint,status,results,fallback);
  const message=(text,bad=false)=>{status.textContent=text;status.classList.toggle('attention',bad)};
  const pop=()=>{if(preview){preview.pause();preview.removeAttribute('src');preview.load();preview=null}
   if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null}};
  function lock(value){
   busy=value;button.disabled=value&&!active;results.hidden=value;fallback.hidden=value;
   button.classList.toggle('live',!!active);button.textContent=active?'停止录音':waiting?'等待麦克风…':value?'正在保存…':selected?'再录一遍':'开始录音';
   hint.textContent=active?'正在录音，保持此页面打开。最长 3 分钟。':selected?'再录会保留上一遍。':'录 30–60 秒即可。录音只保留在当前浏览器。'
  }
  function display(r){
   pop();selected=r;results.replaceChildren();
   if(!r)return;
   const file=new File([r.bytes],r.name,{type:r.type,lastModified:r.when});
   const label=node('p',(lesson===15?'日会练习':'第 '+lesson+' 课')+' · '+new Date(r.when).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),'voice-label');
   preview=node('audio');preview.controls=true;preview.preload='metadata';preview.setAttribute('aria-label','回听这次录音');
   previewURL=URL.createObjectURL(file);preview.src=previewURL;
   const download=node('a','下载音频','btn');download.href=previewURL;download.download=file.name;
   const controls=node('div',null,'voice-exports');
   const guidance=node('p','','voice-help');
   let shareOK=false;
   try{shareOK=!!(navigator.share&&navigator.canShare?.({files:[file]}))}catch{}
   if(canSave){
    controls.classList.add('voice-folder');
    const current=()=>isOpen()&&selected===r&&controls.isConnected&&!busy;
    folderActions(controls,guidance,file,current,(text,bad)=>{if(current())message(text,bad)});
   }else if(shareOK){
    const share=action('保存到文件 / 分享','primary',async()=>{
     preview?.pause();
     try{
      await navigator.share({files:[file]});
      if(selected===r)message('请在「文件」里确认是否已存好。网页看不到保存位置。')
     }catch(err){
      if(selected===r)message(err.name==='AbortError'?'分享已取消，可以继续回听或下载。':'分享暂不可用，请点「下载音频」。',err.name!=='AbortError')
     }
    });
    controls.append(share)
   }else download.classList.add('primary');
   controls.append(download);
   if(!canSave)guidance.textContent=shareOK?'选「存储到“文件”」，存进 iCloud 云盘里的「英语录音」，保留默认文件名。':'下载后保留默认文件名，存进「英语录音」。用手机时可选 iCloud 云盘里的同名文件夹。';
   const del=action('删除本机这条','plain voice-remove',async()=>{
    if(!confirm('删除当前浏览器里的这条录音？已另存的文件不受影响。'))return;
    lock(true);
    try{
     if(!temporary.has(r.name))await dbRun('readwrite',s=>s.delete(r.name));
     temporary.delete(r.name);display(null);message('已删除本机这条录音。');await restore()
    }catch{message('删除失败，录音仍然保留。',true)}
    finally{lock(false)}
   });
   const top=node('div',null,'row');top.append(label,del);results.append(top,preview,controls,guidance);
   if(r.quiet)results.prepend(node('p','声音很小，先回听确认麦克风是否收到了声音。','attention'))
  }
  async function restore(prefer){
   const v=++version, rows=await historyFor(lesson);
   if(!isOpen()||v!==version)return;
   const r=rows.find(x=>x.name===prefer)||rows[0];display(r);
   if(!r){lock(false);return}
   if(rows.length>1){
    const select=node('select');select.setAttribute('aria-label','切换本课录音');
    for(const [i,x] of rows.entries()){
     const opt=node('option','第 '+(rows.length-i)+' 次 · '+new Date(x.when).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'}));
     opt.value=x.name;select.append(opt)
    }
    select.value=r.name;select.onchange=()=>restore(select.value);results.append(select)
   }
   message(temporary.has(r.name)?'浏览器没能保存。请在离开前先下载这条录音。':'已在浏览器保留。要让早课点评，请另存文件。',temporary.has(r.name));lock(false)
  }
  async function keep(source,when){
   try{
    if(!source.size||source.size>16*1024*1024)throw Error('empty or oversized');
    const r=await encode(source,lesson,when);
    temporary.set(r.name,r);
    try{await dbRun('readwrite',s=>s.add(r));temporary.delete(r.name)}catch{}
    if(isOpen())await restore(r.name);
   }catch{message('没能读取这段声音，请再录一次，或选取小于 16 MB 的音频文件。',true)}
   finally{if(isOpen())lock(false)}
  }
  input.onchange=()=>{
   const f=input.files[0];input.value='';if(!f||busy)return;
   ++version;preview?.pause();lock(true);keep(f,Date.now())
  };
  function release(stream){stream?.getTracks().forEach(t=>t.stop())}
  function stop(){
   const run=active;if(!run)return;
   clearInterval(timer);active=null;lock(true);
   try{if(run.rec.state!=='inactive')run.rec.stop()}finally{release(run.stream)}
  }
  async function start(){
   if(busy)return;
   if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
    fallback.open=true;message('这里不能使用麦克风，请用系统浏览器打开。',true);return
   }
   ++version;waiting=true;lock(true);message('');preview?.pause();time.textContent='00:00';
   let stream;
   try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
    if(!isOpen()||!waiting||document.hidden){release(stream);return}
    const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported?.(t));
    let rec;
    try{rec=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream)}
    catch{rec=new MediaRecorder(stream)}
    const chunks=[],when=Date.now(),began=performance.now();
    rec.ondataavailable=evt=>{if(evt.data?.size)chunks.push(evt.data)};
    rec.onstop=()=>{
     if(active?.rec===rec){active=null;clearInterval(timer);release(stream);lock(true)}
     keep(new Blob(chunks,{type:chunks[0]?.type||rec.mimeType||mime}),when)
    };
    rec.onerror=()=>{if(active?.rec===rec)stop();message('录音中断，请回听检查。',true)};
    stream.getAudioTracks()[0].onended=()=>{if(active?.rec===rec)stop()};
    rec.start();active={rec,stream};waiting=false;lock(true);
    timer=setInterval(()=>{
     const elapsed=Math.floor((performance.now()-began)/1000);
     time.textContent=clock(elapsed);if(elapsed>=180)stop()
    },250)
   }catch(error){
    release(stream);waiting=false;lock(false);
    message(error.name==='NotAllowedError'?'未获得麦克风权限。请在浏览器的网站设置中允许麦克风，然后再试。':'麦克风不可用，请检查设备或关闭占用麦克风的通话。',true);
    fallback.open=true
   }
  }
  function suspend(){
   if(waiting){waiting=false;lock(false);message('已取消录音，请重新开始。')}
   if(active)stop()
  }
  function visibility(){if(document.hidden)suspend()}
  function leave(){
   closed=true;suspend();pop();document.removeEventListener('visibilitychange',visibility);
   window.removeEventListener('pagehide',suspend);dialog.removeEventListener('cancel',guard);
   document.getElementById('closeSheet').removeEventListener('click',guard,true)
  }
  function guard(event){
   if(active||busy&&!waiting){
    event.preventDefault();event.stopImmediatePropagation();stop()
   }
  }
  document.getElementById('closeSheet').addEventListener('click',guard,true);
  dialog.addEventListener('cancel',guard);dialog.addEventListener('close',leave,{once:true});
  window.addEventListener('pagehide',suspend);document.addEventListener('visibilitychange',visibility);
  restore()
 }
 return {mount}
})();
