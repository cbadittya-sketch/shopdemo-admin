/* ---------- extra actions: ranges, paging, login, language ---------- */
Object.assign(A,{
 rg:v=>{RG.key=v;if(v=='custom'){const r=rangeOf();RG.from=RG.from||new Date(today.getFullYear(),today.getMonth(),1);RG.to=RG.to||today}Object.keys(PG).forEach(k=>PG[k]=0);rr()},
 pg:v=>{const [k,d]=v.split('|');PG[k]=(PG[k]||0)+ +d;L[view]?L[view]():rr();const t=$('#main .tw');if(t)t.scrollIntoView({block:'start',behavior:'smooth'})},
 cols:()=>$('#colsd').classList.toggle('open'),
 todo:v=>{const [p,st]=v.split('|');if(st&&st.startsWith('risk:')){of.risk=st.slice(5);of.st='All';RG.key='all'}else if(st&&st.startsWith('dv:')){dvf=st.slice(3);RG.key='30d'}else if(st){of.st=st;of.risk='All';RG.key='all'}PG.orders=0;A.go(p)},
 umenu:()=>{const m=$('#umenu');m.innerHTML=`<div class="gh">${esc(me.name)} · ${esc(me.role)}</div><div class="gh" style="padding-top:0">${esc(me.email)}</div>${can('store-settings')?'<button data-a="go" data-v="store-settings">Store settings</button>':''}<button data-a="switchUser">Switch account</button><button data-a="logout">Sign out</button>`;m.classList.toggle('open')},
 logout:()=>{$('#umenu').classList.remove('open');logs.unshift({who:me.name,m:'Signed out',t:new Date()});showLogin()},
 switchUser:()=>A.logout(),
 demoUser:v=>{const u=staff.find(x=>x.email==v);if(u)signIn(u)},
 forgot:()=>{$('#lerr').textContent='In the live system a reset link is sent to your email. For this demo the password is demo1234.'},
});

/* ---------- mobile: label table cells from their header ---------- */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.tw>table:not(.keep) tbody td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan||1;const h=c.closest('table').querySelector('thead tr');c.dataset.l=h&&h.cells[i]?h.cells[i].textContent.trim():''}}).observe(document.body,{childList:true,subtree:true});
/* ---------- events ---------- */
document.addEventListener('click',e=>{
  if(e.target.id=='ov'){closeM();return}if(e.target.id=='scrim'){closeDr();return}
  const el=e.target.closest('[data-a]'),bw=e.target.closest('.bellw');
  if(!e.target.closest('.srch'))$('#sres').classList.remove('open');
  $$('.bellw .drop.open').forEach(d=>{if(!bw||!bw.contains(d)||(el&&!['bell','umenu','cols'].includes(el.dataset.a)))d.classList.remove('open')});
  if(el&&!el.disabled&&A[el.dataset.a])A[el.dataset.a](el.dataset.v,el);
});
document.addEventListener('input',e=>{const t=e.target,k=t.dataset.i;
  if(t.id=='gq')gsearch(t.value);else if(k=='oq'){of.q=t.value;PG.orders=0;L.orders()}else if(k=='pq'){pf.q=t.value;L.products()}else if(k=='cq'){cf.q=t.value;PG.cust=0;L.customers()}else if(k=='iq'){iq=t.value;L.inventory()}else if(k=='posq'){posQ=t.value;L.pos()}else if(k=='tend')posChange()});
