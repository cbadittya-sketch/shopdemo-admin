/* ---------- actions that keep stock, wallet and customers in sync ---------- */
Object.assign(A,{
 saveOrder:v=>{const o=orders.find(x=>x.id==v),s=val('ost'),c=val('ocr');
  if(c!=o.courier&&o.channel!='POS'){o.courier=c;o.track=c?c.slice(0,2).toUpperCase()+(4810000+o.id*37):'';if(c)ohist(o,`Booked ${c}, tracking ${o.track}`)}
  const was=o.status,cr0=o.credited||0;setOrderStatus(o,s);if(val('onote')!=o.note){o.note=val('onote');ohist(o,'Updated internal note',1)}
  openOrder(o.id);if(L[view])rl();else rr();
  const msg=s=='Delivered'&&o.credited&&!cr0?`Order #${o.id} delivered. ${tk(o.credited)} added to your balance.`:inactiveSt(s)&&!inactiveSt(was)?`Order #${o.id} ${s.toLowerCase()}. Items are back in stock${cr0?` and ${tk(cr0)} was taken back from your balance`:''}.`:`Order #${o.id} updated`;
  toast(msg)},
 refund:v=>{const o=orders.find(x=>x.id==v),left=o.total-(o.partRef||0);modal('Refund order'+' #'+o.id,`<div class="fg">${field(`Amount (${REG.sym})`,`<input id="ra" type="number" min="1" max="${left}" value="${left}">`)}${field('Refund to',`<select><option>${esc(o.pay)}</option><option>${'Store credit'}</option></select>`)}${field('Reason',`<select><option>${'Customer request'}</option><option>${'Damaged item'}</option><option>${'Out of stock'}</option></select>`,1)}</div><p class="sub" style="margin-top:10px">${`A full refund marks the order Returned, puts the items back in stock and takes the payment (${tk(o.credited||0)}) back out of your balance. A partial refund is taken from your balance.`}</p>`,'Issue refund',()=>{
  const a=Math.min(left,Math.max(1,+val('ra')||0));
  if(a>=left){setOrderStatus(o,'Returned');o.refunded=true;ohist(o,`Refunded ${tk(a)} to ${o.pay}`)}
  else{o.partRef=(o.partRef||0)+a;ledger.push({date:new Date(),desc:`Partial refund on order #${o.id}`,type:'Refund',cr:0,dr:a,oid:o.id});ohist(o,`Partial refund of ${tk(a)} to ${o.pay}`)}
  openOrder(o.id);if(L[view])rl();else rr();toast(`${tk(a)} refunded`)})},
 rAct:v=>{const [id,s]=v.split('|'),r=returns.find(x=>x.id==id),o=orders.find(x=>x.id==r.oid);r.status=s;
  if(s=='Refunded'&&o){const it=o.items.find(i=>i.pid==r.pid)||o.items[0];
   if(o.items.length==1){setOrderStatus(o,'Returned');o.refunded=true}
   else{addStock(prod(it.pid),it.v,it.qty);o.partRef=(o.partRef||0)+r.amt;if(o.credited){const d=Math.min(o.credited,r.amt);o.credited-=d;ledger.push({date:new Date(),desc:`Return ${id} on order #${o.id}: refunded`,type:'Refund',cr:0,dr:d,oid:o.id})}recalc()}}
  if(o)ohist(o,`Return ${id} ${s.toLowerCase()}`);else log(`${s} return ${id}`);rr();toast(s=='Refunded'?`${id} refunded. Item is back in stock.`:s=='Approved'?`Pickup approved for ${id}`:`${id} rejected`)},
 oItem:v=>{const [id,k,d]=v.split('|').map(Number),o=orders.find(x=>x.id==id),it=o.items[k],p=prod(it.pid);
  if(d>0&&vStock(p,it.v)<1){toast('No more stock for this item');return}
  if(d<0&&o.items.length==1&&it.qty==1){toast('An order needs at least one item. Cancel the order instead.');return}
  it.qty+=d;addStock(p,it.v,-d);if(it.qty<1)o.items.splice(k,1);recomputeOrder(o);recalc();ohist(o,`${d>0?'Added':'Removed'} 1 × ${p.name}${it.v?' ('+it.v+')':''}, total now ${tk(o.total)}`);openOrder(id);if(L[view])rl()},
 oAdd:v=>{const o=orders.find(x=>x.id==v),p=prod(+val('oap')),vv=val('oav');if(!p.id){toast('Choose a product first');return}
  if(vStock(p,vv)<1){toast('That option is out of stock');return}
  const ex=o.items.find(i=>i.pid==p.id&&(i.v||'')==(vv||''));if(ex)ex.qty++;else o.items.push({pid:p.id,v:vv||'',qty:1,price:vPrice(p,vv),cost:p.cost});
  addStock(p,vv,-1);recomputeOrder(o);recalc();ohist(o,`Added 1 × ${p.name}${vv?' ('+vv+')':''}, total now ${tk(o.total)}`);openOrder(o.id);if(L[view])rl()},
 vAdd:()=>{$('#vrows').insertAdjacentHTML('beforeend',vrow({v:'',stock:0},val('fs')));$('#fqw').style.display='none'},
 vDel:(v,el)=>{el.closest('tr').remove();if(!$$('#vrows tr').length)$('#fqw').style.display=''},
 vPreset:v=>{const have=$$('#vrows .vv').map(i=>i.value.trim().toLowerCase());v.split(',').filter(x=>!have.includes(x.toLowerCase())).forEach(x=>$('#vrows').insertAdjacentHTML('beforeend',vrow({v:x,stock:0},val('fs'))));$('#fqw').style.display='none'},
 restock:v=>{const [id,vn]=String(v).split('|'),p=prod(+id),hv=p.vars&&p.vars.length;
  modal('Restock'+' – '+p.name,`<div class="fg">${hv?field('Size / colour',`<select id="rv">${p.vars.map(x=>`<option value="${esc(x.v)}" ${x.v==vn?'selected':''}>${esc(x.v)} (${x.stock})</option>`).join('')}</select>`):''}${field('Units received','<input id="rq" type="number" min="1" value="20">')}${field('Supplier invoice (optional)','<input placeholder="INV-">',1)}</div><p class="sub" style="margin-top:8px">${'Currently'} ${p.stock} ${'available in'} ${esc(p.wh)}.</p>`,'Add stock',()=>{const n=Math.max(1,+val('rq')||0),vv=hv?val('rv'):'';addStock(p,vv,n);log(`Restocked ${p.name}${vv?' ('+vv+')':''} +${n}`);rr();toast(`+${n} units added`)})},
 adj:v=>{const [id,vn,d]=v.split('|'),p=prod(+id);addStock(p,vn,+d);log(`Adjusted stock of ${p.name}${vn?' ('+vn+')':''} by ${d}`);L.inventory();renderNav()},
 dupProduct:v=>{const p=prod(+v),c={...p,id:Math.max(...products.map(x=>x.id))+1,name:p.name+' (copy)',sku:p.sku+'-C',status:'Draft',sold:0,stock:0,vars:(p.vars||[]).map(x=>({...x,sku:x.sku+'-C',stock:0}))};products.splice(products.indexOf(p)+1,0,c);rl();toast('Duplicated as a draft with zero stock')},
 posAdd:v=>{const p=prod(+v);if(p.vars&&p.vars.length){modal(p.name,`<p class="sub" style="margin-bottom:10px">${'Choose size / colour'}</p><div class="pgrid" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">${p.vars.map(x=>`<button class="pc" style="text-align:center" data-a="posVar" data-v="${p.id}|${esc(x.v)}" ${x.stock?'':'disabled'}><b style="font-size:18px">${esc(x.v)}</b><span class="sub">${x.stock?x.stock+' '+'left':'Sold out'}</span></button>`).join('')}</div>`);return}A.posVar(p.id+'|')},
 posVar:v=>{const [id,vn]=v.split('|'),p=prod(+id),c=posCart.find(x=>x.pid==p.id&&x.v==vn);closeM();
  if(c){if(c.qty<vStock(p,vn))c.qty++;else toast(`Only ${vStock(p,vn)} in stock`)}else posCart.push({pid:p.id,v:vn,qty:1,price:vPrice(p,vn),cost:p.cost});L.pos()},
 posQty:v=>{const [i,d]=v.split('|').map(Number),c=posCart[i];c.qty+=d;if(c.qty>vStock(prod(c.pid),c.v)){c.qty--;toast('No more stock')}if(c.qty<1)posCart.splice(i,1);L.pos()},
 posCharge:()=>{const sub=mr(sum(posCart.map(c=>c.qty*c.price))),disc=mr(sub*posDisc/100),id=Math.max(...orders.map(o=>o.id))+1,ph=val('pph').trim(),tend=+val('tend');
  if(posPay==REG.posCash&&tend&&tend<sub-disc){toast('Cash received is less than the total');return}
  if(ph&&!REG.phoneRe.test(ph)){toast(REG.phoneHint);return}
  let c=customers.find(x=>x.phone==ph);if(!c&&ph){c={id:customers.length+1,name:'Walk-in '+ph.slice(-4),phone:ph,email:'',addr:'Walk-in',city:REG.cities[0][0],joined:new Date(),orders:0,spent:0,blocked:false,note:''};customers.push(c)}
  const o={id,cid:c?c.id:0,items:posCart.map(x=>({...x})),sub,ship:0,disc,total:mr(sub-disc),pay:posPay,status:'Delivered',date:new Date(),courier:'',track:'',channel:'POS',store:2,paid:true,refunded:false,settled:true,note:'',hist:[]};
  orders.unshift(o);takeStock(o,-1);creditOrder(o);recalc();
  ohist(o,`POS sale, ${tk(o.total)} paid by ${posPay}`);posCart.length=0;posDisc=0;L.pos();renderNav();
  modal('Sale complete',`<div class="inv" style="max-width:340px;margin:auto;font-family:ui-monospace,monospace;font-size:13px"><b>${esc(store.name)} – ${esc(REG.outlet)}</b><br>Receipt #${id} · ${ft(o.date)}<hr>${o.items.map(i=>`${iname(i)}<br>&nbsp;&nbsp;${i.qty} × ${tk(i.price)} = ${tk(i.qty*i.price)}`).join('<br>')}<hr>${disc?`Discount −${tk(disc)}<br>`:''}<b>TOTAL ${tk(o.total)}</b><br>Paid: ${esc(posPay)}${tend?`<br>Cash received ${tk(tend)}<br>Change ${tk(tend-o.total)}`:''}</div><p class="sub" style="text-align:center;margin-top:10px">${`${tk(o.credited)} added to your balance`}</p>`)}
});
const H3={
 rgSel:t=>A.rg(t.value),
 orisk:t=>{of.risk=t.value;PG.orders=0;L.orders()},
 advRule:t=>{advRule.mode=t.value;toast('Advance payment rule saved')},
 zkg:t=>{zones[t.dataset.i].kg=Math.max(0,+t.value||0)},
 sec:t=>{sec[t.dataset.k]=t.checked;log(`${t.checked?'Turned on':'Turned off'} ${t.closest('.tl').firstElementChild.firstChild.textContent.trim().toLowerCase()}`);toast('Security setting saved')},
 pk:t=>{t.checked?psel.add(+t.dataset.id):psel.delete(+t.dataset.id);L.products()},
 pkall:t=>{pVis.forEach(p=>t.checked?psel.add(p.id):psel.delete(p.id));L.products()},
 oapP:t=>{const p=prod(+t.value),s=$('#oav');if(p.vars&&p.vars.length){s.innerHTML=varOpts(p);s.style.display=''}else{s.innerHTML='';s.style.display='none'}},
 npP:t=>{const p=prod(+t.value);$('#nv').innerHTML=varOpts(p)||'<option value="">—</option>'}
};
