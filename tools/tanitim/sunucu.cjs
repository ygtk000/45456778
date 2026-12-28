// Film sayfasının sunucusu: node sunucu.cjs <klip klasörü> <kapı>
const http = require('http'), fs = require('fs'), path = require('path'); const K = path.join(__dirname, '../..'); const [, , KLIP, KAPI] = process.argv;
const TUR = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.html': 'text/html; charset=utf-8' };
const KOK = { tanitim: __dirname, varlik: path.join(K, 'src/assets'), genel: path.join(K, 'public'), yazi: path.join(K, 'node_modules/@fontsource/bitter/files'), klip: path.resolve(KLIP) };
http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/' || u === '/yukle') {
    const say = Object.fromEntries(fs.readdirSync(KLIP).filter((a) => fs.statSync(path.join(KLIP, a)).isDirectory()).map((a) => [a, fs.readdirSync(path.join(KLIP, a)).length]));
    const hepsi = fs.readdirSync(path.join(KOK.varlik, 'yukseltme')).map((f) => f.slice(0, -5)); const kart = hepsi.filter((f) => !f.startsWith('rozet-'));
    kart.sort((a, b) => ((a.length * 31 + a.charCodeAt(a.length - 2) * 97 + a.charCodeAt(a.length - 1) * 13) % 101) - ((b.length * 31 + b.charCodeAt(b.length - 2) * 97 + b.charCodeAt(b.length - 1) * 13) % 101));
    const bas = `<script>const KLIP=${JSON.stringify(say)},KARTLAR=${JSON.stringify(kart)},VAKIF=${JSON.stringify(hepsi.find((f) => f.startsWith('mutevelli-')))}</script>`;
    r.writeHead(200, { 'content-type': TUR['.html'] }); return r.end(fs.readFileSync(path.join(__dirname, u === '/' ? 'film.html' : 'yukle.html'), 'utf8').replace('<script>', bas + '<script>'));
  }
  const [, k, ...y] = u.split('/'); const kok = KOK[k]; const f = kok && path.join(kok, ...y);
  if (!f || !f.startsWith(kok) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TUR[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=3600' }); fs.createReadStream(f).pipe(r);
}).listen(+KAPI);
