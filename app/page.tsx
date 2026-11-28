"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Product = {
  id: string; name: string; tribe: string; pattern: string; size: string;
  material: string; price: number; art: number; tag: string; description: string;
};
type CartLine = { product: Product; quantity: number };

const categories = ["همه نقش‌ها", "تکه", "یموت", "سالور", "ارساری", "بازوبندی", "شاه‌بازوبندی"];
const products: Product[] = [
  { id: "GN-101", name: "آفتاب‌گل تکه", tribe: "تکه", pattern: "گل تکه", size: "۲ × ۳ متر", material: "پشم دست‌ریس", price: 48500000, art: 1, tag: "انتخاب هنرمند", description: "ترکیبی از گل‌های هندسی تکرارشونده با زمینه‌ای لاکی و حاشیه‌های ظریف. این نمونه برای نمایش شیوهٔ چیدمان نقش تکه در مجموعهٔ فروشگاه طراحی شده است." },
  { id: "GN-102", name: "لاله‌زار یموت", tribe: "یموت", pattern: "گل یموت", size: "۱٫۵ × ۲٫۲ متر", material: "پشم طبیعی", price: 36200000, art: 2, tag: "نقش شاخص", description: "الهام‌گرفته از مدالیون‌های چندضلعی و لبه‌دار در نمونه‌های یموت؛ با قاب‌بندی متراکم و رنگ‌های گرم." },
  { id: "GN-103", name: "سالورِ سرخ", tribe: "سالور", pattern: "گل سالور", size: "۲ × ۲٫۸ متر", material: "پشم و ابریشم", price: 59700000, art: 3, tag: "بافت ویژه", description: "برداشتی از گل‌های چندبخشی سالور با تضاد رنگی لاکی، کرم و سبز تیره. جزئیات نهایی هر فرش باید با عکس محصول واقعی جایگزین شود." },
  { id: "GN-104", name: "قاب سبز ارساری", tribe: "ارساری", pattern: "قاب هندسی", size: "۱٫۷ × ۲٫۴ متر", material: "پشم دست‌ریس", price: 41800000, art: 4, tag: "کلاسیک", description: "چیدمان مدالیون‌های هندسی و حاشیهٔ برجسته، با الهام از نمونه‌های ارساری در مجموعه‌های موزه‌ای." },
  { id: "GN-105", name: "بازوبندیِ دو‌رنگ", tribe: "یموت", pattern: "بازوبندی", size: "۱ × ۱٫۵ متر", material: "پشم طبیعی", price: 19800000, art: 5, tag: "قطعهٔ خاص", description: "نمونه‌ای نمایشی از نقش‌بندی بازوبندی؛ نام و انتساب دقیق نقش در زمان ثبت محصول باید توسط فروشنده تأیید شود." },
  { id: "GN-106", name: "شاه‌بازوبندی", tribe: "تکه", pattern: "شاه‌بازوبندی", size: "۲ × ۳ متر", material: "پشم و پنبه", price: 52800000, art: 6, tag: "کالکشن ویژه", description: "ترکیبی نمایشی از قاب‌های پی‌درپی و نقش‌های مرکزی؛ عنوان محصول قابل ویرایش است و برای نسخهٔ نهایی باید با بافنده تطبیق داده شود." }
];

const formatPrice = (value: number) => new Intl.NumberFormat("fa-IR").format(value);
const readStored = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch { return fallback; }
};

