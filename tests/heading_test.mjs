// Kiểm tra: mọi tiêu đề h1–h4, nhãn mục lục và <title> không phải câu nghi vấn.
import fs from 'fs';
const html=fs.readFileSync(process.argv[2]||'NhomXX_SanPham.html','utf8');
const strip=s=>s.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const heads=[...html.matchAll(/<(h[1-4]|title)[^>]*>([\s\S]*?)<\/\1>/gi)].map(m=>strip(m[2]));
const navs=[...html.matchAll(/data-nav="([^"]+)"/g)].map(m=>m[1]);
const bad=/\?|là gì|tại sao|vì sao|như thế nào|thế nào|ra sao|bao nhiêu|\bcó\b.*\bkhông\b|phải không|hay không|\bđâu\b|\bnào\b|\bgì\b/iu;
const fails=[...heads,...navs].filter(t=>bad.test(t));
console.log(`${heads.length} tiêu đề, ${navs.length} nhãn mục lục; vi phạm: ${fails.length}`);fails.forEach(f=>console.log(' -',f));process.exit(fails.length?1:0);
