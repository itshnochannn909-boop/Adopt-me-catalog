# ADOPT ME catalog - setup guide

This is a bilingual (English / Arabic) mobile-friendly catalog with SAR prices, live search, category filters, and a separate password-protected admin area. The admin can upload product photos from a phone, add/edit items, hide/show items, and delete items.

## Important before publishing
The site is a starter project. It needs your own Supabase project and a static host before it becomes a live shared catalog. Do not put a Supabase `service_role` key in this website. Only use the project's public `anon` key.

## 1. Create Supabase
1. Open https://supabase.com/ and create a free project.
2. In Project Settings > API, copy the Project URL and the `anon` / publishable public key.
3. In Authentication > Providers, make sure Email is enabled.
4. In Authentication > Users, create your own admin user with your email and a strong password. Keep these private.

## 2. Create the database and image bucket
1. Open SQL Editor in your Supabase project.
2. Open `supabase-setup.sql` from this folder, copy all of it, paste it into SQL Editor, and run it.
3. This creates the products table, a public image bucket, and row-level security policies.
4. The catalog is public, but only signed-in users can manage products.

Security note: this starter's SQL policies allow any authenticated account in this Supabase project to manage products. Keep sign-ups disabled after creating your own admin user (Authentication > Settings / Signups), and do not share admin credentials. If you later need multiple staff roles, use a stricter admin allowlist policy.

## 3. Connect the website
1. Open `app.js`.
2. Replace `YOUR_SUPABASE_PROJECT_URL` with your Project URL.
3. Replace `YOUR_SUPABASE_ANON_KEY` with your anon / publishable public key.
4. Save the file. Never use the `service_role` secret key here.

## 4. Publish for free with GitHub Pages
1. Create or sign in to GitHub.
2. Create a new **public** repository, for example `adopt-me-catalog`.
3. Upload `index.html`, `style.css`, `app.js`, and `supabase-setup.sql` (you may keep SETUP.md private or remove it from the public repository).
4. In repository Settings > Pages, choose deploy from the `main` branch and root folder.
5. GitHub will provide a public website URL. Use that URL in your TikTok bio.

## 5. Use the admin panel
1. Open your public website and tap **Admin**.
2. Sign in using the admin email/password created in Supabase.
3. Add the English name, optional Arabic name, SAR price, category, and photo from your phone.
4. Save. The product appears on the public catalog.
5. Use Edit, Hide/Show, and Delete beside each product.

## Notes
- The free Supabase plan has usage limits and may pause inactive projects. Check current pricing/limits before relying on it for business.
- Product images are public because customers need to see them. Do not upload private or personal photos.
- This first version uploads images up to 8 MB each. Resize very large images before uploading for a smoother phone experience.
- The website does not accept payments or collect orders. Customers screenshot an item and contact you separately.
- Search checks English names, Arabic names, and category names.
