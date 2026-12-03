/* ---------- sample data ---------- */
const CATS=REG.cats.map(c=>c.slice());
// name, category, regular price, sale price, illustration, popularity weight
const P0=REG.p0;
let products=P0.map((p,i)=>{const sell=p[3]||p[2];return{id:i+1,name:p[0],cat:p[1],price:p[2],sale:p[3],cost:REG.dec?Math.round(sell*(p[1]==5?.86:p[1]==2?.78:.62)*100)/100:Math.round(sell*(p[1]==5?.86:p[1]==2?.78:.62)/10)*10,kind:p[4],w:p[5],sku:'SKU-'+(1001+i),stock:ri(18,180),sold:0,status:i==19?'Draft':'Active',rating:(3.8+R()*1.2).toFixed(1),variants:[0,1,6].includes(p[1])&&!['bag','blocks','backpack'].includes(p[4])?'S, M, L, XL':'',wh:REG.wh[i%3?0:1],img:'',desc:''}});
[3,8,10,17].forEach((i,k)=>products[i].stock=[2,0,0,6][k]);
const KW={shirt:.3,tee:.35,jeans:.7,saree:.6,dress:.5,bag:.8,earbuds:.2,watch:.25,powerbank:.45,speaker:.5,pan:1.2,kettle:1.4,bedsheet:1.5,serum:.15,oil:.3,lipstick:.1,rice:1,tea:.45,raincoat:.4,blocks:.9,backpack:.7,shoe:.9,plate:3.5};
products.forEach(p=>{const m=p.name.match(/(\d+(?:\.\d+)?)\s?kg/i),l=p.name.match(/(\d+(?:\.\d+)?)\s?L\b/),oz=p.name.match(/(\d+)\s?oz/);p.wt=m?+m[1]+.05:l?+l[1]+.1:oz?Math.round(+oz[1]*28.35+60)/1000:KW[p.kind]||.5});
const VOPT={shirt:['S','M','L','XL'],tee:['S','M','L','XL'],jeans:['30','32','34','36'],dress:['S','M','L','XL'],raincoat:['2-3Y','4-5Y','6-7Y'],shoe:REG.key=='intl'?['8','9','10','11','12']:['39','40','41','42','43'],lipstick:['Ruby','Nude','Coral'],bag:['Black','Tan'],watch:['Black','Silver'],earbuds:['Black','White']};
products.forEach(p=>{const o=VOPT[p.kind];if(p.id==32)p.vars=(REG.key=='intl'?['2T','3T','4T']:['2Y','3Y','4Y']).map(v=>({v,sku:p.sku+'-'+v,price:0,stock:0}));else p.vars=o?o.map(v=>({v,sku:p.sku+'-'+v.replace(/\W/g,''),price:0,stock:0})):[];
  if(p.vars.length){let left=p.stock;const w=p.vars.map((_,i)=>(p.vars.length>=4&&(i==1||i==2)?2.2:1)*(.4+R()*1.4)*(R()<.09?0:1)),tw=sum(w)||1;p.vars.forEach((x,i)=>{x.stock=i==p.vars.length-1?Math.max(0,left):Math.min(left,Math.round(p.stock*w[i]/tw));left-=x.stock})}
  delete p.variants;p.stock=p.vars.length?sum(p.vars.map(x=>x.stock)):p.stock});
