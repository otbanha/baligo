import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// CMS 日期欄位偶爾會存入無法解析的字串（如 "yyyy-07-Mo"），
// 若整篇拋錯會讓 astro build 全站失敗；改為該篇當作未設定日期處理。
const safeDate = z.preprocess((v) => {
  if (v === '' || v == null) return undefined;
  const d = new Date(v as string);
  return isNaN(d.getTime()) ? undefined : v;
}, z.coerce.date().optional());

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    description: z.string().optional(),
    pubDate: safeDate,
    pubHour: z.number().optional().catch(undefined),
    updatedDate: safeDate,
    // 內文最後修改時間（含時分，峇里島時間），由 bump-updated-date workflow 寫入；
    // 只改分類、hero 圖等 frontmatter 不會動到它。首頁輪播「最新更新」用。
    contentUpdatedAt: safeDate,
    heroImage: z.string().optional(),
    category: z.union([z.string(), z.array(z.string())]).optional(),
    tags: z.any().optional(),
    originalUrl: z.string().optional(),
    // 新聞存檔文章的次分類，供 /news/ 分類 chips 與 /news/category/[category]/ 使用。
    // 注意：欄位必須宣告在這裡才會被 Astro 讀到——z.object() 會把未宣告的 frontmatter
    // 欄位直接剝掉。本欄位原本只加在 src/content/config.ts（Astro 5 之前的舊路徑，
    // 現已不被載入），導致 data.newsCategory 一直是 undefined、分類頁一個都生不出來。
    // Sveltia CMS 的 select widget（required: false）存檔時會寫入空字串，
    // 用 catch 正規化為 undefined，避免無效值讓整站 build 失敗。
    newsCategory: z.enum(['政策', '交通', '天氣', '景點', '簽證', '治安', '活動']).optional().catch(undefined),
    // /news/ 列表縮圖的替代文字（未填則由頁面 fallback 到標題）
    imageAlt: z.string().optional(),
    author: z.enum(['小傑爸', '小傑媽']).optional().catch(undefined),
    embeds: z.array(z.object({
      position: z.string(),
      platform: z.enum(['youtube', 'instagram', 'tiktok']),
      url: z.string(),
    })).optional(),
    private: z.boolean().optional(),
    shuffle_h2: z.boolean().optional(),
  }),
});

const blocks = defineCollection({
  loader: glob({ base: './src/content/blocks', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
  }),
});

const promotions = defineCollection({
  loader: glob({ base: './src/content/promotions', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    title_en: z.string().optional(),
    title_zh_cn: z.string().optional(),
    title_zh_hk: z.string().optional(),
    url: z.string(),
    coverImage: z.string().optional(),
    note: z.string().optional(),
    expiresAt: z.preprocess(
      v => (v === '' || v == null) ? undefined : v,
      z.coerce.date().optional()
    ),
  }),
});

const translatedSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  pubDate: safeDate,
  updatedDate: safeDate,
  heroImage: z.string().optional(),
  category: z.union([z.string(), z.array(z.string())]).optional(),
  tags: z.array(z.string()).optional(),
  originalUrl: z.string().optional(),
  lang: z.string().optional(),
});

const zhcn = defineCollection({
  loader: glob({ base: './src/content/zh-cn', pattern: '**/*.{md,mdx}' }),
  schema: translatedSchema,
});

const zhhk = defineCollection({
  loader: glob({ base: './src/content/zh-hk', pattern: '**/*.{md,mdx}' }),
  schema: translatedSchema,
});

const en = defineCollection({
  loader: glob({ base: './src/content/en', pattern: '**/*.{md,mdx}' }),
  schema: translatedSchema,
});

const id = defineCollection({
  loader: glob({ base: './src/content/id', pattern: '**/*.{md,mdx}' }),
  schema: translatedSchema,
});

const tickets = defineCollection({
  loader: glob({ base: './src/content/tickets', pattern: '**/*.md' }),
  schema: z.object({
    name: z.string(),
    cat: z.enum(['temple', 'nature', 'island', 'park', 'activity', 'adventure', 'course', 'watersports', 'leisure']),
    idr: z.number(),
    idr_wni: z.number().optional(),
    note: z.string(),
    note_en: z.string().optional(),
    note_zh_cn: z.string().optional(),
    note_id: z.string().optional(),
    klook: z.string().nullable().optional(),
    agoda: z.boolean().optional(),
    tripcom: z.string().nullable().optional(),
    warn: z.string().nullable().optional(),
  }),
});

// 下載專區 /downloads/（CMS：📥 下載專區）
const downloads = defineCollection({
  loader: glob({ base: './src/content/downloads', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    url: z.string(),
    format: z.string().default('PDF'),
    button: z.preprocess(v => (v === '' || v == null) ? undefined : v, z.string().default('下載')),
    loginRequired: z.boolean().optional().default(false),
    image: z.string().optional(),
    order: z.preprocess(v => (v === '' || v == null) ? undefined : v, z.coerce.number().default(100)),
  }),
});

export const collections = {
  blog, blocks, promotions, tickets, downloads,
  'zh-cn': zhcn,
  'zh-hk': zhhk,
  'en': en,
  'id': id,
};