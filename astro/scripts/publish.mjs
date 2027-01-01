// Chep trang blog Astro vua build (dist/blog) sang thu muc blog/ cua web,
// va bo sung vao sitemap.xml cac bai moi chua co.
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist/blog');
const BLOG = path.resolve('../blog');
const SITEMAP = path.resolve('../sitemap.xml');
const SITEMAP_HOST = 'https://tuongotsieucay.web.app';

const pages = fs.readdirSync(DIST).filter((f) => f.endsWith('.html'));
const changed = []; // trang co noi dung khac ban cu (khong tinh trang moi)
for (const f of pages) {
  const dest = path.join(BLOG, f);
  const src = path.join(DIST, f);
  if (fs.existsSync(dest) && !fs.readFileSync(dest).equals(fs.readFileSync(src))) changed.push(f);
  fs.copyFileSync(src, dest);
}
console.log(`Da chep ${pages.length} trang vao blog/ (${changed.length} trang doi noi dung)`);

// Trang .html trong blog/ khong do Astro sinh ra (tru cong cu admin) = bai mo coi, can xoa tay
const orphans = fs.readdirSync(BLOG).filter((f) => f.endsWith('.html') && f !== 'admin.html' && !pages.includes(f));
if (orphans.length) console.warn(`CANH BAO: blog/ con trang khong co nguon Astro: ${orphans.join(', ')}`);

let xml = fs.readFileSync(SITEMAP, 'utf8');
const eol = xml.includes('\r\n') ? '\r\n' : '\n';
const today = new Date().toISOString().slice(0, 10);
const added = [];
for (const f of pages.filter((f) => f !== 'index.html')) {
  const loc = `${SITEMAP_HOST}/blog/${f}`;
  if (xml.includes(`<loc>${loc}</loc>`)) continue;
  const entry = ['  <url>', `    <loc>${loc}</loc>`, `    <lastmod>${today}</lastmod>`,
    '    <changefreq>monthly</changefreq>', '    <priority>0.7</priority>', '  </url>'].join(eol);
  xml = xml.replace('</urlset>', `${entry}${eol}</urlset>`);
  added.push(f);
}
// Trang doi noi dung -> cap nhat lastmod trong sitemap (blog/index.html ung voi /blog/)
const touched = [];
for (const f of changed) {
  const loc = f === 'index.html' ? `${SITEMAP_HOST}/blog/` : `${SITEMAP_HOST}/blog/${f}`;
  const i = xml.indexOf(`<loc>${loc}</loc>`);
  if (i < 0) continue;
  const re = new RegExp('<lastmod>[^<]*</lastmod>', 'g');
  re.lastIndex = i;
  const m = re.exec(xml);
  const next = m ? xml.slice(0, m.index) + `<lastmod>${today}</lastmod>` + xml.slice(m.index + m[0].length) : xml;
  if (next !== xml) { xml = next; touched.push(f); }
}
if (touched.length) console.log(`Sitemap: cap nhat lastmod=${today} cho ${touched.length} trang`);
if (added.length || touched.length) {
  fs.writeFileSync(SITEMAP, xml);
  if (added.length) console.log(`Sitemap: them ${added.length} bai: ${added.join(', ')}`);
} else console.log('Sitemap: da du bai.');