const wpick=(a,wf)=>{const t=sum(a.map(wf));let r=R()*t;for(const x of a){r-=wf(x);if(r<=0)return x}return a[a.length-1]};
const wsel=o=>{let r=R()*sum(Object.values(o));for(const k in o){r-=o[k];if(r<=0)return k}return Object.keys(o)[0]};
const NM=REG.names;
const pickName=()=>{const g=NM[NM.length==4?wsel({0:38,1:40,2:11,3:11}):wsel({0:48,1:52})];return pick(g[0])+' '+pick(g[1])};
const CITIES=REG.cities.map(c=>c[0]);const pickCity=()=>wpick(REG.cities,c=>c[1])[0];const zoneOf=city=>(REG.cities.find(c=>c[0]==city)||[0,0,0])[2];const shipFee=(city,w=0)=>{const z=REG.zones[zoneOf(city)];return mr(z.fee+Math.ceil(Math.max(0,w-1))*z.kg)};const wtOf=o=>Math.round(sum(o.items.map(i=>i.qty*(prod(i.pid).wt||.5)))*100)/100;
const customers=[];
const newCust=(joined)=>{const n=pickName(),c={id:customers.length+1,name:n,email:n.toLowerCase().replace(/ /g,'.')+ri(1,99)+'@gmail.com',phone:REG.phone(),city:pickCity(),addr:REG.addr(),risky:R()<.08,joined,orders:0,spent:0,blocked:false,note:''};customers.push(c);return c};
for(let i=0;i<160;i++)newCust(dAgo(ri(95,700)));
const ST=['Pending','Confirmed','Processing','Shipped','Delivered','Cancelled','Returned'];
const PAY=[...new Set([...REG.pay.map(p=>p[0]),...REG.posPay.map(p=>p[0])])];
const COURIERS=REG.couriers.map(c=>c[0]);const trk=(c,id)=>((REG.couriers.find(x=>x[0]==c)||[0,0,String(c).slice(0,2).toUpperCase()])[2])+(4810000+id*37);
const cust=id=>customers[id-1]||{id:0,name:'Walk-in customer',city:'',phone:'',email:'',addr:''};
const prod=id=>products.find(p=>p.id==id)||{id:0,name:'Deleted product',sku:'—',cat:0,price:0,sale:0,cost:0,img:'',kind:'blocks'};
const SALEW=REG.sales.map(x=>({name:x[0],disc:x[1],s:sod(dAgo(x[2])),e:eod(dAgo(x[3])),cats:x[4],boost:x[5]}));
const saleOn=(d,cat)=>SALEW.find(x=>d>=x.s&&d<=x.e&&x.cats.includes(cat));
const CPN=REG.coupons.map(c=>({code:c[0],type:c[1],val:c[2],min:c[3],limit:c[4],from:sod(dAgo(c[5])),exp:eod(dAgo(c[6])),on:c[7],rule:c[8],w:c[0]=='FREESHIP'?4:3}));
const orders=[];
{let id=10001;
 for(let a=89;a>=0;a--){
  const day=dAgo(a),wd=day.getDay(),sw_=SALEW.find(x=>day>=x.s&&day<=x.e),frac=a?1:Math.min(1,Math.max(0,(today.getHours()+today.getMinutes()/60-8)/15)),n=Math.round(frac*(sw_?sw_.boost:1)*Math.max(4,Math.round((10+ (89-a)*.05)*(wd==5?1.35:wd==6?1.2:1)*(.8+R()*.45)*(a<=13?1.12:1))));
  for(let k=0;k<n;k++){
   const d=new Date(day);d.setHours(ri(8,23),ri(0,59),ri(0,59));if(a==0){d.setTime(sod(today).getTime()+8*36e5+R()*(today-sod(today)-8*36e5))}
   const channel=wsel({Website:50,'Mobile app':20,[REG.social]:18,POS:12}),pos=channel=='POS';
   const isNew=!(pos&&R()<.6)&&(R()<.42||customers.length<5);
   const c=pos&&!isNew&&R()<.6?null:(isNew?newCust(d):pick(customers.filter(x=>x.joined<=d).slice(-250)));
   const items=[];for(let m=wsel({1:62,2:28,3:10});m>0;m--){const p=wpick(products,x=>x.w),sl=saleOn(d,p.cat),pr=sl?(REG.dec?Math.round((p.sale||p.price)*(1-sl.disc/100))-.01:Math.round((p.sale||p.price)*(1-sl.disc/100)/10)*10):(p.sale||p.price),v=p.vars.length?pick(p.vars).v:'',ex=items.find(i=>i.pid==p.id&&i.v==v);if(ex)ex.qty++;else items.push({pid:p.id,v,qty:R()<.85?1:2,price:pr,cost:p.cost,sale:sl?sl.name:''})}
   const sub=mr(sum(items.map(x=>x.qty*x.price))),city=c?c.city:REG.cities[0][0];let ship=pos?0:shipFee(city,sum(items.map(x=>x.qty*(prod(x.pid).wt||.5)))),disc=0,coupon='';
   const pay=pos?wsel(Object.fromEntries(REG.posPay.map(p=>[p[0],p[1]]))):wsel(Object.fromEntries(REG.pay.map(p=>[p[0],p[1]])));
   if(!pos&&R()<.17){const el=CPN.filter(x=>d>=x.from&&d<=x.exp&&sub>=x.min&&(!x.rule||(x.rule=='new'&&isNew)||x.rule==pay));if(el.length){const cp=wpick(el,x=>x.w);coupon=cp.code;if(cp.type=='Percent')disc=mr(sub*cp.val/100);else if(cp.type=='Fixed')disc=cp.val;else ship=0}}
   let st=pos?'Delivered':c&&c.risky&&isCOD(pay)&&a>6?wsel({Delivered:48,Returned:40,Cancelled:12}):a<=1?wsel({Pending:40,Confirmed:35,Processing:25}):a<=3?wsel({Confirmed:25,Processing:35,Shipped:40}):a<=6?wsel({Shipped:45,Delivered:45,Cancelled:10}):wsel({Delivered:86,Cancelled:8,Returned:6});
   let ref=st=='Returned'&&c&&c.risky&&isCOD(pay);if(!ref&&!pos&&isCOD(pay)&&a>6&&st=='Delivered'&&R()<.08){st='Returned';ref=true}
   const cr=pos||['Pending','Confirmed','Cancelled'].includes(st)?'':wsel(Object.fromEntries(REG.couriers.map(c=>[c[0],c[1]])));
   orders.push({id:id++,cid:c?c.id:0,items,sub,ship,disc,coupon,total:mr(sub+ship-disc),pay,status:st,date:d,courier:cr,track:'',channel,store:pos?2:channel==REG.social?3:1,paid:!isCOD(pay)||['Delivered','Returned'].includes(st),settled:a>12,refunded:st=='Returned'&&a>5,note:'',hist:[]});
   {const o=orders[orders.length-1];if(ref){o.refused=true;o.paid=false;o.refunded=false}}
  }}
 orders.sort((x,y)=>y.date-x.date);orders.slice().reverse().forEach((o,i)=>{o.id=10001+i;if(o.courier)o.track=trk(o.courier,o.id)});
}
const deliveredAt0=o=>o.channel=='POS'?o.date:new Date(Math.min(o.date.getTime()+(2+(o.id%3))*864e5+5*36e5,today-36e5));
const deliveredAt=o=>{const h=(o.hist||[]).find(x=>/^Delivered/.test(x.m));return h?h.t:deliveredAt0(o)};
{ // order history: who did what, when. Staff work 9am-9pm; anything not yet due stays at the earlier status.
  const OPS=[STAFF[2],STAFF[2],STAFF[4],STAFF[1]],bh=t=>{const d=new Date(t);if(d.getHours()<9)d.setHours(9,7+d.getMinutes()%40);else if(d.getHours()>=21){d.setDate(d.getDate()+1);d.setHours(9,12+d.getMinutes()%40)}return d};
  orders.forEach(o=>{const H=o.hist,t0=o.date.getTime(),who=OPS[o.id%4],ch=o.channel;
    if(ch=='POS'){H.push({t:o.date,who:REG.outlet+' counter',m:`Sold at POS, paid by ${o.pay}`});return}
    H.push({t:o.date,who:'Customer',m:`Order placed on ${ch}${o.coupon?` with coupon ${o.coupon}`:''}`});
    if(o.status=='Cancelled'){const t=bh(t0+(1+o.id%20)*36e5);H.push({t:t>today?new Date(today-6e4):t,who:o.id%3?'Customer':who,m:o.id%3?'Cancelled by customer':'Cancelled: customer unreachable by phone'});return}
    const target=o.status=='Returned'?4:ST.indexOf(o.status),tc=bh(t0+(20+o.id%200)*6e4),tp=bh(tc.getTime()+(1+o.id%4)*36e5),ts=bh(tp.getTime()+(3+o.id%5)*36e5);
    const steps=[[1,tc,who,'Confirmed by phone call'],[2,tp,STAFF[2],'Packed and labelled'],[3,ts,STAFF[2],()=>`Handed to ${o.courier}, tracking ${o.track}`],[4,new Date(Math.max(deliveredAt0(o),ts.getTime()+36e5)),()=>o.courier,()=>isCOD(o.pay)?`Delivered, ${tk(o.total)} collected in cash`:'Delivered']];
    let reached=0;for(const [n,t,w,m] of steps){if(n>target||t>today)break;H.push({t,who:typeof w=='function'?w():w,m:typeof m=='function'?m():m});reached=n}
    if(reached<target){o.status=ST[reached];if(reached<3){o.courier='';o.track=''}if(isCOD(o.pay))o.paid=false;o.refunded=false}
    if(o.refused){const last=H.pop(),t=last.t;H.push({t,who:o.courier,m:'Delivery failed: customer refused the parcel'},{t:new Date(Math.min(t.getTime()+2*864e5,today-6e4)),who:o.courier,m:`Returned to warehouse, return charge ${tk(o.ship)}`});return}
    if(o.status=='Returned'){const td=H[H.length-1].t.getTime();H.push({t:new Date(Math.min(td+2*864e5,today-6e4)),who:'Customer',m:'Return requested'});if(o.refunded){const tr=bh(td+4*864e5);if(tr<today)H.push({t:tr,who:STAFF[5],m:`Refunded ${tk(o.total)} to ${o.pay}`});else o.refunded=false}}
  });
}

