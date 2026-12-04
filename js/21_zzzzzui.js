/* ---------- UI layer: status colours, collapsible sidebar, tooltips, quick actions, sparklines, chart tooltips ---------- */
// semantic status colours (always shown with a text label)
Object.assign(BC,{Pending:'w',Confirmed:'u',Processing:'i',Shipped:'c',Delivered:'g',Cancelled:'p',Returned:'o',Refunded:'o',Paid:'g',Unpaid:'w'});

// desktop sidebar collapse (remembered per browser)
const SBK='sd_sbc';
try{if(localStorage.getItem(SBK)=='1')document.body.classList.add('sbc')}catch(e){}
$('#crumb').insertAdjacentHTML('beforebegin',`<button class="btn ic sbt" data-a="sbToggle" aria-label="Collapse sidebar"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/></svg></button>`);
const sbSync=()=>{const c=document.body.classList.contains('sbc'),b=$('.sbt');if(b)b.setAttribute('aria-label',c?'Expand sidebar':'Collapse sidebar')};sbSync();
A.sbToggle=()=>{const on=document.body.classList.toggle('sbc');try{localStorage.setItem(SBK,on?'1':'0')}catch(e){}sbSync();hideTip()};

// tooltips: sidebar items when the sidebar is a rail, and icon-only buttons
const tipEl=document.createElement('div');tipEl.id='tip';tipEl.setAttribute('role','tooltip');document.body.appendChild(tipEl);
const hideTip=()=>tipEl.classList.remove('on');
const railMode=()=>innerWidth>640&&!$('#side').classList.contains('open')&&(innerWidth<1100||document.body.classList.contains('sbc'));
document.addEventListener('pointerover',e=>{if(e.pointerType=='touch')return;
  const t=e.target.closest('#side .nav a[data-tip],#side .earn,.btn.ic[aria-label],.sbt');if(!t){hideTip();return}
  const inSide=!!t.closest('#side');if(inSide&&!railMode()){hideTip();return}
  tipEl.textContent=inSide?(t.dataset.tip||'Balance '+($('#earnT')||{}).textContent):t.getAttribute('aria-label');
  const r=t.getBoundingClientRect();tipEl.classList.add('on');const w=tipEl.offsetWidth,h=tipEl.offsetHeight;
  if(inSide){tipEl.style.left=(r.right+10)+'px';tipEl.style.top=(r.top+r.height/2-h/2)+'px'}
  else{tipEl.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tipEl.style.top=(r.bottom+8)+'px'}});
document.addEventListener('pointerdown',hideTip);addEventListener('scroll',hideTip,true);

// navigation: tooltips instead of native titles, clearer balance label
const _renderNav=renderNav;
renderNav=function(){_renderNav();$$('#nav a[title]').forEach(a=>{a.dataset.tip=a.title;a.removeAttribute('title')});const l=$('#earnc .sub');if(l&&l.textContent!='Available balance')l.textContent='Available balance'};

// brand colour in chart markup
const brandify=h=>h.replaceAll('#4f46e5','#2563eb');