export default function HomePage() {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [activeCategory, setActiveCategory] = useState("همه نقش‌ها");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    setCart(readStored<CartLine[]>("golnaghs-cart", []));
    setFavorites(readStored<string[]>("golnaghs-favorites", []));
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("golnaghs-cart", JSON.stringify(cart)); }, [cart, ready]);
  useEffect(() => { if (ready) localStorage.setItem("golnaghs-favorites", JSON.stringify(favorites)); }, [favorites, ready]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const visibleProducts = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase("fa");
    const filtered = products.filter((product) => {
      const matchesCategory = activeCategory === "همه نقش‌ها" || product.tribe === activeCategory || product.pattern === activeCategory;
      const haystack = [product.name, product.tribe, product.pattern, product.material].join(" ").toLocaleLowerCase("fa");
      return matchesCategory && (!query || haystack.includes(query));
    });
    if (sortBy === "low") return [...filtered].sort((a, b) => a.price - b.price);
    if (sortBy === "high") return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [activeCategory, searchTerm, sortBy]);

  const cartCount = cart.reduce((total, line) => total + line.quantity, 0);
  const cartTotal = cart.reduce((total, line) => total + line.product.price * line.quantity, 0);

  const addToCart = (product: Product) => {
    setCart((current) => {
      const exists = current.find((line) => line.product.id === product.id);
      return exists
        ? current.map((line) => line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { product, quantity: 1 }];
    });
    setToast("به سبد خرید اضافه شد");
    setCartOpen(true);
  };
  const toggleFavorite = (id: string) => {
    const isSaved = favorites.includes(id);
    setFavorites((current) => isSaved ? current.filter((item) => item !== id) : [...current, id]);
    setToast(isSaved ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد");
  };
  const changeQuantity = (id: string, amount: number) => {
    setCart((current) => current.map((line) => line.product.id === id ? { ...line, quantity: Math.max(1, line.quantity + amount) } : line));
  };
  const removeFromCart = (id: string) => setCart((current) => current.filter((line) => line.product.id !== id));
  const submitCheckout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCheckoutOpen(false);
    setToast("این نسخه پیش‌نمایش است؛ سفارش در سرور ذخیره یا پرداختی انجام نشد.");
  };

  return (
    <main>
      <div className="announcement">
        <span>هنر دست، میراث ماندگار</span><span className="announcement-separator">✦</span>
        <span>هر فرش، یک روایت یگانه</span><span className="announcement-note">کالکشن نمایشی · قیمت‌ها نمونه‌اند</span>
      </div>

      <header className="site-header">
        <a className="brand" href="#" aria-label="گل‌نقش، صفحهٔ اصلی">
          <span className="brand-mark">گ</span><span className="brand-copy"><strong>گل‌نقش</strong><small>خانهٔ فرش ترکمن</small></span>
        </a>
        <nav className="main-nav" aria-label="ناوبری اصلی">
          <a href="#collections">کالکشن‌ها</a><a href="#patterns">شناخت نقش‌ها</a><a href="#story">داستان بافت</a><a href="#contact">ارتباط با ما</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="جست‌وجو" onClick={() => { setSearchOpen(!searchOpen); document.getElementById("collections")?.scrollIntoView({ behavior: "smooth" }); }}>⌕</button>
          <button className="icon-button favorite-action" aria-label="علاقه‌مندی‌ها" onClick={() => setToast(favorites.length ? formatPrice(favorites.length) + " نقش در علاقه‌مندی‌ها دارید" : "هنوز نقشی ذخیره نکرده‌اید")}>♡<span className="action-count">{favorites.length}</span></button>
          <button className="cart-button" onClick={() => setCartOpen(true)} aria-label="باز کردن سبد خرید"><span className="cart-icon">▱</span><span>سبد خرید</span><b>{cartCount}</b></button>
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <img className="hero-image" src="https://www.turkmenistan.gov.tm/storage/app/media/Images/2023/05-2023/28052023/KOWER/28052023-007.jpg" alt="یک بانوی ترکمن در کنار دخترش هنگام بافت فرش روی دار" />
        <div className="hero-vignette" />
        <div className="hero-threads" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <div className="hero-content">
          <span className="eyebrow light-eyebrow"><span /> هنرِ زندهٔ ترکمن</span>
          <h1 id="hero-title">هر گره،<br /><em>روایتی از یک سرزمین</em></h1>
          <p>از دستان هنرمند بافنده تا خانهٔ شما؛ نقش‌هایی که با صبر، رنگ و خاطره جان گرفته‌اند.</p>
          <div className="hero-actions"><a href="#collections" className="button button-gold">دیدن فرش‌ها <span>←</span></a><a href="#story" className="hero-text-link">داستان هر نقش <span>↗</span></a></div>
          <div className="hero-caption"><span className="caption-line" /> گره به گره، با عشق و اصالت</div>
        </div>
        <div className="hero-seal" aria-hidden="true"><span>✳</span><small>HAND<br />WOVEN</small></div><a className="hero-credit" href="https://www.turkmenistan.gov.tm/en/post/72632/turkmen-carpet-man-made-miracle" target="_blank" rel="noreferrer">تصویر مرجع: وب‌سایت دولت ترکمنستان</a>
      </section>

      <section className="heritage-strip" id="patterns">
        <div className="heritage-intro"><span className="mini-kicker">ریشه در سنت</span><strong>زبانِ نقش‌ها را بشناسید</strong></div>
        <div className="heritage-item"><span className="heritage-symbol">✥</span><div><strong>گل تکه</strong><small>مدالیون‌های هندسی</small></div></div>
        <div className="heritage-item"><span className="heritage-symbol">✣</span><div><strong>گل یموت</strong><small>چندضلعی‌های دندانه‌دار</small></div></div>
        <div className="heritage-item"><span className="heritage-symbol">✤</span><div><strong>نقش سالور</strong><small>ترکیب‌های چندبخشی</small></div></div>
        <div className="heritage-item"><span className="heritage-symbol">❖</span><div><strong>حاشیه و قاب</strong><small>مرزبندیِ روایت</small></div></div>
      </section>

      <section className="collection-section section-shell" id="collections">
        <div className="section-heading">
          <div><span className="eyebrow"><span /> انتخابی از جهان ترکمن</span><h2>نقش‌هایی برای <em>ماندن</em></h2><p>هر بافته، با هندسه و رنگی که داستان خودش را روایت می‌کند.</p></div>
          <div className="collection-side-note"><span>۰۱ / ۰۳</span><span className="side-rule" /> دست‌باف · اصیل · ماندگار</div>
        </div>
        <div className="shop-toolbar">
          <div className="filter-list" role="group" aria-label="فیلتر نقش‌ها">
            {categories.map((category) => <button key={category} className={activeCategory === category ? "filter-chip active" : "filter-chip"} onClick={() => setActiveCategory(category)}>{category}</button>)}
          </div>
          <div className="toolbar-tools">
            {searchOpen && <input className="search-input" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="جست‌وجوی نقش یا فرش..." aria-label="جست‌وجوی فرش" autoFocus />}
            <label className="sort-label"><span>مرتب‌سازی</span><select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="مرتب‌سازی محصولات"><option value="featured">پیشنهاد گل‌نقش</option><option value="low">ارزان‌ترین</option><option value="high">گران‌ترین</option></select></label>
          </div>
        </div>
        <div className="product-grid">
          {visibleProducts.map((product, index) => (
            <article className="product-card" key={product.id}>
              <div className="product-visual-wrap">
                <button className="product-visual" onClick={() => setSelected(product)} aria-label={"مشاهدهٔ " + product.name}>
                  <div className={"rug-art rug-art--" + product.art}><div className="rug-border"><div className="rug-field"><span className="rug-gul">✥</span><span className="rug-gul small-gul">✣</span><span className="rug-gul">✥</span></div></div></div>
                </button>
                <span className="product-tag">{product.tag}</span>
                <button className={favorites.includes(product.id) ? "save-button saved" : "save-button"} onClick={() => toggleFavorite(product.id)} aria-label="ذخیره در علاقه‌مندی‌ها">{favorites.includes(product.id) ? "♥" : "♡"}</button>
                <span className="product-index">۰{index + 1}</span>
              </div>
              <div className="product-meta"><div><span className="product-tribe">{product.tribe} <i>·</i> {product.pattern}</span><h3>{product.name}</h3></div><button className="quick-add" onClick={() => addToCart(product)} aria-label="افزودن به سبد خرید">+</button></div>
              <div className="product-footer"><span>{product.size} <i>·</i> {product.material}</span><strong>{formatPrice(product.price)} <small>تومان</small></strong></div>
              <button className="details-link" onClick={() => setSelected(product)}>مشاهده جزئیات <span>←</span></button>
            </article>
          ))}
        </div>
        {visibleProducts.length === 0 && <div className="empty-state">نقشی با این مشخصات پیدا نشد. فیلتر دیگری را امتحان کنید.</div>}
        <div className="catalog-footer"><span>نمایش {formatPrice(visibleProducts.length)} از {formatPrice(products.length)} نمونه</span><span className="catalog-decoration">✳</span><span>برای کالکشن کامل با ما در ارتباط باشید</span></div>
      </section>

      <section className="story-section" id="story"><div className="story-pattern" aria-hidden="true" />
        <div className="story-inner"><div className="story-number">۰۲ <span>—</span> ۰۳</div>
          <div className="story-copy"><span className="eyebrow light-eyebrow"><span /> از دلِ دار قالی</span><h2>زمان می‌گذرد؛<br /><em>نقش می‌ماند.</em></h2><p>پشت هر فرش، ساعت‌ها تمرکز، انتخاب رنگ و تکرار دقیق گره‌هاست. اینجا تنها یک کالا نمی‌بینید؛ بافتی از حافظه و مهارت را به خانه می‌برید.</p><a className="story-link" href="#contact">با جهان بافندگان آشنا شوید <span>↗</span></a></div>
          <div className="story-seal"><span>گل‌نقش</span><b>از دست تا دل</b><i>✥</i></div>
        </div>
      </section>

      <section className="service-row section-shell">
        <div className="service-item"><span className="service-icon">✦</span><div><strong>انتخاب با آگاهی</strong><small>معرفی نقش، اندازه و جنس بافته</small></div></div>
        <div className="service-item"><span className="service-icon">⌂</span><div><strong>مشاوره پیش از خرید</strong><small>راهنمای انتخاب متناسب با فضا</small></div></div>
        <div className="service-item"><span className="service-icon">❋</span><div><strong>احترام به هنر بافنده</strong><small>روایت و معرفی ریشهٔ هر نقش</small></div></div>
      </section>

      <footer className="site-footer" id="contact">
        <div className="footer-main">
          <div className="footer-brand"><a className="brand brand-light" href="#"><span className="brand-mark">گ</span><span className="brand-copy"><strong>گل‌نقش</strong><small>خانهٔ فرش ترکمن</small></span></a><p>فرش، تنها برای پوشاندن زمین نیست؛ برای زنده نگه‌داشتن روایت‌هاست.</p></div>
          <div className="footer-links"><strong>دسترسی سریع</strong><a href="#collections">همهٔ فرش‌ها</a><a href="#patterns">شناخت نقش‌ها</a><a href="#story">داستان بافت</a></div>
          <div className="footer-contact"><strong>در تماس بمانیم</strong><p>برای سفارش اختصاصی، مشاوره و دریافت اطلاعات بافته‌ها پیام دهید.</p><a href="mailto:hello@golnaghs.example">hello@golnaghs.example</a><small>اطلاعات تماس نمونه است و باید با اطلاعات فروشگاه جایگزین شود.</small></div>
          <div className="footer-stamp">✥<small>هنر<br />ماندگار</small></div>
        </div>
        <div className="footer-bottom"><span>© ۱۴۰۵ گل‌نقش · نسخهٔ نمایشی فروشگاه</span><span>ساخته‌شده با احترام به هنر قالی‌بافی ترکمن</span></div>
      </footer>

      {cartOpen && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
        <aside className="drawer" aria-label="سبد خرید">
          <div className="drawer-head"><div><span className="mini-kicker">انتخاب شما</span><h2>سبد خرید <small>({formatPrice(cartCount)})</small></h2></div><button className="close-button" onClick={() => setCartOpen(false)} aria-label="بستن">×</button></div>
          {cart.length === 0 ? <div className="drawer-empty"><span>▱</span><strong>سبد شما هنوز خالی است</strong><p>از میان نقش‌ها، بافته‌ای را انتخاب کنید.</p><button className="button button-dark" onClick={() => { setCartOpen(false); document.getElementById("collections")?.scrollIntoView({ behavior: "smooth" }); }}>دیدن کالکشن</button></div> :
            <><div className="cart-lines">{cart.map((line) => <div className="cart-line" key={line.product.id}><div className={"mini-rug rug-art--" + line.product.art}><span>✥</span></div><div className="cart-line-info"><strong>{line.product.name}</strong><small>{line.product.size}</small><b>{formatPrice(line.product.price)} تومان</b><div className="quantity-control"><button onClick={() => changeQuantity(line.product.id, -1)} aria-label="کم کردن">−</button><span>{formatPrice(line.quantity)}</span><button onClick={() => changeQuantity(line.product.id, 1)} aria-label="زیاد کردن">+</button><button className="remove-line" onClick={() => removeFromCart(line.product.id)}>حذف</button></div></div></div>)}</div><div className="drawer-total"><div><span>جمع نمونه</span><strong>{formatPrice(cartTotal)} تومان</strong></div><small>هزینهٔ ارسال و قیمت نهایی پس از تأیید فروشنده مشخص می‌شود.</small><button className="button button-gold full-button" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>ادامهٔ فرایند سفارش <span>←</span></button></div></>}
        </aside>
      </div>}

      {checkoutOpen && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCheckoutOpen(false); }}>
        <section className="checkout-modal" aria-label="اطلاعات سفارش"><div className="drawer-head"><div><span className="mini-kicker">گام پایانی</span><h2>اطلاعات تماس و ارسال</h2></div><button className="close-button" onClick={() => setCheckoutOpen(false)} aria-label="بستن">×</button></div>
          <div className="demo-notice">حالت پیش‌نمایش: درگاه پرداخت و ذخیرهٔ سفارش هنوز به سرویس واقعی متصل نشده‌اند.</div>
          <form onSubmit={submitCheckout} className="checkout-form">
            <label>نام و نام خانوادگی<input required minLength={3} placeholder="نام گیرنده" /></label>
            <label>شماره تماس<input required inputMode="tel" pattern="[0-9۰-۹+\\- ]{8,16}" placeholder="۰۹۱۲..." /></label>
            <label>شهر<input required placeholder="شهر محل تحویل" /></label>
            <label>نشانی کامل<textarea required rows={3} placeholder="نشانی و کد پستی" /></label>
            <div className="checkout-total"><span>جمع سبد نمونه</span><strong>{formatPrice(cartTotal)} تومان</strong></div>
            <button className="button button-dark full-button" type="submit">بررسی اطلاعات (بدون پرداخت)</button>
            <p className="form-footnote">با ثبت این فرم هیچ پرداختی انجام نمی‌شود و اطلاعات شما در سرور ذخیره نخواهد شد.</p>
          </form>
        </section>
      </div>}

      {selected && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
        <section className="product-modal" aria-label="جزئیات فرش"><button className="close-button modal-close" onClick={() => setSelected(null)} aria-label="بستن">×</button>
          <div className={"modal-rug rug-art--" + selected.art}><div className="rug-border"><div className="rug-field"><span className="rug-gul">✥</span><span className="rug-gul small-gul">✣</span><span className="rug-gul">✥</span></div></div></div>
          <div className="modal-copy"><span className="eyebrow"><span /> {selected.tribe} · {selected.pattern}</span><h2>{selected.name}</h2><p>{selected.description}</p><dl><div><dt>اندازه</dt><dd>{selected.size}</dd></div><div><dt>جنس</dt><dd>{selected.material}</dd></div><div><dt>شناسه</dt><dd>{selected.id}</dd></div></dl><strong className="modal-price">{formatPrice(selected.price)} <small>تومان · قیمت نمونه</small></strong><button className="button button-gold full-button" onClick={() => { addToCart(selected); setSelected(null); }}>افزودن به سبد خرید</button></div>
        </section>
      </div>}

      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}