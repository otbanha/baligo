// 公測串解析的自我檢查：node workers/forum-latest/check-thread.mjs
import assert from 'node:assert/strict';
import { parseThread } from './src/index.js';

const entry = (id, html) => `<entry><author><name><![CDATA[小明]]></name></author><published>2026-12-27T00:10:30+08:00</published>
<link href="https://community.gobaligo.id/viewtopic.php?p=${id}#p${id}"/><content type="html"><![CDATA[${html}<p>統計資料: 發表於</p><hr />]]></content></entry>`;
const posts = parseThread(entry(147, '主文') + entry(148, '第一則') + entry(149,
  '<blockquote><cite>A</cite>外<blockquote>內</blockquote></blockquote>車程 &lt; 1 小時<br><br><img alt="😂" class="emoji smilies" src="x">') + entry(150, '<img src="a.jpg" class="postimage" alt="圖">') + entry(151, '字'.repeat(300)));

assert.deepEqual(posts.map((p) => p.url.match(/p=(\d+)/)[1]), ['151', '149', '148']); // 新到舊、不含主文、不含只有圖片的
assert.equal(posts[1].text, '車程 < 1 小時\n😂');
assert.equal(posts[0].text.length, 201);
assert.deepEqual(Object.keys(posts[0]), ['author', 'date', 'url', 'text']);
console.log('ok');
