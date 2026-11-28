"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Product = {
  id: string; name: string; tribe: string; pattern: string; size: string;
  material: string; price: number; art: number; tag: string; description: string;
  story: string; reading: string; care: string;
};
type CartLine = { product: Product; quantity: number };

const categories = ["همه نقش‌ها", "تکه", "یموت", "سالور", "ارساری", "بازوبندی", "شاه‌بازوبندی"];
const products: Product[] = [
  { id: "GN-101", name: "آفتاب‌گل تکه", tribe: "تکه", pattern: "گل تکه", size: "۲ × ۳ متر", material: "پشم دست‌ریس", price: 48500000, art: 1, tag: "انتخاب هنرمند", description: "ترکیبی از گل‌های هندسی تکرارشونده با زمینه‌ای لاکی و حاشیه‌های ظریف. این نمونه برای نمایش شیوهٔ چیدمان نقش تکه در مجموعهٔ فروشگاه طراحی شده است.", story: "در نمونه‌های منسوب به تکه، گل‌های هشت‌ضلعی و تکرار منظم مدالیون‌ها بخش مهمی از زبان بصری فرش‌اند. موزه متروپولیتن یک فرش تکه از اوایل سده نوزدهم را بر پایه شکل ویژه گل‌ها به این گروه نسبت می‌دهد. این انتساب به همان شیء مشخص مربوط است، نه هر فرشی که گل هشت‌ضلعی دارد.", reading: "هندسهٔ منظم و تکرار گل‌ها می‌تواند در نگاه امروز یادآور پیوند، نظم و تداوم باشد؛ این برداشت، خوانش هنری است و نه معنای تاریخی قطعی.", care: "از نور مستقیم و رطوبت ماندگار دور نگه دارید؛ برای نظافت تخصصی از قالی‌شوی آشنا با الیاف طبیعی کمک بگیرید." },
  { id: "GN-102", name: "لاله‌زار یموت", tribe: "یموت", pattern: "گل یموت", size: "۱٫۵ × ۲٫۲ متر", material: "پشم طبیعی", price: 36200000, art: 2, tag: "نقش شاخص", description: "الهام‌گرفته از مدالیون‌های چندضلعی و لبه‌دار در نمونه‌های یموت؛ با قاب‌بندی متراکم و رنگ‌های گرم.", story: "در یک نمونهٔ یموت در مجموعهٔ موزه متروپولیتن، گل اصلی به شکل هشت‌ضلعی با لبه‌های دندانه‌دار و یک هشت‌ضلعی کوچک‌تر درون آن توصیف شده است. این جزئیات به همان نمونه مربوط است و در همهٔ بافته‌های یموت یکسان نیست.", reading: "لبه‌های پله‌ای و تکرار مدالیون‌ها چشم را در سطح فرش به حرکت درمی‌آورند؛ مثل ضرب‌آهنگی که در سراسر میدان بافته ادامه دارد.", care: "برای جلوگیری از سایش نامتقارن، هر چند وقت یک‌بار جهت قرارگیری فرش را تغییر دهید." },
  { id: "GN-103", name: "سالورِ سرخ", tribe: "سالور", pattern: "گل سالور", size: "۲ × ۲٫۸ متر", material: "پشم و ابریشم", price: 59700000, art: 3, tag: "بافت ویژه", description: "برداشتی از گل‌های چندبخشی سالور با تضاد رنگی لاکی، کرم و سبز تیره. جزئیات نهایی هر فرش باید با عکس محصول واقعی جایگزین شود.", story: "موزه متروپولیتن یک فرش اصلی سالور از اواخر سده هجدهم تا اوایل سده نوزدهم را ثبت کرده و توضیح می‌دهد که گل‌های سالور در بافته‌های گروه‌های دیگر نیز اقتباس شده‌اند. بنابراین شباهت نقش به‌تنهایی برای تعیین بافنده یا تبار کافی نیست.", reading: "تقارن چهارگانه و تکرار گل‌های کوچک می‌تواند حس تمرکز و شکوه ایجاد کند؛ این بخش، تفسیر بصری ما از ترکیب‌بندی است.", care: "پشم و ابریشم به روش‌های نگهداری متفاوت نیاز دارند؛ پیش از شست‌وشو جنس و ثبات رنگ را به متخصص بسپارید." },
  { id: "GN-104", name: "قاب سبز ارساری", tribe: "ارساری", pattern: "قاب هندسی", size: "۱٫۷ × ۲٫۴ متر", material: "پشم دست‌ریس", price: 41800000, art: 4, tag: "کلاسیک", description: "چیدمان مدالیون‌های هندسی و حاشیهٔ برجسته، با الهام از نمونه‌های ارساری در مجموعه‌های موزه‌ای.", story: "در فرش‌های ترکمن، میدان مرکزی معمولاً با حاشیه‌هایی در اندازه‌ها و ریتم‌های متفاوت قاب می‌شود. در نمونه‌های موزه‌ای ارساری نیز باید ساختار، جنس و جزئیات با هم بررسی شوند؛ یک قاب هندسی به‌تنهایی انتساب ارساری را ثابت نمی‌کند.", reading: "قاب‌های پی‌درپی، نگاه را از لبه به مرکز هدایت می‌کنند؛ انگار برای نقش اصلی، یک معماری کوچک ساخته شده است.", care: "لبه‌ها و ریشه‌ها را مرتب بررسی کنید؛ آسیب حاشیه اگر زود ترمیم نشود می‌تواند به میدان فرش گسترش یابد." },
  { id: "GN-105", name: "بازوبندیِ دو‌رنگ", tribe: "یموت", pattern: "بازوبندی", size: "۱ × ۱٫۵ متر", material: "پشم طبیعی", price: 19800000, art: 5, tag: "قطعهٔ خاص", description: "نمونه‌ای نمایشی از نقش‌بندی بازوبندی؛ نام و انتساب دقیق نقش در زمان ثبت محصول باید توسط فروشنده تأیید شود.", story: "«بازوبندی» در این فروشگاه نام یک خانوادهٔ بصری و دسته‌بندی فروش است. تا زمانی که نام محلی و انتساب آن از بافنده یا کارشناس همان بافته تأیید نشده، آن را نام قطعی تاریخی یک ایل یا دوره معرفی نمی‌کنیم.", reading: "تقسیم میدان به قاب‌ها یا قطعات تکرارشونده، در این نمونه خوانشی از نظم و پیوستگی ایجاد می‌کند؛ معنای نمادین قطعی برای آن ادعا نمی‌شود.", care: "پیش از خرید، دربارهٔ تراکم گره، نوع پشم، رنگرزی و وضعیت ریشه‌ها اطلاعات همان قطعه را دریافت کنید." },
  { id: "GN-106", name: "شاه‌بازوبندی", tribe: "تکه", pattern: "شاه‌بازوبندی", size: "۲ × ۳ متر", material: "پشم و پنبه", price: 52800000, art: 6, tag: "کالکشن ویژه", description: "ترکیبی نمایشی از قاب‌های پی‌درپی و نقش‌های مرکزی؛ عنوان محصول قابل ویرایش است و برای نسخهٔ نهایی باید با بافنده تطبیق داده شود.", story: "«شاه‌بازوبندی» در این مجموعه عنوان طبقه‌بندی موقت برای طرح‌های قاب‌دار است. نام‌گذاری و معنای تاریخی آن باید با گویش محلی، روایت بافنده و مستندات همان قطعه تطبیق داده شود؛ این صفحه آن را حقیقت قوم‌نگارانه قطعی عرضه نمی‌کند.", reading: "ترکیب قاب‌های تکراری با یک مرکز برجسته، حس حرکت از جزئیات به کلیت را می‌سازد؛ این برداشت، روایت طراحی گل‌نقش است.", care: "از تا کردن طولانی‌مدت روی یک خط ثابت پرهیز کنید و هنگام انبارش از رول مناسب و محیط خشک استفاده کنید." }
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
  const submitCheckout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      fullName: String(form.get("fullName") ?? ""),
      phone: String(form.get("phone") ?? ""),
      city: String(form.get("city") ?? ""),
      address: String(form.get("address") ?? ""),
      items: cart.map((line) => ({ sku: line.product.id, quantity: line.quantity }))
    };
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) { setToast(result.error || "ثبت سفارش انجام نشد"); return; }
      setCart([]);
      setCheckoutOpen(false);
      const payment = await fetch("/api/payments/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber: result.orderNumber }) });
      const paymentResult = await payment.json();
      if (payment.ok && paymentResult.redirectUrl) { window.location.assign(paymentResult.redirectUrl); return; }
      setToast("سفارش " + result.orderNumber + " ثبت شد. " + (paymentResult.error || "پرداخت آنلاین هنوز فعال نیست."));
    } catch {
      setToast("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    }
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
        <div className="loom-animation" role="img" aria-label="تصویرسازی متحرک بانوی ترکمن در حال بافت فرش روی دار قالی"><svg viewBox="0 0 440 520" aria-hidden="true"><g className="loom-frame" fill="none" stroke="#9b6840" strokeWidth="13" strokeLinecap="round"><path d="M62 48V463M378 48V463M45 58H395M45 454H395"/></g><g className="loom-warp" stroke="#e7d6ae" strokeWidth="1.5" opacity=".8"><path d="M110 100V415M125 100V415M140 100V415M155 100V415M170 100V415M185 100V415M200 100V415M215 100V415M230 100V415M245 100V415M260 100V415M275 100V415M290 100V415M305 100V415M320 100V415M335 100V415"/></g><g className="loom-carpet"><path d="M112 270H328V416H112Z" fill="#7c2830" stroke="#e4bd72" strokeWidth="5"/><path d="M125 283H315V403H125Z" fill="none" stroke="#e4bd72" strokeWidth="2" strokeDasharray="5 5"/><path d="M220 295l23 25-23 25-23-25Z M220 353l23 18-23 18-23-18Z" fill="#e8c77f"/><circle cx="220" cy="330" r="7" fill="#e8c77f"/></g><g className="weaver"><path d="M180 250Q160 185 187 132Q220 96 253 132Q277 174 260 250L286 420H144Z" fill="#9b3039" stroke="#e7c17b" strokeWidth="3"/><path d="M185 129Q185 80 222 75Q260 80 260 129Q243 148 220 147Q197 148 185 129" fill="#292522"/><path d="M183 112Q220 45 263 111L255 128Q220 108 188 132Z" fill="#a83235" stroke="#e5bd70" strokeWidth="3"/><circle cx="220" cy="129" r="29" fill="#c88b62"/><path d="M199 134Q220 146 241 134" stroke="#5c3328" strokeWidth="2" fill="none"/><g className="weaver-arms" fill="none" stroke="#c88b62" strokeWidth="17" strokeLinecap="round"><path d="M179 177Q137 203 124 270"/><path d="M260 177Q302 204 319 270"/></g></g><g className="loom-shuttle"><path d="M140 265Q220 245 300 265Q220 285 140 265Z" fill="#d9ad64" stroke="#5e3825" strokeWidth="3"/><path d="M157 265H283" stroke="#fff0c6" strokeWidth="2"/></g></svg></div>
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
          <div className="demo-notice">سفارش پس از بررسی موجودی ثبت می‌شود. پرداخت آنلاین هنوز فعال نشده و پس از ثبت سفارش، هماهنگی پرداخت انجام خواهد شد.</div>
          <form onSubmit={submitCheckout} className="checkout-form">
            <label>نام و نام خانوادگی<input name="fullName" required minLength={3} placeholder="نام گیرنده" /></label>
            <label>شماره تماس<input name="phone" required inputMode="tel" pattern="[0-9۰-۹+\\- ]{8,16}" placeholder="۰۹۱۲..." /></label>
            <label>شهر<input name="city" required placeholder="شهر محل تحویل" /></label>
            <label>نشانی کامل<textarea name="address" required minLength={10} rows={3} placeholder="نشانی و کد پستی" /></label>
            <div className="checkout-total"><span>جمع سبد نمونه</span><strong>{formatPrice(cartTotal)} تومان</strong></div>
            <button className="button button-dark full-button" type="submit">ثبت سفارش</button>
            <p className="form-footnote">پس از ثبت، سفارش در پایگاه داده فروشگاه ذخیره می‌شود. پرداخت آنلاین تا زمان اتصال پذیرنده فعال نیست.</p>
          </form>
        </section>
      </div>}

      {selected && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
        <section className="product-modal" aria-label="جزئیات فرش"><button className="close-button modal-close" onClick={() => setSelected(null)} aria-label="بستن">×</button>
          <div className={"modal-rug rug-art--" + selected.art}><div className="rug-border"><div className="rug-field"><span className="rug-gul">✥</span><span className="rug-gul small-gul">✣</span><span className="rug-gul">✥</span></div></div></div>
          <div className="modal-copy"><span className="eyebrow"><span /> {selected.tribe} · {selected.pattern}</span><h2>{selected.name}</h2><p>{selected.description}</p><div className="product-story"><h3>روایت این نقش</h3><p>{selected.story}</p><h3>خوانش هنری گل‌نقش</h3><p>{selected.reading}</p><h3>راهنمای نگهداری</h3><p>{selected.care}</p></div>{selected.tribe === "تکه" && <a className="story-source" href="https://www.metmuseum.org/art/collection/search/447504" target="_blank" rel="noreferrer">منبع موزه‌ای: فرش اصلی تکه، موزه متروپولیتن ↗</a>}{selected.tribe === "یموت" && <a className="story-source" href="https://www.metmuseum.org/art/collection/search/452596" target="_blank" rel="noreferrer">منبع موزه‌ای: فرش اصلی یموت، موزه متروپولیتن ↗</a>}{selected.tribe === "سالور" && <a className="story-source" href="https://www.metmuseum.org/art/collection/search/452598" target="_blank" rel="noreferrer">منبع موزه‌ای: فرش اصلی سالور، موزه متروپولیتن ↗</a>}<dl><div><dt>اندازه</dt><dd>{selected.size}</dd></div><div><dt>جنس</dt><dd>{selected.material}</dd></div><div><dt>شناسه</dt><dd>{selected.id}</dd></div></dl><strong className="modal-price">{formatPrice(selected.price)} <small>تومان · قیمت نمونه</small></strong><button className="button button-gold full-button" onClick={() => { addToCart(selected); setSelected(null); }}>افزودن به سبد خرید</button></div>
        </section>
      </div>}

      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}