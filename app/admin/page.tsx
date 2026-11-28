"use client";
import { useEffect, useState } from "react";

type Product = { sku:string; title:string; tribe_label:string; pattern_label:string; price_amount:string|number; inventory_quantity:number; is_published:boolean };
type Order = { order_number:string; status:string; total_amount:string|number; created_at:string; full_name:string; phone:string; shipping_address:{city?:string;address?:string} };
const money=(n:number|string)=>new Intl.NumberFormat("fa-IR").format(Number(n||0))+" تومان";

export default function AdminPage(){
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [authenticated,setAuthenticated]=useState(false);
  const [products,setProducts]=useState<Product[]>([]);
  const [orders,setOrders]=useState<Order[]>([]);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const load=async()=>{
    const [p,o]=await Promise.all([fetch("/api/admin/products"),fetch("/api/admin/orders")]);
    if(p.status===401){setAuthenticated(false);return;}
    const pd=await p.json();const od=await o.json();
    setProducts(pd.products||[]);setOrders(od.orders||[]);setAuthenticated(true);
  };
  useEffect(()=>{void load();},[]);
  const login=async(e:React.FormEvent)=>{
    e.preventDefault();setBusy(true);setError("");
    try{const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});const d=await r.json();if(!r.ok)throw new Error(d.error||"ورود ناموفق بود");setPassword("");await load();}
    catch(err){setError(err instanceof Error?err.message:"خطا در ورود");}
    finally{setBusy(false);}
  };
  const save=async(p:Product)=>{
    setBusy(true);setError("");
    try{const r=await fetch("/api/admin/products",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({sku:p.sku,price_amount:Number(p.price_amount),inventory_quantity:Number(p.inventory_quantity),is_published:p.is_published})});const d=await r.json();if(!r.ok)throw new Error(d.error||"ذخیره نشد");await load();}
    catch(err){setError(err instanceof Error?err.message:"خطا در ذخیره");}
    finally{setBusy(false);}
  };
  const changeOrderStatus=async(orderNumber:string,status:string)=>{
    const r=await fetch("/api/admin/orders",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderNumber,status})});
    const d=await r.json();if(!r.ok){setError(d.error||"تغییر وضعیت انجام نشد");return;}await load();
  };
  const logout=async()=>{await fetch("/api/admin/login",{method:"DELETE"});setAuthenticated(false);};
  if(!authenticated)return <main className="admin-page"><form className="admin-login" onSubmit={login}><span className="mini-kicker">گل‌نقش · مدیریت</span><h1>ورود مدیر فروشگاه</h1><label>ایمیل<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username"/></label><label>رمز عبور<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/></label>{error&&<p className="admin-error">{error}</p>}<button className="button button-dark full-button" disabled={busy}>{busy?"در حال بررسی…":"ورود امن"}</button></form></main>;
  return <main className="admin-page"><header className="admin-top"><div><span className="mini-kicker">پنل مدیریت</span><h1>مدیریت گل‌نقش</h1></div><button className="button button-dark" onClick={logout}>خروج</button></header>
    {error&&<p className="admin-error">{error}</p>}
    <section className="admin-section"><h2>کالاها و موجودی</h2><p>برای نمایش کالا در فروشگاه، موجودی و قیمت واقعی را وارد و گزینهٔ انتشار را فعال کنید.</p><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>کالا</th><th>قیمت (تومان)</th><th>موجودی</th><th>انتشار</th><th>ذخیره</th></tr></thead><tbody>{products.map(p=><tr key={p.sku}><td><b>{p.title}</b><small>{p.sku} · {p.tribe_label} / {p.pattern_label}</small></td><td><input type="number" min="0" value={p.price_amount} onChange={e=>setProducts(xs=>xs.map(x=>x.sku===p.sku?{...x,price_amount:e.target.value}:x))}/></td><td><input type="number" min="0" value={p.inventory_quantity} onChange={e=>setProducts(xs=>xs.map(x=>x.sku===p.sku?{...x,inventory_quantity:Number(e.target.value)}:x))}/></td><td><input type="checkbox" checked={p.is_published} onChange={e=>setProducts(xs=>xs.map(x=>x.sku===p.sku?{...x,is_published:e.target.checked}:x))}/></td><td><button className="admin-save" disabled={busy} onClick={()=>save(p)}>ذخیره</button></td></tr>)}</tbody></table></div></section>
    <section className="admin-section"><h2>سفارش‌ها</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>شماره سفارش</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th><th>نشانی</th></tr></thead><tbody>{orders.map(o=><tr key={o.order_number}><td>{o.order_number}<small>{new Date(o.created_at).toLocaleString("fa-IR")}</small></td><td>{o.full_name}<small>{o.phone}</small></td><td>{money(o.total_amount)}</td><td><select value={o.status} onChange={e=>changeOrderStatus(o.order_number,e.target.value)} disabled={!["paid","processing","shipped","completed"].includes(o.status)}><option value="paid">پرداخت‌شده</option><option value="processing">در حال آماده‌سازی</option><option value="shipped">ارسال‌شده</option><option value="completed">تکمیل‌شده</option><option value="cancelled">لغوشده</option><option value="refunded">بازپرداخت‌شده</option></select></td><td>{o.shipping_address?.city} — {o.shipping_address?.address}</td></tr>)}{orders.length===0&&<tr><td colSpan={5}>هنوز سفارشی ثبت نشده است.</td></tr>}</tbody></table></div></section>
    <p className="admin-note">اطلاعات مشتری فقط برای پردازش سفارش استفاده شود. وضعیت پرداخت تا زمان اتصال درگاه از طریق پنل بانکی بررسی می‌شود.</p>
  </main>;
}
