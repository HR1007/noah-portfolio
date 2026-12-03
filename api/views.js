/*
  文章觀看次數：Vercel Function（Node.js），資料存在 Upstash Redis（Vercel Marketplace 免費方案）。
  站台其餘部分都是靜態輸出，這支是整站唯一在伺服器上跑的程式；訪客的瀏覽器不會載入
  @upstash/redis，只會對這個網址發 fetch（見 src/components/blog/ViewCounter.astro）。

    GET  /api/views?slug=a&slug=b     → { counts: { a: 12, b: 0 } }   只讀
    POST /api/views  { "slug": "a" }  → { slug: "a", count: 13 }      加一

  每篇一個 key：views:<slug>。slug 只接受小寫英數與連字號、長度有上限，
  不讓奇怪的字串進資料庫。同一個分頁只算一次由前端負責。
  資料庫還沒連上（環境變數不存在）時回 503，前端就不顯示數字。
*/
import { Redis } from '@upstash/redis';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUGS = 20;

/* Marketplace 連進來的變數名稱有兩種寫法（KV_REST_API_* 或 UPSTASH_REDIS_REST_*），兩種都接受 */
function connect() {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  return url && token ? new Redis({ url, token }) : null;
}

const keyOf = (slug) => `views:${slug}`;
const isSlug = (slug) => typeof slug === 'string' && slug.length <= 80 && SLUG.test(slug);
const reply = (body, status = 200) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

export async function GET(request) {
  const redis = connect();
  if (!redis) return reply({ error: 'not configured' }, 503);

  const slugs = [...new Set(new URL(request.url).searchParams.getAll('slug'))]
    .filter(isSlug)
    .slice(0, MAX_SLUGS);
  if (slugs.length === 0) return reply({ counts: {} });

  const values = await redis.mget(...slugs.map(keyOf));
  const counts = Object.fromEntries(slugs.map((slug, i) => [slug, Number(values[i] ?? 0)]));
  return reply({ counts });
}

export async function POST(request) {
  const redis = connect();
  if (!redis) return reply({ error: 'not configured' }, 503);

  let slug;
  try {
    ({ slug } = await request.json());
  } catch {
    return reply({ error: 'bad request' }, 400);
  }
  if (!isSlug(slug)) return reply({ error: 'bad slug' }, 400);

  const count = await redis.incr(keyOf(slug));
  return reply({ slug, count });
}
