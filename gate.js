// 公開版の入口。正しいパスワードのときだけ data.js の中身を復号して画面を出す。パスワードは送らず、保存もしない
(() => {
const $ = s => document.querySelector(s), D = window.LOCKED, bytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const say = t => { $('#msg').textContent = t; };
async function open() {
  const box = $('#pw'), word = box.value.normalize('NFKC').trim(); if (!word) return say('パスワードを入れてください');
  $('#go').disabled = true; say('確認しています…');
  let app;
  try {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(word), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name:'PBKDF2', hash:'SHA-256', salt:bytes(D.salt), iterations:D.rounds }, base, { name:'AES-GCM', length:256 }, false, ['decrypt']);
    app = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name:'AES-GCM', iv:bytes(D.iv) }, key, bytes(D.data))));
  } catch (e) { $('#go').disabled = false; box.select(); return say('パスワードが違います'); }
  box.value = ''; delete window.LOCKED;
  const css = document.createElement('style'); css.textContent = app.css; $('#gatecss').remove(); document.head.append(css);
  document.body.innerHTML = app.body;
  for (const t of app.scripts) { const s = document.createElement('script'); s.textContent = t; document.body.append(s); }   // 動かせるのは、入口の設定（CSP）に指紋が載っているものだけ
  scrollTo(0, 0);
}
if (!window.crypto || !crypto.subtle || !D) { $('#go').disabled = true; say('このブラウザーまたは接続（https 以外）では開けません'); }
$('#go').onclick = open; $('#pw').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && !$('#go').disabled) open(); };
$('#eye').onchange = e => { $('#pw').type = e.target.checked ? 'text' : 'password'; };
})();
