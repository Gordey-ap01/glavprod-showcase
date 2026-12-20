// Главпрод · Интерактивная презентация · Gordey_ap01
'use strict';
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motion = one('#motion');
const hero = one('.hero');
const viewer = one('dialog');
const video = one('video');
const zoom = one('.zoom');
const tabs = all('.tabs a');
const screen = one('.screen img');
const steps = {
  overview:[one('h3').textContent, one('.explain p').textContent, screen.alt],
  site:['Страница с формой заявки',
    'На сайте «Пены» уже есть описание услуги, часы работы и кнопка «Оставить заявку». Владелец проверяет страницу, добавляет свои контакты и скачивает сайт для размещения.',
    'Предпросмотр сайта выездной химчистки'],
  maps:['Три карточки для карт',
    'Главпрод готовит тексты для Яндекс Бизнеса, 2ГИС и Google. «Пена» выезжает к клиентам, поэтому в карточках указана территория обслуживания. Перед отправкой владелец проверяет адрес и требования площадки.',
    'Черновики карточек для геосервисов'],
  social:['Восемь заготовок профилей',
    'Описание услуги превращается в короткие тексты для разных площадок. Для каждого профиля есть подсказки, а для оформления — аватар и обложка. Права на аккаунты подтверждает владелец.',
    'Аватар, обложка и текст профиля для VK'],
  content:['О чём рассказать клиентам',
    'Контент-завод предлагает темы на неделю и черновики постов. Например, можно объяснить, как сфотографировать пятно и какие размеры дивана сообщить для оценки стоимости.',
    'План продвижения с тремя предложениями для клиентов'],
  posts:['Один пост для нескольких площадок',
    'Владелец выбирает черновик, проверяет условия публикации и копирует текст в нужные профили. В этой версии публикацию завершает человек.',
    'Кросспостинг с выбором черновика и проверкой публикации'],
  crm:['Вопрос из MAX становится заявкой',
    '«Можно после обеда?» Сообщение тестовому боту MAX появляется в пробной CRM. Сотрудник видит источник обращения и срок первого ответа. Теперь можно согласовать время выезда.',
    'Пробная CRM с новым обращением из MAX'],
  booking:['Визит назначен на 14:00',
    'Анна приедет к клиенту с 14:00 до 15:00. В карточке остались сообщение и история записи. Для календаря можно скачать файл с напоминанием за 15 минут. В демонстрации сообщения никому не отправляются.',
    'Запись на выезд к клиенту и история заявки']
};
let index = 0;
let manualPause = false;
let moving = !reduced.matches;
const behavior = () => moving ? 'smooth' : 'instant';
function select(i) {
  index = (i + tabs.length) % tabs.length;
  const tab = tabs[index];
  const id = tab.hash.slice(1);
  const [title, body, alt] = steps[id];
  tabs.forEach(link=>link.removeAttribute('aria-current'));
  tab.setAttribute('aria-current','step');
  const list = tab.parentElement;
  list.scrollTo({left:tab.offsetLeft-(list.clientWidth-tab.offsetWidth)/2,behavior:behavior()});
  one('.count').textContent = '0'+(index+1)+' / 0'+tabs.length;
  one('h3').textContent = title;
  one('.explain p').textContent = body;
  screen.alt = alt;
  screen.src = id+'.jpg';
}
function navigate(hash,flight=false) {
  if(hash==='#contacts') {
    one('#contacts').scrollIntoView({behavior:behavior()});
    one('#contacts .contact a').focus({preventScroll:true});
    return;
  }
  if(hash==='#map' || !hash) {
    hero.scrollIntoView({behavior:behavior()});
    one('.core').focus({preventScroll:true});
    return;
  }
  const i = tabs.findIndex(t=>t.hash===hash);
  if(i<0 && hash!=='#tour') return;
  select(Math.max(0,i));
  const top = one(hash==='#tour'?'#tour':'.tabs');
  top.scrollIntoView({behavior:flight?'instant':behavior(),block:'start'});
  tabs[index].focus({preventScroll:true});
}
function route(hash,replace=false,flight=false) {
  if(hash!==location.hash) history[replace?'replaceState':'pushState'](null,'',hash);
  navigate(hash,flight);
}
function fly(source) {
  if(!moving || !source || !source.animate) return false;
  const layer=document.createElement('div');
  layer.className='arrival';
  layer.setAttribute('aria-hidden','true');
  const art=source.cloneNode(false);
  const {left,top,width,height}=source.getBoundingClientRect();
  Object.assign(art.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px',
    backgroundPosition:getComputedStyle(source).backgroundPosition});
  layer.append(art);
  document.body.append(layer);
  const dx=(innerWidth-width)/2-left,dy=(innerHeight-height)/2-top;
  const duration=740;
  art.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale(5.5)'}],
    {duration,fill:'both',easing:'cubic-bezier(.36,.02,.4,1)'});
  const entry=layer.animate([{opacity:1},{offset:.37,opacity:1},{opacity:0}],{duration});
  entry.onfinish=entry.oncancel=()=>layer.remove();
  return true;
}
all('a[href^="#"]').forEach(link=>link.addEventListener('click',e=>{
  if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button!==0) return;
  e.preventDefault();
  route(link.hash,link.closest('.tabs')!==null,fly(link.querySelector('.planet i')));
}));
function page(delta) {
  select(index+delta);
  history.replaceState(null,'',tabs[index].hash);
}
one('#next').onclick=()=>page(1);
one('#prev').onclick=()=>page(-1);
one('.tour').addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
  e.preventDefault();
  page(e.key==='ArrowRight'?1:-1);
  if(e.target.closest('.tabs')) tabs[index].focus({preventScroll:true});
});
window.addEventListener('popstate',()=>navigate(location.hash));
if(location.hash) navigate(location.hash);