const margin=o=>mr(sum(o.items.map(i=>i.qty*(i.price-(i.cost??prod(i.pid).cost))))-o.disc);
function recalc(){customers.forEach(c=>{c.orders=0;c.spent=0});products.forEach(p=>p.sold=0);
  orders.forEach(o=>{if(o.status=='Cancelled')return;const c=customers[o.cid-1];if(c){c.orders++;c.spent+=o.total}o.items.forEach(i=>{const p=products.find(x=>x.id==i.pid);if(p)p.sold+=i.qty})})}
recalc();
const coupons=CPN.map(c=>({...c,used:orders.filter(o=>o.coupon==c.code&&o.status!='Cancelled').length}));
const RVT={5:['Excellent quality, exactly as shown. Will order again.','Fast delivery and well packed. Very happy.','Worth every taka. Highly recommended.','Better than I expected for the price.','Original product and quick delivery.'],4:['Good product, delivery took a day longer than promised.','Nice quality. Packaging could be better.','Good value for money.','Happy with it overall.'],3:['Average quality for the price.','Product is fine but the courier was late.','It is okay, not great.'],2:['Not as good as the pictures.','Took almost a week to arrive and the box was damaged.'],1:['Received a damaged item. Please arrange a replacement.','Wrong item delivered and nobody answered my call.']},RVA={5:['Fabric is soft and the fit is perfect.'],4:['Nice quality. Size runs slightly large.'],3:['Colour is a bit different from the photo.'],2:['Stitching came loose after one wash.'],1:['Wrong size delivered and nobody answered my call.']};
const reviews=[];{let rid=1;orders.slice().reverse().forEach(o=>{if(o.status!='Delivered'||!o.cid||o.channel=='POS'||R()>.13)return;const it=o.items[0],d=new Date(deliveredAt(o).getTime()+ri(1,6)*864e5+ri(1,10)*36e5);if(d>today)return;const s=+wsel({5:52,4:28,3:10,2:5,1:5});reviews.push({id:rid++,pid:it.pid,v:it.v,cid:o.cid,oid:o.id,stars:s,text:pick([0,1,6].includes(prod(it.pid).cat)&&R()<.5?RVA[s]:RVT[s]),date:d,status:(today-d)<3*864e5?'Pending':'Published',reply:s<=2&&R()<.6?'Sorry about this. Our team will call you to arrange a replacement.':''})});reviews.reverse()}
const rateProducts=()=>products.forEach(p=>{const r=reviews.filter(x=>x.pid==p.id&&x.status=='Published');p.reviews=r.length;p.rating=r.length?(sum(r.map(x=>x.stars))/r.length).toFixed(1):'—'});rateProducts();
const RT=['Wrong size','Damaged on arrival','Not as described','Changed mind','Defective'];
const returns=orders.filter(o=>o.status=='Returned'&&!o.refused).slice(0,22).map((o,i)=>({id:'RMA-'+(2300-i),oid:o.id,cid:o.cid,pid:o.items[0].pid,amt:o.items[0].price*o.items[0].qty,reason:pick(RT),status:o.refunded?'Refunded':i%3==2?'Approved':'Requested',date:new Date(deliveredAt(o).getTime()+2*864e5),method:o.pay}));
returns.forEach(r=>{if(r.date>today)r.date=new Date(today-36e5)});
const ROLES=['Owner','Admin','Order manager','Catalog manager','Support','Accountant'];
const staff=[['Owner','Online now'],['Admin','12 min ago'],['Order manager','Online now'],['Catalog manager','2 h ago'],['Support','Yesterday'],['Accountant','3 days ago']].map((s,i)=>({id:i+1,name:STAFF[i],email:(i?STAFF[i].split(' ')[0].toLowerCase():'owner')+'@'+REG.site,role:s[0],seen:s[1],on:true}));
const MODS=['Orders','Products','Customers','Marketing','Payments','Reports','Settings'];
const perms={Owner:MODS.slice(),Admin:MODS.slice(),'Order manager':['Orders','Customers'],'Catalog manager':['Products','Marketing'],Support:['Orders','Customers'],Accountant:['Payments','Reports']};
const sales=SALEW.map(x=>({name:x.name,disc:x.disc,start:x.s,end:x.e,cats:x.cats,items:products.filter(p=>x.cats.includes(p.cat)).length,status:today>x.e?'Expired':today<x.s?'Scheduled':'Live'}));
const saleRev=s=>sum(orders.filter(o=>o.status!='Cancelled').flatMap(o=>o.items).filter(i=>i.sale==s.name).map(i=>i.qty*i.price)),saleOrders=s=>orders.filter(o=>o.status!='Cancelled'&&o.items.some(i=>i.sale==s.name)).length;
const banners=REG.banners.map((b,i)=>({title:b[0],pos:b[1],on:b[2]!='none',link:b[2]}));
const bannerOrders=b=>{const [k,v]=b.link.split(':');return k=='sale'?orders.filter(o=>o.status!='Cancelled'&&o.items.some(i=>i.sale==v)).length:k=='coupon'?orders.filter(o=>o.status!='Cancelled'&&o.coupon==v).length:0};
banners.forEach((b,i)=>{b.clicks=bannerOrders(b)*[11,14,9,0][i]+(b.on?ri(40,160):0)});
const carts=[];{ // carts from the last 14 days; recovered ones point at the real order the shopper placed afterwards
  const recent=orders.filter(o=>o.cid&&o.channel!='POS'&&o.status!='Cancelled'&&today-o.date<14*864e5);
  recent.filter((_,i)=>i%19==0).forEach(o=>{const it=o.items[0],w=new Date(o.date-ri(2,30)*36e5);carts.push({cid:o.cid,pid:it.pid,v:it.v,qty:it.qty,val:it.qty*it.price,when:w,sent:R()<.7?'SMS':'',rec:o.id})});
  const pool=customers.filter(c=>c.phone&&today-c.joined<200*864e5);
  for(let i=0;i<58;i++){const c=pick(pool),p=wpick(products.filter(x=>x.status=='Active'),x=>x.w),q=R()<.8?1:2,w=new Date(today-ri(1,14*24)*36e5);carts.push({cid:c.id,pid:p.id,v:p.vars.length?pick(p.vars).v:'',qty:q,val:q*(p.sale||p.price),when:w,sent:today-w>36*36e5&&R()<.55?pick(['SMS','SMS','Email']):'',rec:0})}
  carts.sort((a,b)=>b.when-a.when);
}
const zones=REG.zones.map(z=>({...z}));
const couriers=REG.couriers.map((c,i)=>({name:c[0],on:i<3,cod:REG.cod?(i==3?'1.5%':'1%'):''}));let defCourier=couriers[0].name,freeOver=REG.free;
const gateways=REG.gateways.map(g=>({name:g[0],fee:g[1],on:g[2]}));
const store={...REG.store,vat:REG.tax,prefix:'#',lowAt:10,notify:{'New order alert to owner':true,'Low stock email':true,'Daily sales summary':true,'New review alert':false,'Order status updates to customer':true},maint:false,guest:true};
const logs=[];{const staffN=STAFF;orders.forEach(o=>o.hist.forEach(h=>{if(staffN.includes(h.who)&&today-h.t<6*864e5)logs.push({who:h.who,m:`${h.m} · order #${o.id}`,t:h.t,oid:o.id})}));
 [[3,'Updated price of '+P0[7][0],95],[3,`Restocked ${P0[6][0]} (Black) +20`,1500],[1,'Created coupon WINTER20',30*1440],[1,'Scheduled flash sale '+REG.sales[2][0],2*1440+300],[4,'Replied to a 1-star review on '+P0[10][0],400],[5,'Exported payments report',1300],[5,REG.cod?'Recorded COD payout from '+REG.couriers[1][0]:'Reconciled Stripe payout',3*1440+200],[0,'Changed Support role permissions',4*1440+90]].forEach(l=>{const t=new Date(today-l[2]*6e4);if(t.getHours()<9||t.getHours()>=21){if(t.getHours()<9)t.setDate(t.getDate()-1);t.setHours(17+l[2]%3,l[2]%60)}logs.push({who:STAFF[l[0]],m:l[1],t})});logs.sort((a,b)=>b.t-a.t)}
const log=(m,oid)=>logs.unshift({who:me?me.name:'System',m,t:new Date(),oid});
const ohist=(o,m,quiet)=>{o.hist.push({t:new Date(),who:me?me.name:'System',m});if(!quiet)log(m,o.id)};
let notes=[[`New order #${orders[0].id} from ${cust(orders[0].cid).name}`,'order',orders[0].id],...products.filter(p=>p.stock==0).slice(0,2).map(p=>[`${p.name} is out of stock`,'go','inventory']),[`${reviews.filter(r=>r.status=='Pending').length} reviews are waiting for approval`,'go','reviews']],unread=true;
