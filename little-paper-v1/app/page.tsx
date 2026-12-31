'use client';
import {useEffect,useMemo,useState} from 'react';
type Product={id:string;name:string;category:string;price:number;stock:number;emoji:string;imageUrl?:string;description?:string};
const initial:Product[]=[
{id:'p1',name:'Cloud Notes Notebook',category:'Notebooks',price:4500,stock:12,emoji:'📓'},
{id:'p2',name:'Pastel Gel Pen Set',category:'Pens & Pencils',price:3500,stock:20,emoji:'🖊️'},
{id:'p3',name:'Tiny Dreams Sticker Pack',category:'Stickers',price:2500,stock:8,emoji:'🌷'},
{id:'p4',name:'Blue Ribbon Gift Set',category:'Gifts',price:12000,stock:5,emoji:'🎁'},
{id:'p5',name:'Daily Planner',category:'Notebooks',price:6500,stock:7,emoji:'📔'},
{id:'p6',name:'Washi Tape Trio',category:'Stickers',price:4000,stock:15,emoji:'🎀'},
{id:'p7',name:'Highlighter Duo',category:'Pens & Pencils',price:3000,stock:0,emoji:'🖍️'},
{id:'p8',name:'Mini Gift Pouch',category:'Gifts',price:5500,stock:9,emoji:'🛍️'}];
export default function Home(){
const [products,setProducts]=useState<Product[]>([]);
const [loading,setLoading]=useState(true);
const [loadError,setLoadError]=useState(false);
useEffect(()=>{
fetch('/api/products')
.then(response=>{
if(!response.ok) throw new Error('Failed to load products');
return response.json();
})
.then(data=>{
setProducts(data.map((p:Product)=>({...p,emoji:'📦'})));
})
.catch(()=>setLoadError(true))
.finally(()=>setLoading(false));
},[]);
const [cart,setCart]=useState<Record<string,number>>({});const [category,setCategory]=useState('All');const [showCart,setShowCart]=useState(false);const [sent,setSent]=useState(false);const [telegramUrl,setTelegramUrl]=useState('');const [sending,setSending]=useState(false);const [form,setForm]=useState({name:'',phone:'',city:'MDY',address:'',payment:'KPay',delivery:'COD',note:''});
const items=useMemo(()=>products.filter(p=>(category==='All'||p.category===category)&&p.stock>0),[products,category]);const selected=products.filter(p=>cart[p.id]);const total=selected.reduce((s,p)=>s+p.price*cart[p.id],0);const count=Object.values(cart).reduce((a,b)=>a+b,0);const update=(k:string,v:string)=>setForm(f=>({...f,[k]:v}));
function add(p:Product){setCart(c=>({...c,[p.id]:Math.min((c[p.id]||0)+1,p.stock)}));setSent(false)}
async function sendOrder(){
  if(!form.name || !form.phone || !selected.length) { alert('Name, phone and at least one product are required.'); return; }
  if(sending) return;
  setSending(true);

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name,
        phone: form.phone,
        city: form.city,
        address: form.address,
        delivery: form.delivery,
        payment: form.payment,
        note: form.note,
        items: selected.map(p => ({
          id: p.id,
          quantity: cart[p.id]
        }))
      })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || 'Order could not be created.');
      return;
    }

    const lines = selected.map(p =>
      `${p.name} x${cart[p.id]} = ${(p.price * cart[p.id]).toLocaleString()} MMK`
    ).join('\n');

    const msg = `LITTLE PAPER — NEW ORDER
Order No: ${data.order.orderNo}

Customer: ${form.name}
Phone: ${form.phone}
City: ${form.city}
Address: ${form.address}
Delivery: ${form.delivery}
Payment: ${form.payment}

ITEMS
${lines}

TOTAL: ${total.toLocaleString()} MMK
Note: ${form.note}

Please confirm stock and order with customer.`;

    setTelegramUrl(`https://t.me/littelpaperadmin?text=${encodeURIComponent(msg)}`);
    setSent(true);
  } catch (error) {
    alert('Connection error. Please try again.');
  } finally {
    setSending(false);
  }
}
return <><header className="top"><div className="wrap nav"><a className="brand" href="/">Little Paper ♡</a><nav className="navlinks"><a href="#shop">Shop</a><a href="#about">About</a><button className="outline cartlink" onClick={()=>setShowCart(true)}>Bag ({count})</button></nav></div></header><main className="wrap"><section className="hero"><div><div className="eyebrow">Stationery · Gifts · Little joys</div><h1>Make your day<br/>a little prettier ♡</h1><p>Find your everyday favorites, thoughtful gifts and tiny things that make you smile.</p><button className="pill" onClick={()=>document.getElementById('shop')?.scrollIntoView({behavior:'smooth'})}>Explore the shop →</button></div><div className="hero-art">📘 ✏️ 🌷 🎀</div></section><section id="shop"><div className="sectionhead"><div><div className="eyebrow">Curated with love</div><h2>Shop our collection</h2></div><span className="muted">Prices in MMK</span></div><div className="categories">{['All','Notebooks','Pens & Pencils','Stickers','Gifts'].map(c=><button key={c} className={`chip ${category===c?'active':''}`} onClick={()=>setCategory(c)}>{c}</button>)}</div>{loading?<p>Loading products...</p>:loadError?<p>Product များ ရယူ၍မရပါ။ ပြန်စမ်းကြည့်ပါ။</p>:items.length===0?<p className="muted">Product မရှိသေးပါ။</p>:<div className="grid" style={{marginTop:18}}>{items.map(p=><article className="product" key={p.id}><div className="productpic">{p.emoji}</div><div className="productbody"><h3>{p.name}</h3><div className="price">{p.price.toLocaleString()} MMK</div><div className="stock">{p.stock} in stock</div><button className="add" onClick={()=>add(p)}>{cart[p.id]?'Add one more':'Add to bag'} {cart[p.id]?`(${cart[p.id]})`:''}</button></div></article>)}</div>}</section><section id="about" className="sectionhead" style={{marginTop:45}}><div><h2>A little note from us ♡</h2><p className="muted">Browse and collect your favorites. Your order will be sent to our admin for stock confirmation.</p></div></section></main><footer className="footer">Little Paper Stationery & Gifts · A little joy in every page.</footer>
{showCart&&<div style={{position:'fixed',inset:0,background:'#17384b66',zIndex:5,display:'grid',placeItems:'center',padding:14}}><div className="panel" style={{width:'min(620px,100%)',maxHeight:'92vh',overflow:'auto'}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><h2 style={{fontFamily:'Nunito',color:'var(--navy)',marginTop:0}}>Your shopping bag ♡</h2><button className="outline" onClick={()=>setShowCart(false)}>Close</button></div>{!selected.length?<p className="muted">Your bag is empty. Add something lovely!</p>:<>{selected.map(p=><div className="cartline" key={p.id}><div><b>{p.name}</b><div className="muted">{p.price.toLocaleString()} MMK each</div></div><div style={{textAlign:'right'}}><button className="chip" onClick={()=>setCart(c=>({...c,[p.id]:Math.max(0,c[p.id]-1)}))}>−</button> {cart[p.id]} <button className="chip" onClick={()=>add(p)}>+</button><div className="price">{(p.price*cart[p.id]).toLocaleString()} MMK</div></div></div>)}<h3 style={{textAlign:'right',color:'var(--navy)'}}>Total: {total.toLocaleString()} MMK</h3><h3>Order details</h3><div className="formgrid"><label className="field">Name<input value={form.name} onChange={e=>update('name',e.target.value)} placeholder="Your name"/></label><label className="field">Phone<input value={form.phone} onChange={e=>update('phone',e.target.value)} placeholder="09..."/></label><label className="field">City<select value={form.city} onChange={e=>update('city',e.target.value)}><option value="MDY">Mandalay (MDY)</option><option value="YGN">Yangon (YGN)</option><option value="Other">Other</option></select></label><label className="field">Delivery<select value={form.delivery} onChange={e=>update('delivery',e.target.value)}><option>COD</option><option>Arrange with admin</option></select></label><label className="field">Payment<select value={form.payment} onChange={e=>update('payment',e.target.value)}><option>KPay</option><option>WavePay</option><option>Cash on Delivery</option></select></label><label className="field">Address<input value={form.address} onChange={e=>update('address',e.target.value)} placeholder="Township / street"/></label></div><label className="field" style={{marginTop:12}}>Note<textarea value={form.note} onChange={e=>update('note',e.target.value)} rows={2} placeholder="Optional note"/></label><div className="notice" style={{marginTop:13}}>Order တင်ပြီးနောက် Admin က ပစ္စည်းလက်ကျန်၊ ဈေးနှုန်းနဲ့ ပို့ဆောင်ရေးကို ပြန်လည်အတည်ပြုပေးပါမယ်။ ဤအဆင့်တွင် ငွေပေးချေမှု မပြုလုပ်ရသေးပါ။</div><button className="pill" style={{width:'100%',marginTop:14}} onClick={sendOrder} disabled={sending}>{sending?'Submitting order...':'Submit order to Admin'}</button>{sent&&<div className="success" style={{marginTop:14}}>Order ကို Website Database ထဲ သိမ်းပြီးပါပြီ။ Telegram ကိုဖွင့်ပြီး စာသားကိုစစ်ဆေးကာ Send နှိပ်ပေးပါ။<a className="pill" style={{display:'block',textAlign:'center',textDecoration:'none',marginTop:12}} href={telegramUrl} target="_blank" rel="noreferrer">Open Telegram & Send Order ↗</a></div>}</>}</div></div>}</>}