document.addEventListener('change',e=>{const t=e.target,c=t.dataset.c;
  if(t.id=='fi'&&t.files[0]){if(pimg&&pimg.startsWith('blob:'))URL.revokeObjectURL(pimg);pimg=URL.createObjectURL(t.files[0]);$('#fil').textContent=t.files[0].name+' attached';return}
  if(!c)return;
  const H={
   opay:()=>{of.pay=t.value;PG.orders=0;L.orders()},ostore:()=>{of.store=t.value=='All'?'All':+t.value;PG.orders=0;L.orders()},osort:()=>{of.sort=t.value;PG.orders=0;L.orders()},
   ocol:()=>{t.checked?ocols.add(t.dataset.k):ocols.delete(t.dataset.k);L.orders()},
   rgFrom:()=>{const d=pymd(t.value);if(!d)return;const r=rangeOf();RG.key='custom';RG.from=d;RG.to=sod(r[1]);if(RG.from>RG.to)RG.to=RG.from;Object.keys(PG).forEach(k=>PG[k]=0);rr()},
   rgTo:()=>{const d=pymd(t.value);if(!d)return;const r=rangeOf();RG.key='custom';RG.from=sod(r[0]);RG.to=d;if(RG.from>RG.to)RG.from=RG.to;Object.keys(PG).forEach(k=>PG[k]=0);rr()},
   ck:()=>{t.checked?sel.add(+t.dataset.id):sel.delete(+t.dataset.id);L.orders()},
   ckall:()=>{page('orders',oFiltered()).forEach(o=>t.checked?sel.add(o.id):sel.delete(o.id));L.orders()},
   pcat:()=>{pf.cat=t.value=='All'?'All':+t.value;L.products()},pst:()=>{pf.st=t.value;L.products()},
   pub:()=>{const p=prod(+t.dataset.id);p.status=t.checked?'Active':'Draft';toast(p.name+(t.checked?' is live':' moved to drafts'))},
   invLow:()=>{invLow=t.checked;L.inventory()},lowAt:()=>{store.lowAt=Math.max(1,+t.value||10);L.inventory();renderNav()},
   gw:()=>{const g=gateways[t.dataset.i];g.on=t.checked;toast(g.name+(g.on?' enabled at checkout':' disabled'));rr()},
   cpOn:()=>{const k=coupons[t.dataset.i];if(k.exp<today){t.checked=false;toast('Change the expiry date to reactivate');return}k.on=t.checked;toast(k.code+(k.on?' activated':' paused'))},
   bOn:()=>{banners[t.dataset.i].on=t.checked;toast(t.checked?'Banner shown':'Banner hidden')},
   zfee:()=>{zones[t.dataset.i].fee=Math.max(0,+t.value||0)},free:()=>{freeOver=Math.max(0,+t.value||0)},
   cOn:()=>{const k=couriers[t.dataset.i];k.on=t.checked;if(!k.on&&defCourier==k.name){const n=couriers.find(x=>x.on);defCourier=n?n.name:''}rr()},
   sRole:()=>{staff[t.dataset.i].role=t.value;log(`Changed ${staff[t.dataset.i].name}'s role to ${t.value}`);toast('Role updated')},
   sOn:()=>{const s=staff[t.dataset.i];if(s==me){t.checked=true;toast("You can't suspend your own account");return}s.on=t.checked;log(`${t.checked?'Restored':'Suspended'} access for ${s.name}`);toast(t.checked?'Access restored':'Access suspended. They can no longer sign in.')},
   perm:()=>{const r=perms[t.dataset.r],m=t.dataset.m;t.checked?r.push(m):r.splice(r.indexOf(m),1);log(`${t.checked?'Allowed':'Removed'} ${m} for ${t.dataset.r}`);renderNav();toast(`${t.dataset.r}: ${m} ${t.checked?'allowed':'removed'}. Applies at their next page load.`)},
   region:()=>{try{localStorage.setItem('sd_region',t.value)}catch(e){}toast('Switching region…');setTimeout(()=>location.reload(),300)},
   nt:()=>{store.notify[t.dataset.k]=t.checked},guest:()=>{store.guest=t.checked},maint:()=>{store.maint=t.checked;toast(t.checked?'Store is in maintenance mode':'Store is live')}
  };if(H[c])H[c]();else if(H2[c])H2[c](t);else if(H3[c])H3[c](t);
});
document.addEventListener('keydown',e=>{if(e.key=='Escape'){closeM();closeDr();$$('.drop.open').forEach(d=>d.classList.remove('open'))}});
window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
{let su=null;try{su=sessionStorage.getItem('sd_user')}catch(e){}const u=su&&staff.find(x=>x.email==su&&x.on);if(u){me=u;go(location.hash.slice(1)||'dashboard')}else showLogin()}
if(location.search.includes('debug'))window.__d={orders,products,ledger,balance,customers,vStock};
