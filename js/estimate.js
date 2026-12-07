(function () {
    const KEY = 'budcalc_estimate_v1';
    const getList = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
    const saveList = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {} renderBadge(); };
    const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

    const st = document.createElement('style');
    st.textContent = `
        .bc-hdr-btn{display:inline-flex;align-items:center;gap:6px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:8px;padding:7px 12px;font-size:.85rem;font-weight:600;cursor:pointer;margin-left:auto;white-space:nowrap}
        .bc-hdr-btn:hover{background:#ea580c;border-color:#ea580c}
        .bc-badge{background:#ea580c;color:#fff;border-radius:999px;padding:1px 7px;font-size:.78rem;font-weight:700}
        .bc-add-box{margin-top:10px;padding:10px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;display:flex;flex-direction:column;gap:8px}
        .bc-room-inp{width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;font-size:.88rem;box-sizing:border-box}
        .bc-add-btn{width:100%;min-height:44px;background:#0f172a;color:#fff;border:none;border-radius:8px;font-size:.95rem;font-weight:600;cursor:pointer}
        .bc-bg{position:fixed;inset:0;background:rgba(15,23,42,.65);z-index:9999;display:none;align-items:center;justify-content:center;padding:12px}
        .bc-bg.open{display:flex}
        .bc-mdl{background:#fff;width:100%;max-width:620px;max-height:90vh;border-radius:12px;display:flex;flex-direction:column;overflow:hidden}
        .bc-mhead{padding:14px 16px;background:#0f172a;color:#fff;display:flex;justify-content:space-between;align-items:center}
        .bc-mbody{padding:14px 16px;overflow-y:auto;flex:1}
        .bc-item{border:1px solid #e2e8f0;border-radius:8px;padding:12px;margin-bottom:10px;background:#f8fafc}
        .bc-itop{display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;font-weight:700}
        .bc-tag{display:inline-block;background:#ffedd5;color:#c2410c;font-size:.78rem;padding:2px 8px;border-radius:4px;margin-top:3px}
        .bc-del{background:#fee2e2;color:#b91c1c;border:none;border-radius:6px;padding:4px 8px;font-size:.8rem;cursor:pointer}
        .bc-mfoot{padding:12px 16px;border-top:1px solid #e2e8f0;background:#fff}
        .bc-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .bc-abtn{min-height:42px;border:none;border-radius:8px;font-size:.88rem;font-weight:600;cursor:pointer;color:#fff}
        @media(max-width:600px){.bc-lbl{display:none}}
        @media print{body.bc-print>*:not(#bcSheet){display:none!important}#bcSheet{display:block!important;font-family:sans-serif}}
    `;
    document.head.appendChild(st);

    function renderBadge() {
        const hdr = document.querySelector('.header-container');
        if (!hdr) return;
        const list = getList();
        let btn = document.getElementById('bcHdrBtn');
        if (!list.length) { if (btn) btn.remove(); return; }
        if (!btn) {
            btn = document.createElement('button');
            btn.id = 'bcHdrBtn'; btn.type = 'button'; btn.className = 'bc-hdr-btn';
            btn.onclick = openModal;
            const nav = hdr.querySelector('.nav');
            nav ? hdr.insertBefore(btn, nav) : hdr.appendChild(btn);
        }
        const sum = list.reduce((a, x) => a + (x.cost || 0), 0);
        btn.innerHTML = '📋 <span class="bc-lbl">Кошторис</span> <span class="bc-badge">' + list.length + '</span>' + (sum > 0 ? ' • ' + fmt(sum) + ' грн' : '');
    }

    function capture() {
        const box = document.querySelector('.calc-result-box');
        if (!box) return null;
        const title = document.querySelector('h1')?.textContent.trim() || 'Розрахунок';
        const roomNote = document.getElementById('bcRoomInp')?.value.trim() || '';
        const mainText = box.querySelector('.result-main-card')?.innerText.replace(/\n+/g, ' — ').trim() || '';
        const details = Array.from(box.querySelectorAll('.result-list li')).map(li => li.innerText.replace(/\n+/g, ' ').trim()).filter(Boolean);
        let cost = 0;
        const cEl = document.getElementById('costTotalVal'), cRow = document.getElementById('costTotalRow');
        if (cEl && cRow && cRow.style.display !== 'none') cost = parseFloat(cEl.textContent.replace(/[^\d.]/g, '')) || 0;
        else {
            const m = box.innerText.match(/([\d\s.,]+)\s*грн/gi);
            if (m) cost = Math.max(...m.map(s => parseFloat(s.replace(/[^\d.]/g, '')) || 0));
        }
        const u = new URL(location.origin + location.pathname);
        u.searchParams.set('share', '1');
        document.querySelectorAll('.calc-form-box input[id], .calc-form-box select[id]').forEach(el => {
            if (!['hidden', 'button', 'submit'].includes(el.type) && el.id) u.searchParams.set(el.id, el.type === 'checkbox' ? (el.checked ? '1' : '0') : el.value);
        });
        const up = document.getElementById('unitPriceInput');
        if (up && up.value) u.searchParams.set('unitPriceInput', up.value);
        return { id: Date.now().toString(), title, roomNote, mainText, details, cost, url: u.toString() };
    }

    function injectBtn() {
        const box = document.querySelector('.calc-result-box');
        if (!box || document.getElementById('bcAddBox')) return;
        const anchor = document.getElementById('shareMessengersBox') || document.getElementById('printBtn') || document.getElementById('copyBtn') || box.querySelector('.btn-copy');
        if (!anchor) return;
        const wrap = document.createElement('div');
        wrap.id = 'bcAddBox'; wrap.className = 'bc-add-box';
        const inp = document.createElement('input');
        inp.id = 'bcRoomInp'; inp.className = 'bc-room-inp'; inp.placeholder = 'Примітка або кімната (напр. Кухня, Спальня)';
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'bc-add-btn'; btn.textContent = '➕ Додати в кошторис об\'єкта';
        btn.onclick = () => {
            const item = capture(); if (!item) return;
            const list = getList(); list.push(item); saveList(list);
            btn.style.background = '#16a34a'; btn.textContent = '✅ Додано! У кошторисі: ' + list.length + ' поз.';
            setTimeout(() => { btn.style.background = ''; btn.textContent = '➕ Додати в кошторис об\'єкта'; }, 2000);
        };
        wrap.append(inp, btn);
        anchor.after(wrap);
    }

    function buildText() {
        const list = getList();
        let sum = 0, t = '🏗️ ЗВЕДЕНИЙ КОШТОРИС ОБ\'ЄКТА (БудКальк)\n====================================\n\n';
        list.forEach((x, i) => {
            t += (i + 1) + '. ' + x.title + (x.roomNote ? ' [' + x.roomNote + ']' : '') + '\n';
            if (x.mainText) t += '   ★ ' + x.mainText + '\n';
            x.details.forEach(d => t += '   • ' + d + '\n');
            if (x.cost > 0) { sum += x.cost; t += '   💰 Вартість: ' + fmt(x.cost) + ' грн\n'; }
            t += '\n';
        });
        if (sum > 0) t += '====================================\n💵 РАЗОМ ЗА ОБ\'ЄКТОМ: ' + fmt(sum) + ' грн\n';
        return t + '\nРозраховано на https://bud-calc.com.ua';
    }

    function printEst() {
        const list = getList(); if (!list.length) return;
        let sh = document.getElementById('bcSheet') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'bcSheet' });
        sh.innerHTML = '';
        const w = Object.assign(document.createElement('div'), { style: 'max-width:750px;margin:0 auto;padding:20px' });
        w.append(Object.assign(document.createElement('h1'), { textContent: 'Зведений кошторис матеріалів — БудКальк', style: 'font-size:20px;margin:0 0 12px' }));
        let sum = 0;
        list.forEach((x, i) => {
            if (x.cost > 0) sum += x.cost;
            const r = Object.assign(document.createElement('div'), { style: 'border-bottom:1px solid #ccc;padding:8px 0' });
            r.append(Object.assign(document.createElement('div'), { textContent: (i + 1) + '. ' + x.title + (x.roomNote ? ' — ' + x.roomNote : ''), style: 'font-weight:bold' }));
            r.append(Object.assign(document.createElement('div'), { textContent: x.mainText, style: 'margin:4px 0' }));
            x.details.forEach(d => r.append(Object.assign(document.createElement('div'), { textContent: '• ' + d, style: 'font-size:13px;padding-left:12px' })));
            if (x.cost > 0) r.append(Object.assign(document.createElement('div'), { textContent: 'Вартість: ' + fmt(x.cost) + ' грн', style: 'font-weight:bold;margin-top:4px' }));
            w.append(r);
        });
        if (sum > 0) w.append(Object.assign(document.createElement('div'), { textContent: 'Разом за кошторисом: ' + fmt(sum) + ' грн', style: 'margin-top:16px;font-size:18px;font-weight:bold;text-align:right' }));
        sh.append(w);
        document.body.classList.add('bc-print');
        window.print();
        setTimeout(() => document.body.classList.remove('bc-print'), 500);
    }

    function openModal() {
        let bg = document.getElementById('bcModal');
        if (!bg) {
            bg = Object.assign(document.createElement('div'), { id: 'bcModal', className: 'bc-bg' });
            bg.onclick = e => { if (e.target === bg) bg.classList.remove('open'); };
            const mdl = Object.assign(document.createElement('div'), { className: 'bc-mdl' });
            const hd = Object.assign(document.createElement('div'), { className: 'bc-mhead' });
            const cl = Object.assign(document.createElement('button'), { textContent: '×', style: 'background:none;border:none;color:#fff;font-size:1.5rem;cursor:pointer' });
            cl.onclick = () => bg.classList.remove('open');
hd.append(Object.assign(document.createElement('h2'), { textContent: '📋 Зведений кошторис об\'єкта', style: 'margin:0;font-size:1.05rem' }), cl);

mdl.append(hd, Object.assign(document.createElement('div'), { id: 'bcMBody', className: 'bc-mbody' }), Object.assign(document.createElement('div'), { id: 'bcMFoot', className: 'bc-mfoot' }));
bg.append(mdl); document.body.append(bg);
}
renderModal();
bg.classList.add('open');
}
function renderModal() {
const body = document.getElementById('bcMBody'), foot = document.getElementById('bcMFoot');
if (!body || !foot) return;
body.innerHTML = ''; foot.innerHTML = '';
const list = getList();
if (!list.length) {
body.append(Object.assign(document.createElement('p'), { textContent: 'Кошторис порожній. Додайте розрахунки зі сторінок калькуляторів.', style: 'text-align:center;color:#64748b;padding:20px 0' }));
return;
}
let sum = 0;
list.forEach((x, i) => {
if (x.cost > 0) sum += x.cost;
const c = Object.assign(document.createElement('div'), { className: 'bc-item' });
const top = Object.assign(document.createElement('div'), { className: 'bc-itop' });
const tw = document.createElement('div');
tw.append(Object.assign(document.createElement('div'), { textContent: (i + 1) + '. ' + x.title }));
if (x.roomNote) tw.append(Object.assign(document.createElement('div'), { className: 'bc-tag', textContent: '📍 ' + x.roomNote }));
const del = Object.assign(document.createElement('button'), { className: 'bc-del', textContent: 'Видалити' });
del.onclick = () => { saveList(getList().filter(k => k.id !== x.id)); renderModal(); };
top.append(tw, del);
c.append(top, Object.assign(document.createElement('div'), { textContent: x.mainText, style: 'font-weight:700;color:#ea580c;margin-bottom:4px' }));
x.details.forEach(d => c.append(Object.assign(document.createElement('div'), { textContent: '• ' + d, style: 'font-size:.85rem;color:#475569' })));
if (x.cost > 0) c.append(Object.assign(document.createElement('div'), { textContent: '💰 ' + fmt(x.cost) + ' грн', style: 'margin-top:6px;font-weight:700;color:#16a34a' }));
c.append(Object.assign(document.createElement('a'), { href: x.url, textContent: '✏️ Змінити розрахунок', style: 'display:inline-block;margin-top:6px;font-size:.8rem;color:#2563eb' }));
body.append(c);
});
const bar = Object.assign(document.createElement('div'), { style: 'display:flex;justify-content:space-between;font-weight:700;margin-bottom:10px' });
bar.append(Object.assign(document.createElement('span'), { textContent: 'Позицій: ' + list.length }), Object.assign(document.createElement('span'), { textContent: sum > 0 ? 'Разом: ' + fmt(sum) + ' грн' : '' }));
const g = Object.assign(document.createElement('div'), { className: 'bc-grid' });
const mkBtn = (txt, bg, fn) => Object.assign(document.createElement('button'), { type: 'button', className: 'bc-abtn', textContent: txt, style: 'background:' + bg, onclick: fn });
const cp = mkBtn('📋 Скопіювати все', '#ea580c', () => { navigator.clipboard.writeText(buildText()); cp.textContent = '✅ Скопійовано!'; setTimeout(() => cp.textContent = '📋 Скопіювати все', 2000); });
const pr = mkBtn('🖨️ Друк / PDF', '#475569', printEst);
const tg = mkBtn('✈️ Telegram', '#24A1DE', () => {
    const u = 'https://bud-calc.com.ua';
    const t = buildText();
    window.open('https://t.me' + '/share/url?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(t), '_blank', 'noopener,noreferrer');
});


const vb = mkBtn('💬 Viber', '#7360F2', () => location.href = 'viber://forward?text=' + encodeURIComponent(buildText()));
g.append(cp, pr, tg, vb);
const clr = Object.assign(document.createElement('button'), { textContent: 'Очистити все', style: 'background:none;border:none;color:#94a3b8;font-size:.8rem;text-decoration:underline;cursor:pointer;float:right;margin-top:8px', onclick: () => { saveList([]); renderModal(); } });
foot.append(bar, g, clr);
}
renderBadge();
injectBtn();
})();
