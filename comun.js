const lupa=document.getElementById('lupa');
document.addEventListener('click',e=>{const i=e.target.closest('[data-zoom]'); if(i){lupa.querySelector('img').src=i.src;lupa.classList.add('on');}else if(e.target.closest('#lupa'))lupa.classList.remove('on');});
addEventListener('keydown',e=>{if(e.key==='Escape')lupa.classList.remove('on')});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ya');io.unobserve(e.target);
  e.target.querySelectorAll('.barras i').forEach(b=>b.style.height=b.dataset.h+'%');}}),{threshold:.08});
document.querySelectorAll('.ver').forEach(x=>io.observe(x));
const $=id=>document.getElementById(id), TRM=3445.69;
const mm=v=>'$'+Math.round(v).toLocaleString('es-CO')+' M';
const usd=v=>'USD '+(v/TRM).toLocaleString('es-CO',{maximumFractionDigits:2,minimumFractionDigits:2})+' M';
const pct=v=>v.toLocaleString('es-CO',{maximumFractionDigits:1})+'%';
function sim(ids,f){const go=()=>f(Object.fromEntries(ids.map(i=>[i,+$(i).value])));ids.forEach(i=>$(i).addEventListener('input',go));go();}
if($('s-occ')) sim(['s-occ','s-adr','s-mar'],v=>{
  const occ=v['s-occ'],adr=v['s-adr'],mar=v['s-mar'];
  const ing=65*365*occ/100*adr*1000/1e6, util=ing*mar/100;
  $('o-occ').value=occ+'%'; $('o-adr').value='$'+adr+'.000'; $('o-mar').value=mar+'%';
  $('r-ing').textContent=mm(ing); $('r-ingu').textContent=usd(ing);
  $('r-util').textContent=mm(util); $('r-utilu').textContent=usd(util);
  $('r-bruta').textContent=pct(ing/18000*100); $('r-neta').textContent=pct(util/18000*100);
  $('r-5').textContent=mm(util*5); $('r-5u').textContent=usd(util*5)+' sin contar valorización';
});
if($('a-x')) sim(['a-x','a-hab','a-occ','a-adr','a-mar'],v=>{
  const x=v['a-x']/100, ing=v['a-hab']*365*v['a-occ']/100*v['a-adr']*1000/1e6, util=ing*v['a-mar']/100;
  const caja=(1-x)*30000-12000;
  $('o-x').value=v['a-x']+'%'; $('o-hab').value=v['a-hab']; $('o-aocc').value=v['a-occ']+'%'; $('o-aadr').value='$'+v['a-adr']+'.000'; $('o-amar').value=v['a-mar']+'%';
  $('a-caja').textContent=mm(caja); $('a-cajau').textContent=usd(caja);
  $('a-part').textContent=mm(30000*x); $('a-partu').textContent=usd(30000*x)+' a valor de entrada';
  $('a-div').textContent=mm(util*x); $('a-divu').textContent=usd(util*x)+' al año, si se reparte todo';
  $('a-inv').textContent=mm((1-x)*30000); $('a-invu').textContent=usd((1-x)*30000)+' por el '+(100-v['a-x'])+'%';
  $('a-ing').textContent=mm(ing); $('a-ingu').textContent=usd(ing);
  $('a-util').textContent=mm(util); $('a-utilu').textContent=pct(util/30000*100)+' anual sobre el proyecto';
});
const us=[...document.querySelectorAll('.unidad')];
if(us.length){ let u=us[2], n=1;
  const pinta=()=>{ us.forEach(x=>x.classList.toggle('on',x===u));
    const precio=+u.dataset.p*n, bruto=precio*2500/22000, neto=bruto*(+$('c-ing').value)/100*(+$('c-net').value)/100;
    $('o-ing').value=$('c-ing').value+'%'; $('o-net').value=$('c-net').value+'%'; $('o-n').value=n;
    $('c-tipo').textContent=n+' × '+u.dataset.n; $('c-precio').textContent=mm(precio); $('c-preciou').textContent=usd(precio);
    $('c-bruto').textContent=mm(bruto*(+$('c-ing').value)/100); $('c-neto').textContent=mm(neto);
    $('c-mes').textContent='$'+(neto/12).toLocaleString('es-CO',{maximumFractionDigits:1})+' M';
    $('c-rent').textContent=pct(neto/precio*100); };
  us.forEach(x=>x.onclick=()=>{u=x;n=Math.min(n,+x.dataset.q);$('c-n').max=x.dataset.q;$('c-n').value=n;pinta()});
  $('c-n').oninput=()=>{n=+$('c-n').value;pinta()}; $('c-ing').oninput=$('c-net').oninput=pinta; $('c-n').max=u.dataset.q; pinta();
}
document.querySelectorAll('[data-copiar]').forEach(b=>b.onclick=async()=>{const url=location.href.split('#')[0];
  if(navigator.share){try{await navigator.share({title:document.title,url});return}catch(e){if(e.name==='AbortError')return}}
  await navigator.clipboard.writeText(url);b.textContent='Enlace copiado';});