// dashboard: welcome quick actions + KPI sparklines from the real order data
const _vDash=V.dashboard;
V.dashboard=()=>{const qa=[can('orders')&&'<button class="btn pri" data-a="newOrder">+ Create order</button>',can('products')&&'<button class="btn" data-a="newProduct">Add product</button>',can('pos')&&'<button class="btn" data-a="go" data-v="pos">Open POS</button>',can('orders')&&'<button class="btn" data-a="go" data-v="orders">View orders</button>',can('deliveries')&&'<button class="btn" data-a="go" data-v="deliveries">Track deliveries</button>'].filter(Boolean).join('');
  return brandify(_vDash()).replace(/<\/p><\/div>(<div class="rb)/,`</p>${qa?`<div class="qa">${qa}</div>`:''}</div>$1`)};
function sparkSeries(){const r=rangeOf(),days=Math.round((sod(r[1])-sod(r[0]))/864e5)+1,hourly=days<=1,n=hourly?(sod(r[0])-sod(today)==0?new Date().getHours()+1:24):days;
  const idx=d=>hourly?d.getHours():Math.floor((sod(d)-sod(r[0]))/864e5+.01),z=()=>Array(n).fill(0),S={rev:z(),ord:z(),lv:z(),gp:z(),nc:z()};
  orders.forEach(o=>{if(!inR(o.date,r))return;const i=idx(o.date);if(i<0||i>=n)return;S.ord[i]++;if(o.status!='Cancelled'){S.rev[i]+=o.total;S.lv[i]++}if(o.status=='Delivered')S.gp[i]+=margin(o)-feeOf(o)});
  customers.forEach(c=>{if(inR(c.joined,r)){const i=idx(c.joined);if(i>=0&&i<n)S.nc[i]++}});
  return [S.rev,S.ord,S.gp,S.rev.map((v,i)=>S.lv[i]?v/S.lv[i]:null),S.nc]}
function sparkSVG(a){const pts=a.map((v,i)=>[i,v]).filter(p=>p[1]!=null);if(pts.length<2)return '';const mn=Math.min(...pts.map(p=>p[1])),mx=Math.max(...pts.map(p=>p[1])),span=mx-mn||1,W=100,H=28,X=i=>i/(a.length-1)*W,Y=v=>H-2-(v-mn)/span*(H-4);
  const line=pts.map(p=>X(p[0]).toFixed(2)+','+Y(p[1]).toFixed(2)).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polygon points="${X(pts[0][0])},${H} ${line} ${X(pts[pts.length-1][0])},${H}" fill="#2563eb" opacity=".08"/><polyline points="${line}" fill="none" stroke="#2563eb" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
const _afDash=AF.dashboard;
AF.dashboard=()=>{_afDash();if(!can('reports'))return;const s=sparkSeries(),cards=$$('#main .kpis .kpi');s.forEach((a,i)=>{const c=cards[i];if(!c||c.querySelector('.kspark'))return;const g=sparkSVG(a);if(g)c.insertAdjacentHTML('beforeend',`<div class="kspark" title="Daily trend in this range">${g}</div>`)})};

// analytics: brand colour
const _vAn=V.analytics;V.analytics=()=>brandify(_vAn());

// chart hover tooltips that follow the pointer
function chartTip(svgSel,textSel,idle){const s=$(svgSel);if(!s||s._tip)return;s._tip=1;const fig=s.parentElement,t=document.createElement('div');t.className='ctip';fig.appendChild(t);
  s.addEventListener('pointermove',e=>requestAnimationFrame(()=>{const txt=($(textSel)||{}).textContent||'';if(!txt||txt.startsWith(idle)){t.classList.remove('on');return}const fr=fig.getBoundingClientRect();t.textContent=txt;t.classList.add('on');const w=t.offsetWidth;let x=e.clientX-fr.left;x=Math.max(w/2+4,Math.min(fr.width-w/2-4,x));t.style.left=x+'px';t.style.top=Math.max(t.offsetHeight+6,e.clientY-fr.top-12)+'px'}));
  s.addEventListener('pointerleave',()=>t.classList.remove('on'))}
const _drawRev=drawRev;drawRev=function(){_drawRev();chartTip('#rev','#revtip',rangeLabel(rangeOf()))};
const _drawAn=drawAn;drawAn=function(){_drawAn();chartTip('#anc','#antip','Hover the chart')};

// POS: compact low-stock / sold-out indicators on product cards
const _lPos=L.pos;L.pos=()=>{_lPos();$$('#pgrid .pc').forEach(b=>{const p=prod(+b.dataset.v),s=b.querySelector('.row .sub');if(!s)return;if(!p.stock)s.classList.add('outst');else if(p.stock<store.lowAt)s.classList.add('lowst')})};
