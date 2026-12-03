/* ---------- helpers ---------- */
const BC={Pending:'w',Confirmed:'u',Processing:'u',Shipped:'n',Delivered:'g',Cancelled:'p',Returned:'p',Active:'g',Draft:'n',Paid:'g',Unpaid:'w',Refunded:'p',Approved:'u',Rejected:'n',Requested:'w',Published:'g',Hidden:'n',Scheduled:'u',Expired:'n',Live:'g',Paused:'n','Out of stock':'p','Low stock':'w',VIP:'g',New:'u',Repeat:'n','One-time':'n',Inactive:'w',Blocked:'p',Success:'g','Awaiting payout':'w',Sent:'g','Not sent':'w',Online:'g',Disabled:'n'};
const badge=s=>`<span class="b b-${BC[s]||'n'}">${esc(s)}</span>`;
const head=(t,s,a='')=>`<div class="ph"><div><h1>${t}</h1><p>${s}</p></div><div class="pa">${a}</div></div>`;
const thumb=p=>thumb2(p);
const stars=n=>`<span class="stars" aria-label="${n} of 5">${'★'.repeat(n)}${'☆'.repeat(5-n)}</span>`;
const sw=(c,data,on)=>`<label class="sw"><input type="checkbox" data-c="${c}" ${data} ${on?'checked':''}><span></span></label>`;
const kpis=k=>`<div class="kpis">${k.map(x=>`<div class="card kpi"><div class="sub">${x[0]}</div><div class="v">${x[1]}</div>${x[2]?`<div class="d ${x[3]?'up':'dn'}">${x[2]}</div>`:''}</div>`).join('')}</div>`;
const seg=c=>c.blocked?'Blocked':c.spent>=REG.vip?'VIP':(today-c.joined)<30*864e5?'New':c.orders>=2?'Repeat':c.orders==0?'Inactive':'One-time';
const reserved=pid=>sum(orders.filter(o=>['Pending','Confirmed','Processing'].includes(o.status)).flatMap(o=>o.items.filter(i=>i.pid==pid).map(i=>i.qty)));
const field=(l,h,full)=>`<label class="f ${full?'full':''}">${l}${h}</label>`;
const val=id=>($('#'+id)||{}).value||'';

