// Origem do visitante: guarda o último site externo (Google, ChatGPT, Instagram...) e a página de entrada
(function(){try{
var K='tato_ft',r=document.referrer||'',q=new URLSearchParams(location.search),o=JSON.parse(localStorage.getItem(K)||'null');
var ext=r&&!/(^|\/\/)([a-z0-9-]+\.)*tatodata\.com/i.test(r)&&!/vercel\.app/i.test(r);
var src=q.get('utm_source')||'';
if(!o||ext||src){localStorage.setItem(K,JSON.stringify({ref:ext?r.slice(0,120):(o&&o.ref)||'',land:(location.pathname+(src?'?utm_source='+src:'')).slice(0,80),src:src||(o&&o.src)||'',ts:Date.now()}))}
}catch(e){}})();
