// 首頁前端分類篩選、搜尋與分頁用的完整文章清單（原本內嵌在首頁 HTML，約 600KB）。
import type { APIRoute } from 'astro';
import { getLangBlogPosts } from '../../../lib/langBlogPosts';

export const prerender = true;

export const GET: APIRoute = async () => {
  const { allPostsData } = await getLangBlogPosts('zh-cn');
  return new Response(JSON.stringify(allPostsData), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
