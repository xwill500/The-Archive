// Keep the original IndexedDB untouched during the automatic online launch.
export const CONNECTED='https://the-archive-private-gateway.chirpymast2.chatgpt.site/archive/';
export function launchTarget(href,online=true){const url=new URL(href);return online&&url.searchParams.get('local')!=='1'?CONNECTED:null}
if(typeof window!=='undefined'){
 const destination=launchTarget(location.href,navigator.onLine!==false);
 if(destination){
  document.querySelector('#boot')?.remove();
  const app=document.querySelector('#app');
  app.innerHTML='<main class="main" style="max-width:440px;margin:18vh auto;padding:24px"><div class="wordmark">THE ARCHIVE</div><p class="muted">Opening connected Archive…</p><a class="action" href="'+CONNECTED+'">Open connected Archive</a><p><a class="menu-action" href="./?local=1">Open original local Archive</a></p></main>';
  app.setAttribute('aria-busy','false');
  location.replace(destination);
 }else await import('./app.js?v=032');
}
