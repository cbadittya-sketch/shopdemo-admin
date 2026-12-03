/* ---------- dashboard ---------- */
let ro=null,series=null;
const greet=()=>{const h=new Date().getHours();return h<5?'Working late':h<12?'Good morning':h<17?'Good afternoon':h<22?'Good evening':'Working late'};
function buildSeries(r,os){
  const days=Math.round((sod(r[1])-sod(r[0]))/864e5)+1,hourly=days<=1,n=hourly?24:days,b=Array.from({length:n},(_,i)=>({rev:0,ord:0,lab:hourly?String(i).padStart(2,'0')+':00':fd(new Date(sod(r[0]).getTime()+i*864e5+43200000))}));
  os.forEach(o=>{const i=hourly?o.date.getHours():Math.floor((sod(o.date)-sod(r[0]))/864e5+.01);if(b[i]){b[i].ord++;if(o.status!='Cancelled')b[i].rev+=o.total}});
  if(hourly){const h=new Date().getHours();if(sod(r[0])-sod(today)==0)b.length=h+1}
  b.partial=r[1]>=today;if(b.partial&&!hourly)b[b.length-1].lab='Today so far';
  return b;
}
const catRev=os=>CATS.map((c,i)=>[c[0],sum(live(os).flatMap(o=>o.items).filter(x=>prod(x.pid).cat==i).map(x=>x.qty*x.price))]);
V.dashboard=()=>{
  const r=rangeOf(),p=prevR(r),os=orders.filter(o=>inR(o.date,r)),ps=orders.filter(o=>inR(o.date,p)),lv=live(os),lp=live(ps);
  const rev=sum(lv.map(o=>o.total)),prv=sum(lp.map(o=>o.total)),earn=earned(os),pearn=earned(ps),etot=earn+expected(os),ptot=pearn+expected(ps);
  const nc=customers.filter(c=>inR(c.joined,r)).length,pnc=customers.filter(c=>inR(c.joined,p)).length;
  const dl=os.filter(o=>['Delivered','Returned'].includes(o.status)),rr_=dl.length?os.filter(o=>o.status=='Returned').length/dl.length*100:0;
  const pdl=ps.filter(o=>['Delivered','Returned'].includes(o.status)),prr=pdl.length?ps.filter(o=>o.status=='Returned').length/pdl.length*100:0;
  const cr=catRev(os).sort((a,b)=>b[1]-a[1]),dd=prv?(rev-prv)/prv*100:0;
  const cbn=cr[0][0];const insight=!os.length?`No orders yet ${rangeName()}.`:RG.key=='all'||RG.key=='3m'||!prv?`${tk(rev)} in sales ${rangeName()}. ${cr[0][0]} brought in the most.`:`Sales are ${dd>=0?'up':'down'} ${Math.abs(dd).toFixed(1)}% on the previous period. ${cr[0][0]} brought in the most.`;
  const st=ST.map(s=>[s,os.filter(o=>o.status==s).length]),mx=Math.max(...st.map(x=>x[1]),1);
  const agg={};lv.forEach(o=>o.items.forEach(i=>{agg[i.pid]=agg[i.pid]||{q:0,v:0};agg[i.pid].q+=i.qty;agg[i.pid].v+=i.qty*i.price}));
  const top=Object.entries(agg).sort((a,b)=>b[1].v-a[1].v).slice(0,5),low=products.filter(x=>x.stock<store.lowAt).slice(0,4);
  const tasks=[[orders.filter(o=>o.status=='Pending').length,'orders waiting for confirmation','orders','Pending'],[orders.filter(o=>o.status=='Confirmed').length,'confirmed orders to pack','orders','Confirmed'],[REG.cod?orders.filter(o=>isCOD(o.pay)&&['Pending','Confirmed'].includes(o.status)&&(riskOf(cust(o.cid))||{}).lvl=='High').length:0,'high-risk COD orders to check','orders','risk:High'],[orders.filter(o=>o.adv&&o.adv.st=='Requested'&&!inactiveSt(o.status)).length,'orders waiting for an advance payment','orders','risk:Adv'],[orders.filter(o=>o.status=='Shipped'&&/failed/.test(trkState(o))).length,'failed delivery attempts to follow up','deliveries','dv:Failed attempts'],[returns.filter(x=>x.status=='Requested').length,'return requests to review','returns'],[reviews.filter(x=>x.status=='Pending').length,'reviews awaiting approval','reviews'],[products.filter(x=>x.stock<store.lowAt).length,'products low or out of stock','inventory']].filter(t=>t[0]&&can(t[2]));
  const money=can('reports');
  series=buildSeries(r,os);
  return `<div class="ph"><div><h1>${greet()}, ${esc(me.name.split(' ')[0])}</h1><p>${money?esc(insight):'Here is what needs doing today.'}</p></div>${rangeBar()}</div>`
  +(money?kpis([['Sales',tk(rev),delta(rev,prv)],['Orders',os.length.toLocaleString(),delta(os.length,ps.length)],['Gross profit',tk(earn),delta(etot,ptot)+expLine(os)],['Average order value',tk(lv.length?rev/lv.length:0),delta(lv.length?rev/lv.length:0,lp.length?prv/lp.length:0)],['New customers',nc.toLocaleString(),delta(nc,pnc)],['Return rate',rr_.toFixed(1)+'%',delta(rr_,prr,1)]])
   :kpis([['Orders in range',os.length.toLocaleString()],['Waiting to confirm',orders.filter(o=>o.status=='Pending').length],['To ship',orders.filter(o=>['Confirmed','Processing'].includes(o.status)).length],['Low stock',products.filter(x=>x.stock<store.lowAt).length]]))
  +`<div class="g2">${money?`<section class="card fx"><div class="ch"><div><h2>Sales & orders trend</h2><div class="sub" id="revtip">${rangeLabel(r)} · ${'hover the chart for daily figures'}</div></div><div class="row sub" style="gap:12px"><span><i class="lg" style="background:#4f46e5"></i>Sales</span><span><i class="lg" style="background:#c9d6ec"></i>Orders</span></div></div><div class="fig"><svg id="rev" role="img" aria-label="Sales and orders chart"></svg></div></section>`:''}
  <section class="card"><h2>Order status</h2><p class="sub">${os.length.toLocaleString()} ${'orders'} · ${rangeLabel(r)}</p>${st.map(s=>`<div class="bar"><span>${s[0]}</span><span class="t"><i style="width:${s[1]/mx*100}%"></i></span><span class="num">${s[1].toLocaleString()}</span></div>`).join('')}<p class="sub" style="margin-top:6px">${'Completion rate'} ${os.length?Math.round(os.filter(o=>o.status=='Delivered').length/os.length*100):0}%</p>
  <h2 style="margin-top:20px">Needs your attention</h2>${tasks.map(t=>`<button class="todo" data-a="todo" data-v="${t[2]}|${t[3]||''}"><span><b>${t[0]}</b> <span>${t[1]}</span></span><span>→</span></button>`).join('')||'<p class="sub">All clear.</p>'}</section></div>
  <div class="g2">${can('orders')?`<section class="card"><div class="ch"><h2>Recent orders</h2><button class="btn sm" data-a="go" data-v="orders">View all</button></div><div class="scroll"><table><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th class="num">Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>${orders.slice(0,7).map(o=>oRow(o)).join('')}</tbody></table></div></section>`:''}
  <section class="card"><h2>Top products</h2><p class="sub">${'By sales, '+rangeName()}</p>${top.map(([id,a])=>{const x=prod(+id);return `<div class="li">${thumb(x)}<div style="flex:1"><div>${esc(x.name)}</div><div class="sub">${a.q} ${'sold'}</div></div>${money?`<b class="num">${tk(a.v)}</b>`:''}</div>`}).join('')||'<p class="sub">No product sales in this range.</p>'}
  <h2 style="margin-top:20px">Low stock</h2>${low.map(x=>`<div class="li">${thumb(x)}<div style="flex:1"><div>${esc(x.name)}</div><div class="sub">${x.stock} ${'left'}</div></div>${can('inventory')?`<button class="btn sm" data-a="restock" data-v="${x.id}">Restock</button>`:''}</div>`).join('')||'<p class="sub">Nothing is running low.</p>'}</section></div>
  ${money?dashRow3(os):''}<p class="note">Demo store with generated sample data: ${orders.length.toLocaleString()} orders over 90 days. Changes reset when the page reloads.</p>`;
};
AF.dashboard=()=>{if(ro)ro.disconnect();const s=$('#rev');if(s){ro=new ResizeObserver(drawRev);ro.observe(s)}};
function drawRev(){
  const s=$('#rev');if(!s||!series)return;const W=s.clientWidth,H=s.clientHeight;if(!W||!H)return;
  const d=series,n=d.length,mx=Math.max(...d.map(x=>x.rev),1)*1.12,mo=Math.max(...d.map(x=>x.ord),1)*1.6,pl=W<520?10:54,pr=W<520?10:34,pt=12,pb=30;
  const x=i=>n==1?(pl+W-pr)/2:pl+(W-pl-pr)*i/(n-1),y=v=>pt+(H-pt-pb)*(1-v/mx),yo=v=>pt+(H-pt-pb)*(1-v/mo),bw=Math.max(2,Math.min(18,(W-pl-pr)/n*.6));
  const solid=d.partial&&n>2?d.slice(0,-1):d,pts=d.map((v,i)=>x(i).toFixed(1)+','+y(v.rev).toFixed(1)).join(' '),spts=solid.map((v,i)=>x(i).toFixed(1)+','+y(v.rev).toFixed(1)).join(' ');
  let g='';for(let k=0;k<=4;k++){const yy=y(mx*k/4),v=mx*k/4;g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="var(--line)"/>`+(W<520?'':`<text x="${pl-8}" y="${yy+4}" text-anchor="end" font-size="12" fill="var(--mute)">${v>=1e5?(v/1e5).toFixed(1)+'L':Math.round(v/1000)+'k'}</text>`)}
  d.forEach((v,i)=>{g+=`<rect x="${x(i)-bw/2}" y="${yo(v.ord)}" width="${bw}" height="${H-pb-yo(v.ord)}" rx="2" style="fill:light-dark(#e0e7ff,#262356)"/>`});
  const step=Math.ceil(n/(W<520?3:7));
  d.forEach((v,i)=>{if((i%step==0&&n-1-i>step*(d.partial?1.3:.6))||i==n-1)g+=`<text x="${x(i)}" y="${H-8}" text-anchor="${i==n-1&&n>1?'end':i==0&&n>1?'start':'middle'}" font-size="12" fill="var(--mute)">${v.lab}</text>`});
  s.innerHTML=`<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f46e5" stop-opacity=".22"/><stop offset="1" stop-color="#4f46e5" stop-opacity="0"/></linearGradient></defs>${g}${n>1?`<polygon points="${x(0)},${y(0)} ${spts} ${x(solid.length-1)},${y(0)}" fill="url(#ga)"/><polyline points="${spts}" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${solid!==d?`<line x1="${x(n-2)}" y1="${y(d[n-2].rev)}" x2="${x(n-1)}" y2="${y(d[n-1].rev)}" stroke="#4f46e5" stroke-width="2.5" stroke-dasharray="4 4" stroke-linecap="round"/><circle cx="${x(n-1)}" cy="${y(d[n-1].rev)}" r="4" fill="var(--card)" stroke="#4f46e5" stroke-width="2"/>`:''}`:''}<line id="hl" y1="${pt}" y2="${H-pb}" stroke="var(--mute)" stroke-dasharray="3 3" opacity="0"/><circle id="hc" r="5" fill="#4f46e5" stroke="var(--card)" stroke-width="2" opacity="${n==1?1:0}" cx="${x(0)}" cy="${y(d[0].rev)}"/>`;
  const def=$('#revtip').textContent;
  s.onpointermove=e=>{const rc=s.getBoundingClientRect(),i=n==1?0:Math.max(0,Math.min(n-1,Math.round((e.clientX-rc.left-pl)/(W-pl-pr)*(n-1))));const hl=s.querySelector('#hl'),hc=s.querySelector('#hc');hl.setAttribute('x1',x(i));hl.setAttribute('x2',x(i));hl.setAttribute('opacity',1);hc.setAttribute('cx',x(i));hc.setAttribute('cy',y(d[i].rev));hc.setAttribute('opacity',1);$('#revtip').textContent=`${d[i].lab}: ${tk(d[i].rev)} from ${d[i].ord} order${d[i].ord==1?'':'s'}`};
  s.onpointerleave=()=>{s.querySelector('#hl').setAttribute('opacity',0);if(n>1)s.querySelector('#hc').setAttribute('opacity',0);$('#revtip').textContent=def};
}
