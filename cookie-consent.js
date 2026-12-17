(() => {
 const key='bim-cookie-consent-v1',notice=document.querySelector('#cookie-notice');
 if(!notice)return;
 let returnFocus=null;
 function read(){
  try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&['accepted','necessary'].includes(saved.choice)&&saved.expires>Date.now())return saved.choice;}catch{}
  const value=document.cookie.split('; ').find(row=>row.startsWith(key+'='))?.slice(key.length+1);
  return ['accepted','necessary'].includes(value)?value:null;
 }
 function save(choice){
  const expires=Date.now()+180*24*60*60*1000;
  try{localStorage.setItem(key,JSON.stringify({choice,expires}));}catch{}
  document.cookie=key+'='+choice+'; Max-Age=15552000; Path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
  notice.hidden=true;
  document.dispatchEvent(new CustomEvent('bim:cookie-consent',{detail:{choice,necessary:true,analytics:false,advertising:false}}));
  returnFocus?.focus();returnFocus=null;
 }
 notice.querySelectorAll('[data-cookie-choice]').forEach(button=>button.addEventListener('click',()=>save(button.dataset.cookieChoice)));
 document.querySelectorAll('[data-cookie-settings]').forEach(button=>button.addEventListener('click',()=>{returnFocus=button;notice.hidden=false;notice.querySelector('button').focus();}));
 notice.hidden=Boolean(read());
 window.addEventListener('storage',event=>{if(event.key===key)notice.hidden=Boolean(read());});
})();
