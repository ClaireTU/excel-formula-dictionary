// Register SW
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js');
  });
}

const el = (sel)=>document.querySelector(sel);
const list = el('#list');
const q = el('#q');
const quickTags = el('#quickTags');

let data = [];
const popularTags = ['加總','條件','查表','動態陣列','日期','文字','錯誤','Pivot','高階','連號','正則','報表'];

async function loadData(){
  const res = await fetch('formulas.json');
  data = await res.json();
  render(data);
  renderTags();
}

function renderTags(){
  quickTags.innerHTML = '';
  const cats = Array.from(new Set(data.map(d => d.category)));
  const tags = [...new Set([...popularTags, ...cats])].slice(0,20);
  for (const t of tags){
    const btn = document.createElement('div');
    btn.className = 'tag';
    btn.textContent = t;
    btn.onclick = ()=>{ q.value = t; filter(); };
    quickTags.appendChild(btn);
  }
}

function match(item, query){
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = (item.name + ' ' + item.category + ' ' + (item.desc||'') + ' ' + (item.syntax||'') + ' ' + (item.tags||[]).join(' ')).toLowerCase();
  return q.split(/\s+/).every(word => hay.includes(word));
}

function highlight(text, query){
  if (!query) return text;
  const parts = query.trim().split(/\s+/).filter(Boolean);
  let out = text;
  for (const p of parts){
    const re = new RegExp(`(${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`,'ig');
    out = out.replace(re, '<mark>$1</mark>');
  }
  return out;
}

function render(items){
  list.innerHTML = '';
  for (const it of items){
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="name">
        <h3>${it.name}</h3>
        <div class="cat">${it.category}</div>
      </div>
      <div class="desc">${it.desc||''}</div>
      <div class="syntax"><strong>語法：</strong>${it.syntax||''}</div>
      <div class="example"><span>${it.example||''}</span><button class="copy">複製</button></div>
      ${it.notes? `<div class="desc"><strong>備註：</strong>${it.notes}</div>` : ''}
    `;
    const btn = card.querySelector('button.copy');
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(it.example||''); btn.textContent = '已複製'; setTimeout(()=>btn.textContent='複製', 1200);} catch(e){alert('無法複製：' + e);}
    });
    list.appendChild(card);
  }
}

function filter(){
  const query = q.value;
  const results = data.filter(d => match(d, query));
  render(results);
  // highlight matches in visible text
  if (query.trim()){
    document.querySelectorAll('.card').forEach(card=>{
      card.innerHTML = card.innerHTML.replaceAll('<mark>','').replaceAll('</mark>','');
      const desc = card.querySelector('.desc'); if (desc) desc.innerHTML = highlight(desc.innerHTML, query);
      const syntax = card.querySelector('.syntax'); if (syntax) syntax.innerHTML = highlight(syntax.innerHTML, query);
    });
  }
}

q.addEventListener('input', filter);
loadData();
