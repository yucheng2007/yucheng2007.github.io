'use strict';
(() => {
  const article = document.querySelector('.prose');
  if (!article) return;
  const frames = Array.from(article.querySelectorAll('.codeFrame'));
  const base = new URL('../',document.currentScript.src).pathname;
  const pref = (base === '/' ? '' : base.slice(0,-1) + ':') + 'jj-code-theme';
  function setAppearance(light) {
    article.classList.toggle('codeLight', light);
    for (const button of article.querySelectorAll('[data-appearance]')) {
      const label = light ? '切換到深色程式碼' : '切換到淺色程式碼';
      button.title = label;
      button.setAttribute('aria-label', label);
    }
  }
  let light = false;
  try { light = localStorage.getItem(pref) === 'light'; } catch {}
  setAppearance(light);

  // Chroma groups control flow and declarations together in C# and Python.
  const flow = new Set('if else elif for while foreach return yield throw break continue switch case default try except catch finally raise pass import from await'.split(' '));
  for (const frame of frames) {
    const pre = frame.querySelector('pre');
    const code = pre?.querySelector('code');
    if (!code) continue;
    pre.tabIndex = 0;
    pre.setAttribute('aria-label', frame.querySelector('.codeLang').dataset.label + ' 程式碼');
    if (['csharp', 'cs', 'python', 'py'].includes(code.dataset.lang?.toLowerCase())) {
      for (const token of code.querySelectorAll('.k')) {
        if (flow.has(token.textContent)) token.classList.add('flow');
      }
      for (const name of code.querySelectorAll('.n')) {
        if (name.nextSibling?.textContent?.startsWith('(')) name.classList.add('call');
      }
    }
    for (const n of code.querySelectorAll('.ln')) n.setAttribute('aria-hidden', 'true');
    frame.querySelector('.codeTools').hidden = false;
    frame.querySelector('[data-appearance]').addEventListener('click', () => {
      const enabled = !article.classList.contains('codeLight');
      setAppearance(enabled);
      try { localStorage.setItem(pref, enabled ? 'light' : 'dark'); } catch {}
    });
    const wrap = frame.querySelector('[data-wrap]');
    wrap.addEventListener('click', () => {
      const on = frame.classList.toggle('wrapped');
      wrap.setAttribute('aria-pressed', String(on));
      pre.scrollLeft = 0;
    });
    const copy = frame.querySelector('[data-source-copy]');
    const status = copy.querySelector('span');
    status.textContent = '複製';
    let reset;
    copy.addEventListener('click', async () => {
      const sample = code.cloneNode(true);
      for (const n of sample.querySelectorAll('.ln,.lnt')) n.remove();
      const content = sample.textContent;
      try {
        await navigator.clipboard.writeText(content);
        status.textContent = '已複製';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = '請手動複製';
      }
      clearTimeout(reset);
      reset = setTimeout(() => { status.textContent = '複製'; }, 2400);
    });
  }
})();
