(() => {
  const STORAGE_KEY = 'hongxiang-public-guide-v1';
  const tasks = [...document.querySelectorAll('[data-task]')];
  const notes = document.getElementById('notes');
  const deadline = document.getElementById('deadline');
  const accountantName = document.getElementById('aname');
  const toast = document.getElementById('toast');

  function defaultDeadline() {
    const date = new Date();
    let added = 0;
    while (added < 3) {
      date.setDate(date.getDate() + 1);
      if (date.getDay() !== 0 && date.getDay() !== 6) added += 1;
    }
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
  }

  function formatDate(value) {
    if (!value) return '＿＿年＿＿月＿＿日';
    const [year, month, day] = value.split('-');
    return `${year}年${Number(month)}月${Number(day)}日`;
  }

  function updateMessage() {
    const salutation = accountantName.value.trim()
      ? `${accountantName.value.trim()}您好，`
      : '您好，';

    document.getElementById('msg').textContent = `${salutation}\n\n關於宏翔車行（統一編號 92549032）由謝佳淳轉讓予新負責人，並辦理負責人變更一案，先前僅收到需提供新負責人身分證正反面的說明，目前尚未收到完整辦理資料。\n\n因宏翔車行為獨資商號，本案應辦理商業轉讓登記並併同負責人變更。麻煩請於 ${formatDate(deadline.value)} 前書面提供：\n\n1. 商業登記申請書完整草稿。\n2. 轉讓契約書完整草稿。\n3. 委託書及完整應備文件清單。\n4. 預計簽署日期、送件日期、主管機關及費用。\n5. 是否涉及當期決算、清算、存貨／固定資產及營業稅處理。\n6. 目前有無欠稅、貸款、融資、本票、保證或未完成申報事項。\n7. 送件後請提供收件證明、案件編號及全套送件文件 PDF。\n8. 核准後請提供核准函、最新商業登記資料、稅籍變更及決／清算完成證明。\n\n所有需謝佳淳簽署或用印的文件，請先提供填寫完整的 PDF 供審閱；不接受空白文件、未填日期文件或事後補填內容。新負責人身分證將由本人加註用途後提供，僅限本次宏翔車行轉讓及負責人變更使用。\n\n若目前無法承辦，也請直接告知，以便另行委任其他會計師，謝謝。`;
  }

  function updateProgress() {
    const completed = tasks.filter((task) => task.checked).length;
    const percent = tasks.length
      ? Math.round((completed / tasks.length) * 100)
      : 0;

    document.getElementById('pct').textContent = `${percent}%`;
    document.getElementById('fill').style.width = `${percent}%`;
    document.getElementById('ptext').textContent = completed
      ? `已完成 ${completed}／${tasks.length} 項`
      : '尚未開始';
  }

  function saveState() {
    try {
      const state = {
        tasks: Object.fromEntries(tasks.map((task) => [task.id, task.checked])),
        notes: notes.value,
        deadline: deadline.value,
        accountantName: accountantName.value,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      // Private browsing or browser policies may disable localStorage.
    }
  }

  function loadState() {
    let state = {};
    try {
      state = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (error) {
      state = {};
    }

    tasks.forEach((task) => {
      task.checked = Boolean(state.tasks?.[task.id]);
      task.closest('.check')?.classList.toggle('done', task.checked);
    });

    notes.value = state.notes || '';
    deadline.value = state.deadline || defaultDeadline();
    accountantName.value = state.accountantName || '';
    updateProgress();
    updateMessage();
  }

  function showToast(text = '已複製') {
    toast.textContent = text;
    toast.classList.add('show');
    window.clearTimeout(window.__hongxiangToastTimer);
    window.__hongxiangToastTimer = window.setTimeout(() => {
      toast.classList.remove('show');
    }, 1600);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      const temporary = document.createElement('textarea');
      temporary.value = text;
      document.body.appendChild(temporary);
      temporary.select();
      document.execCommand('copy');
      temporary.remove();
    }
    showToast();
  }

  tasks.forEach((task) => {
    task.addEventListener('change', () => {
      task.closest('.check')?.classList.toggle('done', task.checked);
      updateProgress();
      saveState();
    });
  });

  notes.addEventListener('input', saveState);
  deadline.addEventListener('change', () => {
    updateMessage();
    saveState();
  });
  accountantName.addEventListener('input', () => {
    updateMessage();
    saveState();
  });

  document.querySelectorAll('.tab').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((item) => {
        item.classList.toggle('on', item === button);
      });
      document.querySelectorAll('.panel').forEach((panel) => {
        panel.classList.toggle('on', panel.id === `p-${button.dataset.tab}`);
      });
    });
  });

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', () => {
      const target = document.getElementById(button.dataset.copy);
      if (target) copyText(target.textContent.trim());
    });
  });

  document.getElementById('reset').addEventListener('click', () => {
    if (!window.confirm('清除本瀏覽器內的所有勾選與備註？')) return;

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // Ignore storage failures.
    }

    tasks.forEach((task) => {
      task.checked = false;
      task.closest('.check')?.classList.remove('done');
    });
    notes.value = '';
    deadline.value = defaultDeadline();
    accountantName.value = '';
    updateProgress();
    updateMessage();
    showToast('已重設');
  });

  function selectedValue(name) {
    return document.querySelector(`input[name="${name}"]:checked`)?.value;
  }

  function updateRoute() {
    const cooperation = selectedValue('q1');
    const debtChecked = selectedValue('q2');
    const complexAssets = selectedValue('q3');
    const documentsComplete = selectedValue('q4');
    const result = document.getElementById('result');

    if (!cooperation || !debtChecked || !complexAssets || !documentsComplete) {
      result.innerHTML = '<small>建議路徑</small><h3>再完成其餘選項</h3><p>四題回答後顯示建議。</p>';
      return;
    }

    if (cooperation === 'n') {
      result.innerHTML = '<small>建議路徑</small><h3>先找自己的律師／會計師</h3><p>前夫未明確配合，不宜只交文件給對方會計師。先書面催告，並由佳淳自己委任專業人士。</p>';
      return;
    }

    if (debtChecked === 'n') {
      result.innerHTML = '<small>建議路徑</small><h3>先查債務，再辦轉讓</h3><p>貸款、保證、本票或稅務仍未知時，不要為求快速先簽概括文件。</p>';
      return;
    }

    if (complexAssets === 'y' || documentsComplete === 'n') {
      result.innerHTML = '<small>建議路徑</small><h3>工商可自行辦，稅務交會計師</h3><p>庫存、資產、訂金或資料不完整會牽涉決／清算與營業稅，建議由會計師主辦並書面驗收。</p>';
      return;
    }

    result.innerHTML = '<small>建議路徑</small><h3>可自行送件＋稅務複核</h3><p>雙方配合、債務透明且資料完整時，可自行辦商業轉讓；核准後仍應確認稅籍與決／清算。</p>';
  }

  document.querySelectorAll('.wizard input[type="radio"]').forEach((radio) => {
    radio.addEventListener('change', updateRoute);
  });

  loadState();
})();