function openMedia(play) {
  video.hidden = !play;
  zoom.hidden = play;
  if(!play) {
    const img = zoom.querySelector('img');
    img.src=screen.src;
    img.alt=screen.alt;
  }
  viewer.showModal();
  zoom.scrollLeft = 0;
  animate();
  if(play) video.play().catch(()=>{ /* Остаются доступными штатные кнопки видео. */ });
}
all('[data-play]').forEach(button=>button.onclick=()=>openMedia(true));
one('.screen').onclick=()=>openMedia(false);
viewer.onclick=e=>{ if(e.target===viewer) viewer.close(); };
viewer.onclose=()=>{video.pause();animate();};

// Звёзды движутся в глубину. Ближайшая иллюстрация тянется за указателем.
const canvas = one('canvas');
const ctx = canvas.getContext('2d');
const planets = all('.planet').map(el=>({el,art:el.querySelector('i'),x:0,y:0}));
const space = one('.space');
let w,h,stars,frame,last,inView=true;
let pointer, speedX=0,speedY=0;
function star(z) {
  return {x:Math.random()-.5,y:Math.random()-.5,z,blue:Math.random()>.7};
}
function resize() {
  w=hero.clientWidth;
  h=hero.clientHeight;
  const dpr=Math.min(devicePixelRatio,1.6);
  canvas.width=Math.round(w*dpr);
  canvas.height=Math.round(h*dpr);
  ctx?.setTransform(dpr,0,0,dpr,0,0);
  stars=Array.from({length:Math.min(1150,Math.round(w*h/1250))},()=>star(Math.random()));
  for(const p of planets) {
    p.cx=p.el.offsetLeft;
    p.cy=p.el.offsetTop;
  }
  paint(0,0);
}
function paint(dt,t) {
  const damp = 1-Math.exp(-dt*5);
  speedX*=1-damp;
  speedY*=1-damp;
  ctx?.clearRect(0,0,w,h);
  if(ctx) for(let i=0;i<stars.length;i++) {
    let a=stars[i];
    a.z-=dt*.045;
    a.x-=speedX*dt/w;
    a.y-=speedY*dt/h;
    if(a.z<0||Math.abs(a.x)>.68||Math.abs(a.y)>.68) stars[i]=a=star(1);
    const k=1.36-a.z;
    const x=w*(.5+a.x*k*1.6), y=h*(.5+a.y*k*1.6);
    const radius=.3+.85*k;
    ctx.globalAlpha=Math.min(.94,Math.max(0,Math.min(a.z,1-a.z)*5)*k*.69);
    ctx.strokeStyle=a.blue?'#86baff':'#f6fcff';
    ctx.lineWidth=radius;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x+.65+a.x*k*1.7-speedX*k*.026,y+.65+a.y*k*1.7-speedY*k*.026);
    ctx.stroke();
  }
  const reach=space.offsetWidth*.32;
  let nearest=reach, target;
  if(pointer) for(const p of planets) {
    const distance=Math.hypot(p.cx-pointer.x,p.cy-pointer.y);
    if(distance<nearest) {nearest=distance;target=p;}
  }
  planets.forEach((p,i)=>{
    const pull=p===target ? .46*(1-nearest/reach)**2 : 0;
    const x=Math.cos(t*.0008+i*2)*3+(pointer?pointer.x-p.cx:0)*pull;
    const y=Math.sin(t*.001+i*1.7)*(4+i)+(pointer?pointer.y-p.cy:0)*pull;
    p.x+=(x-p.x)*damp*1.45;
    p.y+=(y-p.y)*damp*1.45;
    p.art.style.setProperty('--x',p.x.toFixed(2)+'px');
    p.art.style.setProperty('--y',p.y.toFixed(2)+'px');
  });
}
function tick(t) {
  paint(Math.min(.05,(t-last)/1000),t);
  last=t;
  frame=requestAnimationFrame(tick);
}
function animate() {
  cancelAnimationFrame(frame);
  if(moving&&inView&&!document.hidden&&!viewer.open) {
    last=performance.now();
    frame=requestAnimationFrame(tick);
  }
}
function updateMotion() {
  moving=!manualPause && !reduced.matches;
  motion.disabled=reduced.matches;
  motion.title=reduced.matches?'Движение отключено в системе':moving?'Остановить движение':'Включить движение';
  motion.setAttribute('aria-label',motion.title);
  motion.querySelector('use').setAttribute('href',moving?'#stop':'#play');
  document.body.classList.toggle('paused',!moving);
  if(!moving) {
    one('.arrival')?.remove();
    pointer=null;
    speedX=speedY=0;
    for(const p of planets) {p.x=p.y=0;}
    paint(0,0);
  }
  animate();
}
hero.onpointermove=e=>{
  if(!moving||e.pointerType==='touch')return;
  const r=space.getBoundingClientRect();
  const x=e.clientX-r.left,y=e.clientY-r.top;
  const limit=n=>Math.min(425,Math.max(-425,n));
  if(pointer) {
    speedX=limit(speedX*.68+(x-pointer.x)*4);
    speedY=limit(speedY*.68+(y-pointer.y)*4);
  }
  pointer={x,y};
};
hero.onpointerleave=()=>{pointer=null;};
window.addEventListener('scroll',()=>{pointer=null;},{passive:true});
motion.onclick=()=>{ manualPause=!manualPause; updateMotion(); };
reduced.addEventListener('change',updateMotion);
document.addEventListener('visibilitychange',animate);
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;animate();}).observe(hero);
new ResizeObserver(resize).observe(hero);
resize();
updateMotion();
