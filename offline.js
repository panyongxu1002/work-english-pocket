'use strict';
(()=>{
  const status=document.querySelector('#offline-state');
  if(!status)return;
  if(!('serviceWorker' in navigator)){
    status.textContent='此浏览器需联网练习';
    return;
  }
  let ready=false;
  function paint(){
    status.textContent=ready?(navigator.onLine?'已支持离线练习':'离线练习中'):
      (navigator.onLine?'正在保存离线课程…':'请联网完成首次加载');
  }
  paint();
  window.addEventListener('online',paint);
  window.addEventListener('offline',paint);
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(async reg=>{
    const worker=reg.installing;
    const failed=()=>{if(!ready)status.textContent='可在线练习，离线课程尚未存好。请联网刷新。'};
    if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='redundant')failed()});
    await navigator.serviceWorker.ready;
    const controller=navigator.serviceWorker.controller;
    const check=()=>{
      const ch=new MessageChannel();
      ch.port1.onmessage=event=>{ready=event.data===true;ready?paint():failed();ch.port1.close()};
      navigator.serviceWorker.controller?.postMessage('check', [ch.port2]);
    };
    navigator.serviceWorker.addEventListener('controllerchange',check);
    if(controller)check();
  }).catch(()=>{status.textContent='可在线练习，浏览器未启用离线保存。'});
})();