/* product illustrations (SVG, no external images) */
const SH={
 shirt:'<path d="M36 20 50 26 64 20 80 31 73 45 67 41V84H33V41l-6 4-7-14z" fill="C"/><path d="M50 26v26" stroke="#fff8" stroke-width="2"/><circle cx="50" cy="33" r="1.6" fill="#fff"/><circle cx="50" cy="40" r="1.6" fill="#fff"/><circle cx="50" cy="47" r="1.6" fill="#fff"/>',
 tee:'<path d="M37 22c3 5 23 5 26 0l17 10-6 13-7-4v40H33V41l-7 4-6-13z" fill="C"/><path d="M42 24c4 4 12 4 16 0" stroke="#fff8" stroke-width="2" fill="none"/>',
 jeans:'<path d="M33 18h34l4 66H55l-5-40-5 40H29z" fill="C"/><path d="M33 26h34M50 26v14" stroke="#fff7" stroke-width="2"/>',
 saree:'<path d="M42 16h16l-2 16 20 52H24l20-52z" fill="C"/><path d="M27 76h46" stroke="#f3c64f" stroke-width="5"/><path d="M44 32h12" stroke="#fff8" stroke-width="2"/>',
 dress:'<path d="M41 16h18l-3 14 8 10-4 6 10 38H30l10-38-4-6 8-10z" fill="C"/><circle cx="45" cy="60" r="2.5" fill="#fff9"/><circle cx="56" cy="68" r="2.5" fill="#fff9"/><circle cx="48" cy="75" r="2.5" fill="#fff9"/>',
 bag:'<path d="M38 40v-8a12 12 0 0 1 24 0v8" stroke="C" stroke-width="4" fill="none"/><rect x="24" y="38" width="52" height="44" rx="7" fill="C"/><path d="M24 50h52" stroke="#fff5" stroke-width="2"/>',
 earbuds:'<rect x="28" y="44" width="44" height="34" rx="15" fill="C"/><path d="M28 58h44" stroke="#fff6" stroke-width="2"/><circle cx="38" cy="30" r="8" fill="#fff" stroke="C" stroke-width="3"/><circle cx="62" cy="30" r="8" fill="#fff" stroke="C" stroke-width="3"/>',
 watch:'<rect x="40" y="12" width="20" height="76" rx="6" fill="C" opacity=".75"/><rect x="31" y="31" width="38" height="38" rx="11" fill="C"/><rect x="36" y="36" width="28" height="28" rx="7" fill="#162033"/><path d="M50 43v8l5 3" stroke="#7fd3ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
 powerbank:'<rect x="30" y="18" width="40" height="66" rx="9" fill="C"/><circle cx="43" cy="72" r="2" fill="#7dffb5"/><circle cx="50" cy="72" r="2" fill="#7dffb5"/><circle cx="57" cy="72" r="2" fill="#fff6"/><rect x="44" y="14" width="12" height="6" rx="2" fill="C"/>',
 speaker:'<rect x="24" y="26" width="52" height="54" rx="14" fill="C"/><circle cx="50" cy="54" r="15" fill="#0003"/><circle cx="50" cy="54" r="6" fill="#fff6"/><circle cx="50" cy="34" r="2.5" fill="#fff8"/>',
 pan:'<rect x="62" y="47" width="30" height="7" rx="3.5" fill="#3a2a1f"/><circle cx="42" cy="51" r="26" fill="C"/><circle cx="42" cy="51" r="19" fill="#22262e"/>',
 kettle:'<path d="M30 40h34l4 42H26z" fill="C"/><path d="M64 46c10 0 12 18 2 22" stroke="C" stroke-width="5" fill="none"/><path d="M30 46 18 34" stroke="C" stroke-width="6" stroke-linecap="round"/><rect x="36" y="32" width="22" height="8" rx="3" fill="C"/><rect x="24" y="80" width="46" height="6" rx="3" fill="#333a"/>',
 bedsheet:'<rect x="20" y="58" width="60" height="16" rx="4" fill="C"/><rect x="24" y="43" width="52" height="15" rx="4" fill="C" opacity=".8"/><rect x="28" y="29" width="44" height="14" rx="4" fill="C" opacity=".6"/><path d="M20 66h60" stroke="#fff6" stroke-width="2"/>',
 serum:'<rect x="34" y="40" width="32" height="44" rx="6" fill="C"/><rect x="42" y="28" width="16" height="12" fill="#e9e3d8"/><ellipse cx="50" cy="22" rx="9" ry="8" fill="#222"/><rect x="38" y="52" width="24" height="18" rx="2" fill="#fff9"/>',
 oil:'<path d="M42 16h16v10l8 10v46a4 4 0 0 1-4 4H38a4 4 0 0 1-4-4V36l8-10z" fill="C"/><rect x="40" y="12" width="20" height="8" rx="2" fill="#333"/><rect x="38" y="50" width="24" height="20" rx="3" fill="#fff9"/>',
 lipstick:'<rect x="38" y="56" width="24" height="30" rx="3" fill="#c9a24a"/><rect x="40" y="40" width="20" height="18" fill="#d9b860"/><path d="M42 40V22l16-8v26z" fill="C"/>',
 rice:'<path d="M28 24h44l4 58a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4z" fill="C"/><path d="M28 24c7 6 37 6 44 0" stroke="#0003" stroke-width="3" fill="none"/><rect x="33" y="46" width="34" height="22" rx="3" fill="#fff9"/>',
 tea:'<rect x="28" y="22" width="44" height="62" rx="4" fill="C"/><path d="M50 40c10 0 14 8 10 16-8 0-14-6-10-16z" fill="#c9f2a5"/><rect x="28" y="22" width="44" height="10" fill="#0002"/>',
 raincoat:'<path d="M50 14c-10 0-16 7-16 16v4l-12 46h56L66 34v-4c0-9-6-16-16-16z" fill="C"/><ellipse cx="50" cy="31" rx="9" ry="10" fill="#0002"/><path d="M50 42v38" stroke="#fff6" stroke-width="2"/>',
 blocks:'<rect x="22" y="56" width="26" height="26" rx="3" fill="C"/><rect x="52" y="56" width="26" height="26" rx="3" fill="#f2b630"/><rect x="36" y="28" width="26" height="26" rx="3" fill="#3aa0e0"/><circle cx="31" cy="56" r="3" fill="C"/><circle cx="39" cy="56" r="3" fill="C"/>',
 backpack:'<rect x="26" y="26" width="48" height="58" rx="14" fill="C"/><rect x="34" y="54" width="32" height="22" rx="5" fill="#0002"/><path d="M40 26c0-10 20-10 20 0" stroke="C" stroke-width="5" fill="none"/>',
 shoe:'<path d="M14 66c0-10 6-22 12-26l12 8c8 6 20 6 30 8 10 2 18 6 18 12v6H14z" fill="C"/><path d="M14 74h72" stroke="#fff" stroke-width="5"/><path d="M34 50l6 6M40 46l6 6" stroke="#fff8" stroke-width="2"/>',
 plate:'<circle cx="50" cy="52" r="32" fill="#fff" stroke="C" stroke-width="4"/><circle cx="50" cy="52" r="20" fill="none" stroke="C" stroke-width="2" opacity=".5"/>'
};
const pimgCache={};
const prodImg=p=>{const k=p.kind+p.cat;if(!pimgCache[k]){const c=CATS[p.cat]?CATS[p.cat][1]:'#777';const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${c}" stop-opacity=".22"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><ellipse cx="50" cy="88" rx="30" ry="4" fill="#0002"/>${(SH[p.kind]||SH.blocks).replace(/C/g,c)}</svg>`;pimgCache[k]='data:image/svg+xml,'+encodeURIComponent(svg)}return pimgCache[k]};
const thumb2=p=>`<span class="th" style="--c:${CATS[p.cat]?CATS[p.cat][1]:'#777'}"><img src="${p.img||prodImg(p)}" alt=""></span>`;

/* date ranges */
const RANGES=[['today','Today'],['7d','7d'],['30d','30d'],['3m','3 mo'],['month','This month'],['all','All'],['custom','Custom']];
const RG={key:'30d',from:null,to:null};
const firstDay=()=>sod(orders[orders.length-1].date);
function rangeOf(){let s=sod(today);const e=eod(today);switch(RG.key){case '7d':s.setDate(s.getDate()-6);break;case '30d':s.setDate(s.getDate()-29);break;case '3m':s.setDate(s.getDate()-89);break;case 'month':s.setDate(1);break;case 'all':s=firstDay();break;case 'custom':return [sod(RG.from),eod(RG.to)]}return [s,e]}
const inR=(d,r)=>d>=r[0]&&d<=r[1];
const prevR=r=>{if(RG.key=='today')return [new Date(r[0]-864e5),new Date(today-864e5)];if(['7d','30d','3m','month'].includes(RG.key)){const s=new Date(r[0]);if(RG.key=='month'){s.setMonth(s.getMonth()-1);return [s,new Date(today.getFullYear(),today.getMonth()-1,today.getDate(),today.getHours(),today.getMinutes())]}const len=sod(today)-r[0];return [new Date(r[0]-len-864e5),new Date(today-len-864e5)]}const len=r[1]-r[0];return [new Date(r[0]-len-1),new Date(r[0]-1)]};
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pymd=s=>{const [y,m,d]=s.split('-').map(Number);return y?new Date(y,m-1,d):null};
const rangeLabel=r=>{r=r||rangeOf();const a=r[0].toLocaleDateString('en-GB',{day:'numeric',month:'short'}),b=r[1].toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});return sod(r[0])-sod(r[1])==0?b:a+' – '+b};
const rangeName=()=>({today:'today','7d':'the last 7 days','30d':'the last 30 days','3m':'the last 3 months',month:'this month',all:'all time',custom:rangeLabel()})[RG.key];
const rangeBar=()=>{const r=rangeOf();return `<div class="rb ${RG.key=='custom'?'cust':''}"><select class="rsel" data-c="rgSel" aria-label="Date range">${[['today','Today'],['7d','Last 7 days'],['30d','Last 30 days'],['3m','Last 3 months'],['month','This month'],['all','All time'],['custom','Custom range']].map(x=>`<option value="${x[0]}" ${RG.key==x[0]?'selected':''}>${x[1]}</option>`).join('')}</select><div class="seg">${RANGES.map(x=>`<button class="${RG.key==x[0]?'on':''}" data-a="rg" data-v="${x[0]}">${x[1]}</button>`).join('')}</div><div class="row" style="flex-wrap:nowrap;gap:6px"><input type="date" data-c="rgFrom" value="${ymd(r[0])}" max="${ymd(today)}" aria-label="From"><span class="sub">–</span><input type="date" data-c="rgTo" value="${ymd(r[1])}" max="${ymd(today)}" aria-label="To"></div></div>`};
const delta=(c,p,inv)=>{if(RG.key=='all'||RG.key=='3m'||!p)return '';const d=(c-p)/p*100,up=d>=0;return `<span class="${(up^!!inv)?'up':'dn'}">${up?'▲':'▼'} ${Math.abs(d).toFixed(1)}%</span> <span class="sub vsp">vs previous period</span>`};
const live=a=>a.filter(o=>o.status!='Cancelled');
const earned=a=>mr(sum(a.filter(o=>o.status=='Delivered').map(o=>margin(o)-feeOf(o)))),expected=a=>mr(sum(a.filter(o=>!inactiveSt(o.status)&&o.status!='Delivered').map(o=>Math.max(0,margin(o)-feeOf(o)))));
const expLine=a=>{const e=expected(a);return e?`<div class="sub" style="margin-top:2px">+${tk(e)} in open orders</div>`:''};

