import {appearanceStyles} from '../appearance-styles.js';
import {notebookStyles} from '../notebook-preview.js';
import {landingStyle} from './landing-style.js';

export const notFoundPage=`<!doctype html><html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>找不到这个页面 · 启知未来</title>
<link rel="icon" href="/media/book.svg">
${appearanceStyles}${notebookStyles}<style>${landingStyle}
body{margin:0}.q-public{min-height:100dvh;display:grid;place-content:center;justify-items:center;gap:24px;padding-inline:16px;text-align:center}
.q-public h1{margin:0}
</style></head><body>
<main class="q-public">
 <a href="/" class="q-brand"><img src="/media/book.svg" alt="">启知未来</a>
 <p class="title-3">404</p><h1 class="heading-4">找不到这个页面</h1>
 <a href="/" class="q-primary button-md">返回首页</a>
</main></body></html>`;
