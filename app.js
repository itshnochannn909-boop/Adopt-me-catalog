// Add your Supabase project URL and anon key after completing SETUP.md.
const SUPABASE_URL = "https://fmrkysognmgohfwvdaru.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_mvB0o6RV31t9UVx3BfkAbg_6sSpRdZT";
const supabaseReady = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.startsWith("YOUR_");
const db = supabaseReady ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const translations = {
  en: {
    eyebrow:"A LITTLE SOMETHING FOR EVERYONE", heading:"Find your favourite item.",
    subheading:"Browse the collection, choose your favourites, then send us a screenshot to order.",
    search:"Search items...", currencyNote:"Prices in SAR", loading:"Loading the collection...",
    orderHint:"Found something you love? Screenshot the item and send it to us.",
    adminTitle:"Your collection manager", backShop:"Back to shop", loginTitle:"Admin sign in",
    loginHelp:"Sign in with the admin email you register in Supabase.", email:"Email", password:"Password",
    signIn:"Sign in", manageTitle:"Manage items", manageHelp:"Add a product, upload its photo, or edit an existing item.",
    signOut:"Sign out", addItem:"Add a new item", nameEn:"Item name (English)", nameAr:"Item name (Arabic)",
    price:"Price (SAR)", category:"Category", photo:"Product photo", photoHint:"Choose a photo from your phone.",
    available:"Available to order", saveItem:"Save item", cancel:"Cancel", yourItems:"Your items",
    noItems:"No items yet. Add your first one!", items:"items", item:"item", unavailable:"Unavailable",
    noResults:"No items match your search.", all:"All items", edit:"Edit", hide:"Hide", show:"Show",
    delete:"Delete", confirmDelete:"Delete this item?", saved:"Item saved.", deleted:"Item deleted.",
    loginFailed:"Sign in failed. Check your email and password.", setupNeeded:"Connect Supabase first. Follow SETUP.md.",
    imageRequired:"Please choose a product photo.", saveFailed:"Could not save. Check your connection and setup.",
    signedOut:"You have signed out.", uploadFailed:"Photo upload failed. Try a smaller image."
  },
  ar: {
    eyebrow:"قطع مميزة للجميع", heading:"اكتشفوا القطع المفضلة لديكم.",
    subheading:"تصفحوا المجموعة، اختاروا القطع، ثم أرسلوا لنا لقطة شاشة للطلب.",
    search:"ابحث عن منتج...", currencyNote:"الأسعار بالريال السعودي", loading:"جارٍ تحميل المجموعة...",
    orderHint:"وجدت القطعة التي تريدها؟ التقط صورة للشاشة وأرسلها لنا.",
    adminTitle:"إدارة المجموعة", backShop:"العودة للمتجر", loginTitle:"تسجيل دخول الإدارة",
    loginHelp:"سجّل الدخول باستخدام بريد الإدارة المسجل في Supabase.", email:"البريد الإلكتروني", password:"كلمة المرور",
    signIn:"دخول", manageTitle:"إدارة المنتجات", manageHelp:"أضف منتجاً أو ارفع صورته أو عدّل منتجاً موجوداً.",
    signOut:"تسجيل الخروج", addItem:"إضافة منتج جديد", nameEn:"اسم المنتج بالإنجليزية", nameAr:"اسم المنتج بالعربية",
    price:"السعر (ريال)", category:"التصنيف", photo:"صورة المنتج", photoHint:"اختر صورة من جوالك.",
    available:"متاح للطلب", saveItem:"حفظ المنتج", cancel:"إلغاء", yourItems:"منتجاتك",
    noItems:"لا توجد منتجات بعد. أضف أول منتج!", items:"منتجات", item:"منتج", unavailable:"غير متوفر",
    noResults:"لا توجد منتجات تطابق بحثك.", all:"كل المنتجات", edit:"تعديل", hide:"إخفاء", show:"إظهار",
    delete:"حذف", confirmDelete:"هل تريد حذف هذا المنتج؟", saved:"تم حفظ المنتج.", deleted:"تم حذف المنتج.",
    loginFailed:"تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور.", setupNeeded:"اربط Supabase أولاً. اتبع ملف SETUP.md.",
    imageRequired:"يرجى اختيار صورة للمنتج.", saveFailed:"تعذر الحفظ. تحقق من الاتصال والإعدادات.",
    signedOut:"تم تسجيل الخروج.", uploadFailed:"تعذر رفع الصورة. جرّب صورة أصغر."
  }
};
let lang = "en", products = [], activeCategory = "all", previewUrl = "";
const $ = id => document.getElementById(id);
const t = key => translations[lang][key] || key;
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400)}
function applyLanguage(){
  document.documentElement.lang=lang; document.body.classList.toggle("rtl",lang==="ar");
  document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;el.textContent=t(k)});
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=t(el.dataset.i18nPlaceholder));
  $("langToggle").textContent=lang==="en"?"العربية":"English";
  renderProducts(); renderAdminItems();
}
function money(price){return `${Number(price).toLocaleString(lang==="ar"?"ar-SA":"en-US",{minimumFractionDigits:0,maximumFractionDigits:2})} SAR`}
function visibleName(p){return lang==="ar"?(p.name_ar||p.name_en):(p.name_en||p.name_ar)}
function categoryNames(){return [...new Set(products.map(p=>p.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b))}
function renderCategories(){
  const cats=[["all",t("all")],...categoryNames().map(c=>[c,c])];
  $("categoryList").innerHTML=cats.map(([id,label])=>`<button class="category-chip ${activeCategory===id?"active":""}" data-cat="${escapeHtml(id)}">${escapeHtml(label)}</button>`).join("");
  $("categoryList").querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{activeCategory=btn.dataset.cat;renderCategories();renderProducts()}));
}
function renderProducts(){
  if(!$("productGrid"))return;
  const q=$("searchInput").value.trim().toLocaleLowerCase();
  const filtered=products.filter(p=>{
    const text=[p.name_en,p.name_ar,p.category].join(" ").toLocaleLowerCase();
    return p.is_available && (activeCategory==="all"||p.category===activeCategory) && (!q||text.includes(q));
  });
  $("resultCount").textContent=`${filtered.length} ${lang==="ar"?t("items"):(filtered.length===1?t("item"):t("items"))}`;
  $("productGrid").innerHTML=filtered.length?filtered.map(p=>`
    <article class="product-card">
      <div class="product-image">${p.image_url?`<img loading="lazy" src="${escapeHtml(p.image_url)}" alt="${escapeHtml(visibleName(p))}">`:'<span class="image-placeholder">♡</span>'}</div>
      <div class="product-info"><p class="product-name">${escapeHtml(visibleName(p))}</p>
      ${p.category?`<p class="product-category">${escapeHtml(p.category)}</p>`:""}
      <span class="product-price">${money(p.price)}</span></div>
    </article>`).join(""):`<div class="empty-state"><div class="empty-icon">♡</div><h2>${escapeHtml(t("noResults"))}</h2></div>`;
}
function renderAdminItems(){
  if(!$("adminItems"))return;
  $("adminCount").textContent=products.length;
  $("adminItems").innerHTML=products.length?products.map(p=>`
    <div class="admin-item">
      ${p.image_url?`<img src="${escapeHtml(p.image_url)}" alt="">`:'<div class="image-placeholder">♡</div>'}
      <div><strong>${escapeHtml(p.name_en||p.name_ar)}</strong><small>${money(p.price)} · ${escapeHtml(p.category||"")}${p.is_available?"":" · "+t("unavailable")}</small></div>
      <div class="admin-item-actions">
        <button class="mini-button" data-edit="${p.id}">${t("edit")}</button>
        <button class="mini-button" data-toggle="${p.id}">${p.is_available?t("hide"):t("show")}</button>
        <button class="mini-button delete" data-delete="${p.id}">${t("delete")}</button>
      </div>
    </div>`).join(""):`<p class="muted">${t("noItems")}</p>`;
  $("adminItems").querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editProduct(b.dataset.edit)));
  $("adminItems").querySelectorAll("[data-toggle]").forEach(b=>b.addEventListener("click",()=>toggleProduct(b.dataset.toggle)));
  $("adminItems").querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>deleteProduct(b.dataset.delete)));
}
async function loadProducts(){
  if(!db){$("productGrid").innerHTML=`<div class="empty-state"><div class="empty-icon">♡</div><h2>Almost ready!</h2><p>Complete the Supabase setup in SETUP.md to connect your live catalog.</p></div>`;return}
  const {data,error}=await db.from("products").select("*").order("created_at",{ascending:false});
  if(error){console.error(error);$("productGrid").innerHTML=`<div class="empty-state"><h2>Could not load items.</h2><p>Check the setup instructions.</p></div>`;return}
  products=data||[];renderCategories();renderProducts();renderAdminItems();
}
function showAdmin(){
  $("shopView").hidden=true;$("adminView").hidden=false;
  if(!db){$("loginPanel").hidden=false;$("managerPanel").hidden=true;$("loginMessage").textContent=t("setupNeeded");return}
  db.auth.getSession().then(({data})=>setAdminState(!!data.session));
}
function setAdminState(isIn){
  $("loginPanel").hidden=isIn;$("managerPanel").hidden=!isIn;
  if(isIn)loadProducts();
}
function resetForm(){
  $("productForm").reset();$("productId").value="";$("available").checked=true;
  $("formHeading").textContent=t("addItem");$("cancelEdit").hidden=true;
  $("photoPreview").textContent=t("photoHint");previewUrl="";
}
async function editProduct(id){
  const p=products.find(x=>String(x.id)===String(id));if(!p)return;
  $("productId").value=p.id;$("nameEn").value=p.name_en||"";$("nameAr").value=p.name_ar||"";
  $("price").value=p.price;$("category").value=p.category||"";$("available").checked=p.is_available;
  $("photoPreview").innerHTML=p.image_url?`<img src="${escapeHtml(p.image_url)}" alt="Preview">`:t("photoHint");
  previewUrl=p.image_url||"";$("formHeading").textContent=t("edit");$("cancelEdit").hidden=false;
  $("productForm").scrollIntoView({behavior:"smooth",block:"start"});
}
async function uploadPhoto(file){
  if(!file)return previewUrl;
  if(file.size>8*1024*1024)throw new Error("Please use an image smaller than 8 MB.");
  const ext=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
  const path=`${crypto.randomUUID()}.${ext}`;
  const {error}=await db.storage.from("product-images").upload(path,file,{upsert:false,contentType:file.type});
  if(error)throw error;
  const {data}=db.storage.from("product-images").getPublicUrl(path);
  return data.publicUrl;
}
async function saveProduct(e){
  e.preventDefault();if(!db)return;
  const id=$("productId").value,file=$("photo").files[0];
  if(!id&&!file){$("formMessage").textContent=t("imageRequired");return}
  $("formMessage").textContent="";
  try{
    const image_url=file?await uploadPhoto(file):previewUrl;
    const payload={name_en:$("nameEn").value.trim(),name_ar:$("nameAr").value.trim(),price:Number($("price").value),category:$("category").value.trim(),image_url,is_available:$("available").checked};
    const query=id?db.from("products").update(payload).eq("id",id):db.from("products").insert(payload);
    const {error}=await query;if(error)throw error;
    resetForm();await loadProducts();toast(t("saved"));
  }catch(err){console.error(err);$("formMessage").textContent=err.message||t("saveFailed")}
}
async function toggleProduct(id){
  const p=products.find(x=>String(x.id)===String(id));if(!p)return;
  const {error}=await db.from("products").update({is_available:!p.is_available}).eq("id",id);
  if(error){toast(t("saveFailed"));return}await loadProducts();
}
async function deleteProduct(id){
  if(!confirm(t("confirmDelete")))return;
  const {error}=await db.from("products").delete().eq("id",id);
  if(error){toast(t("saveFailed"));return}await loadProducts();toast(t("deleted"));
}
$("langToggle").addEventListener("click",()=>{lang=lang==="en"?"ar":"en";applyLanguage()});
$("searchInput").addEventListener("input",renderProducts);
$("adminOpen").addEventListener("click",e=>{e.preventDefault();location.hash="admin";showAdmin()});
$("backToShop").addEventListener("click",()=>{location.hash="";$("adminView").hidden=true;$("shopView").hidden=false});
$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!db)return;
  const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});
  $("loginMessage").textContent=error?t("loginFailed"):"";if(!error)setAdminState(true);
});
$("signOut").addEventListener("click",async()=>{await db.auth.signOut();setAdminState(false);toast(t("signedOut"))});
$("productForm").addEventListener("submit",saveProduct);
$("cancelEdit").addEventListener("click",resetForm);
$("photo").addEventListener("change",e=>{
  const file=e.target.files[0];if(!file)return;
  if(previewUrl.startsWith("blob:"))URL.revokeObjectURL(previewUrl);
  previewUrl=URL.createObjectURL(file);$("photoPreview").innerHTML=`<img src="${previewUrl}" alt="Preview">`;
});
if(db)db.auth.onAuthStateChange((_event,session)=>setAdminState(!!session));
applyLanguage();
if(location.hash==="#admin")showAdmin();else loadProducts();