/* pagination */
const PG={},PS=25;
const pager=(k,n)=>{const pages=Math.max(1,Math.ceil(n/PS));if((PG[k]||0)>=pages)PG[k]=pages-1;const p=PG[k]||0;return n<=PS?(n?`<div class="pager"><span class="sub">${n} result${n>1?'s':''}</span></div>`:''):`<div class="pager"><span class="sub">${(p*PS+1).toLocaleString()}–${Math.min(n,(p+1)*PS).toLocaleString()} ${'of'} ${n.toLocaleString()}</span><div class="row" style="flex-wrap:nowrap"><button class="btn sm" data-a="pg" data-v="${k}|-1" ${p==0?'disabled':''}>‹ Prev</button><span class="sub nw">${p+1} / ${pages}</span><button class="btn sm" data-a="pg" data-v="${k}|1" ${p>=pages-1?'disabled':''}>Next ›</button></div></div>`};
const page=(k,a)=>{const p=PG[k]||0;return a.slice(p*PS,p*PS+PS)};

/* stock & money effects: every action goes through these so all pages stay in sync */
const syncStock=p=>{if(p.vars&&p.vars.length)p.stock=sum(p.vars.map(x=>x.stock))};
function addStock(p,v,d){if(!p)return;if(p.vars&&p.vars.length){let x=p.vars.find(y=>y.v==v);if(!x)x=d<0?p.vars.slice().sort((a,b)=>b.stock-a.stock)[0]:p.vars[0];x.stock=Math.max(0,x.stock+d);syncStock(p)}else p.stock=Math.max(0,p.stock+d)}
const vPrice=(p,v)=>{const x=(p.vars||[]).find(y=>y.v==v);return x&&x.price?x.price:p.sale||p.price};
const vStock=(p,v)=>p.vars&&p.vars.length?((p.vars.find(x=>x.v==v)||{stock:0}).stock):p.stock;
const takeStock=(o,dir)=>o.items.forEach(i=>addStock(products.find(x=>x.id==i.pid),i.v,dir*i.qty));
const feeOf=o=>mr(o.total*payFee(o.pay));
function creditOrder(o){if(o.credited)return;if(o.pay==REG.posCash){o.credited=0;return}const f=feeOf(o),cr=mr(o.total-f);o.credited=cr;ledger.push({date:new Date(),desc:`Order #${o.id} ${o.channel=='POS'?'POS sale':'delivered'}${f?` (after ${o.pay.split(' ')[0]} fee ${tk(f)})`:''}`,type:'Sale',cr,dr:0,oid:o.id})}
function reverseCredit(o,why){if(!o.credited)return;ledger.push({date:new Date(),desc:`Order #${o.id} ${why}: payment reversed`,type:'Refund',cr:0,dr:o.credited,oid:o.id});o.credited=0}
const inactiveSt=x=>x=='Cancelled'||x=='Returned';
let quietHist=false;
function setOrderStatus(o,s){const was=o.status;if(was==s)return;
  if(!inactiveSt(was)&&inactiveSt(s))takeStock(o,1);
  if(inactiveSt(was)&&!inactiveSt(s)){takeStock(o,-1);o.refunded=false}
  o.status=s;
  if(s=='Delivered'){if(isCOD(o.pay))o.paid=true;creditOrder(o)}
  else if(was=='Delivered'&&!inactiveSt(s))reverseCredit(o,'moved back to '+s);
  if(inactiveSt(s))reverseCredit(o,s=='Cancelled'?'cancelled':'returned');
  if(['Processing','Shipped','Delivered'].includes(s)&&!o.courier&&o.channel!='POS'&&defCourier){o.courier=defCourier;o.track=trk(defCourier,o.id)}
  ohist(o,({Confirmed:'Confirmed',Processing:'Packed and labelled',Shipped:`Handed to ${o.courier||'courier'}${o.track?', tracking '+o.track:''}`,Delivered:o.credited?`Marked delivered, ${tk(o.credited)} added to wallet`:'Marked delivered',Cancelled:'Cancelled, items returned to stock',Returned:'Marked returned, items back in stock',Pending:'Moved back to Pending'})[s]||'Status changed to '+s,quietHist);
  recalc();
}
function recomputeOrder(o){o.sub=mr(sum(o.items.map(i=>i.qty*i.price)));if(o.ship&&o.channel!='POS')o.ship=shipFee(cust(o.cid).city||REG.cities[0][0],wtOf(o));o.disc=Math.min(o.disc,o.sub);o.total=mr(o.sub+o.ship-o.disc)}
const iname=i=>esc(prod(i.pid).name)+(i.v?` <span class="sub">· ${esc(i.v)}</span>`:'');
