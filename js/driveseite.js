// Hierher schickt Google nach der Freigabe zurück (drive.html). Diese Seite reicht den einmaligen Code nur an Globum weiter, siehe drive.js
(()=>{const q=new URLSearchParams(location.search),s=q.get('state')||'',en=!/^de/i.test(navigator.language),z=document.getElementById('z'),t=document.getElementById('t'),x=new URLSearchParams({state:s,...(q.get('code')?{code:q.get('code')}:{fehler:'1'})}).toString();history.replaceState(null,'','drive.html');if(en)z.textContent='Back to Globum';
  if(!/^[\w-]{10,60}\.[aw]$/.test(s)){t.textContent=en?'Nothing to do here.':'Hier gibt es nichts zu tun.';z.hidden=false;return}
  if(s.endsWith('.a')){t.textContent=en?'Almost done. Go back to the app.':'Fast geschafft. Geh zurück in die App.';z.href='globum://drive?'+x;z.hidden=false;location.href=z.href;return}
  sessionStorage.setItem('globum.drivezurueck',x);location.replace('./')})();
