(function() {
    if (!document.querySelector('link[rel="icon"]')) {
        const link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/svg+xml';
        link.href = '/favicon.svg';
        document.head.appendChild(link);
    }
})();
(function() {
  let path = window.location.pathname;

  // 0. Відрізаємо префікс репозиторію /bud-calc, якщо сторінку відкрили через github.io
  if (path.startsWith('/bud-calc/')) {
    path = path.replace('/bud-calc', '');
  } else if (path === '/bud-calc') {
    path = '/';
  }

  // 1. Головна сторінка: /index.html -> /
  if (path === '/index.html') {
    path = '/';
  } 
  // 2. Внутрішні сторінки: додаємо .html тим URL, які відкрили без розширення
  else if (!path.endsWith('/') && !path.endsWith('.html')) {
    path += '.html';
  }

  const canonicalUrl = 'https://bud-calc.com.ua' + path;

  // Автоматичний редірект з технічного субдомену github.io на основний домен
  if (window.location.hostname === 'vladimir402026.github.io') {
    window.location.replace(canonicalUrl + window.location.search);
    return;
  }

  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', canonicalUrl);
})();


document.addEventListener('DOMContentLoaded', () => {
    const formBox = document.querySelector('.calc-form-box');
    const resultBox = document.querySelector('.calc-result-box');
    if (!formBox || !resultBox) return;

    const calcFn = Object.keys(window).find(
        k => (k.startsWith('calculate') || k.startsWith('calc')) && typeof window[k] === 'function'
    );

    function getMainQuantity() {
        const card = resultBox.querySelector('.result-main-card');
        const strong = card?.querySelector('strong');
        if (!strong) return { qty: 0, unit: 'од.' };
        const raw = strong.textContent.trim();

        if (raw.includes('$') || raw.includes('грн')) {
            return { qty: 0, unit: '' };
        }

        if (raw.includes('×')) {
            const areaMatch = card.textContent.replace(',', '.').match(/[\d.]+(?=\s*м²)/);
            if (areaMatch) {
                return { qty: parseFloat(areaMatch.toString()), unit: 'м²' };
            }
            return { qty: 0, unit: '' };
        }

        const match = raw.replace(',', '.').match(/[\d.]+/);
        const qty = match ? parseFloat(match.toString()) : 0;
        const unit = raw.replace(/[\d.,\s~]+/, '').trim() || 'од.';
        return { qty, unit };
    }

    let costInput = null;
    let costTotalEl = null;
    let costUnitLabel = null;

    // Не дублюємо блок вартості, якщо в самій формі вже є розрахунок ціни в грн
    const hasFormPrice = formBox.textContent.includes('Ціна за') || resultBox.textContent.includes('грн');

    const initialMain = getMainQuantity();
    if (!hasFormPrice && initialMain.qty > 0 && initialMain.unit !== '') {
        const costBox = document.createElement('div');
        costBox.id = 'costEstimatorBox';
        costBox.style.cssText = 'margin: 16px 0; padding: 14px; background: #fff; border: 1px solid #fed7aa; border-radius: 8px;';
        costBox.innerHTML = `
            <div style="font-size: 0.9rem; font-weight: 700; color: #1e293b; margin-bottom: 8px;">
                💰 Орієнтовна вартість (необов'язково)
            </div>
            <div style="display: flex; gap: 10px; align-items: center;">
                <input type="number" id="unitPriceInput" placeholder="Ціна за 1 ${initialMain.unit} (грн)" min="0" step="1"
                    style="width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 0.95rem;">
            </div>
            <div id="costTotalRow" style="display: none; margin-top: 10px; padding-top: 8px; border-top: 1px dashed #cbd5e1; justify-content: space-between; align-items: center;">
                <span style="font-size: 0.9rem; color: #334155;">Разом за матеріал:</span>
                <strong id="costTotalVal" style="font-size: 1.2rem; color: #ea580c;">0 грн</strong>
            </div>
        `;

        const resultList = resultBox.querySelector('.result-list');
        if (resultList) {
            resultList.insertAdjacentElement('afterend', costBox);
        }

        costInput = document.getElementById('unitPriceInput');
        costTotalEl = document.getElementById('costTotalVal');
        costUnitLabel = document.getElementById('costTotalRow');
    }

    function updateCost() {
        if (!costInput || !costTotalEl || !costUnitLabel) return;
        const { qty, unit } = getMainQuantity();
        costInput.placeholder = `Ціна за 1 ${unit} (грн)`;
        const price = parseFloat(costInput.value) || 0;

        if (price > 0 && qty > 0) {
            const total = Math.round(qty * price);
            const formatted = total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
            costTotalEl.textContent = `${formatted} грн`;
            costUnitLabel.style.display = 'flex';
        } else {
            costUnitLabel.style.display = 'none';
        }
    }

    const run = () => {
        if (calcFn) window[calcFn]();
        updateCost();
    };

    if (costInput) {
        costInput.addEventListener('input', updateCost);
    }

    // 1. Відновлення значень форми з посилання (якщо відкрито через Telegram / Viber)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('share')) {
        formBox.querySelectorAll('input[id], select[id]').forEach(el => {
            if (el.type === 'hidden' || el.type === 'button' || el.type === 'submit') return;
            if (urlParams.has(el.id)) {
                if (el.type === 'checkbox') {
                    el.checked = urlParams.get(el.id) === '1';
                } else {
                    el.value = urlParams.get(el.id);
                }
            }
        });
        if (costInput && urlParams.has('unitPriceInput')) {
            costInput.value = urlParams.get('unitPriceInput');
        }
    }

    // 2. Генерація посилання з усіма поточними параметрами розрахунку
    function getShareUrl() {
        const shareUrl = new URL(window.location.origin + window.location.pathname);
        shareUrl.searchParams.set('share', '1');
        formBox.querySelectorAll('input[id], select[id]').forEach(el => {
            if (el.type === 'hidden' || el.type === 'button' || el.type === 'submit' || !el.id) return;
            if (el.type === 'checkbox') {
                shareUrl.searchParams.set(el.id, el.checked ? '1' : '0');
            } else if (el.value !== '') {
                shareUrl.searchParams.set(el.id, el.value);
            }
        });
        if (costInput && costInput.value !== '') {
            shareUrl.searchParams.set('unitPriceInput', costInput.value);
        }
        return shareUrl.toString();
    }

    // 3. Єдина функція збору тексту кошторису (для копіювання, Telegram і Viber)
    function buildEstimateText() {
        const titleEl = document.querySelector('h1');
        const title = titleEl ? titleEl.textContent.trim() : 'Розрахунок';
        let text = `📐 ${title} (БудКальк):\n\n`;

        const main = resultBox.querySelector('.result-main-card');
        if (main) text += `★ ${main.innerText.replace(/\n+/g, ' ')}\n`;

        resultBox.querySelectorAll('.result-list li').forEach(li => {
            text += `• ${li.innerText.replace(/\n+/g, ' ')}\n`;
        });

        if (costInput && parseFloat(costInput.value) > 0 && costTotalEl) {
            text += `\n💰 Орієнтовна вартість: ${costTotalEl.textContent} (по ${costInput.value} грн)\n`;
        }

        text += `\n🔗 Відкрити розрахунок: ${getShareUrl()}`;
        return text;
    }

    const oldBtn = document.getElementById('copyBtn') || resultBox.querySelector('.btn-copy');
    if (oldBtn) {
        const btn = oldBtn.cloneNode(true);
        btn.removeAttribute('onclick');
        oldBtn.replaceWith(btn);

        btn.addEventListener('click', () => {
            navigator.clipboard.writeText(buildEstimateText());
            const orig = btn.textContent;
            btn.textContent = '✅ Скопійовано!';
            setTimeout(() => (btn.textContent = orig), 2000);
        });

               let anchorEl = btn;
        if (!document.getElementById('printBtn')) {
            const pdf = document.createElement('button');
            pdf.id = 'printBtn';
            pdf.type = 'button';
            pdf.className = btn.className;
            pdf.style.marginTop = '8px';
            pdf.style.background = '#475569';
            pdf.textContent = '🖨️ Зберегти в PDF / Друк';
            pdf.onclick = () => window.print();
            btn.after(pdf);
            anchorEl = pdf;
        }

        if (!document.getElementById('shareMessengersBox')) {
            const shareBox = document.createElement('div');
            shareBox.id = 'shareMessengersBox';
            shareBox.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px;width:100%;';

            const s = 'display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:46px;border:none;border-radius:8px;padding:12px;font-family:inherit;font-size:0.95rem;font-weight:600;cursor:pointer;color:#fff;';

            const tgBtn = document.createElement('button');
            tgBtn.type = 'button';
            tgBtn.style.cssText = s + 'background:#24A1DE;';
            tgBtn.textContent = '✈️ Telegram';

            const vbBtn = document.createElement('button');
            vbBtn.type = 'button';
            vbBtn.style.cssText = s + 'background:#7360F2;';
            vbBtn.textContent = '💬 Viber';

            shareBox.append(tgBtn, vbBtn);
            anchorEl.after(shareBox);

            tgBtn.addEventListener('click', () => {
                const u = getShareUrl();
                const t = buildEstimateText().replace(`\n🔗 Відкрити розрахунок: ${u}`, '');
                window.open('https://t.me' + '/share/url?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(t), '_blank', 'noopener,noreferrer');
            });

            vbBtn.addEventListener('click', () => {
                window.location.href = 'viber://forward?text=' + encodeURIComponent(buildEstimateText());
            });
        }
    }

    run();
    formBox.querySelectorAll('input, select').forEach(el => {
        el.addEventListener('input', run);
        el.addEventListener('change', run);
    });

    // SEO-мікророзмітка Schema.org
    const title = document.querySelector('h1')?.textContent.trim();
    const desc = document.querySelector('meta[name="description"]')?.getAttribute('content') || title;
        const url = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || ('https://bud-calc.com.ua' + window.location.pathname);

    if (title) {
        const schemas = [{
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": title,
            "description": desc,
            "url": url,
            "applicationCategory": "UtilitiesApplication",
            "operatingSystem": "All",
            "inLanguage": "uk",
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "UAH" }
        }];

        const faqItems = [];
        document.querySelectorAll('.seo-article li').forEach(li => {
            const strong = li.querySelector('strong');
            if (strong && strong.textContent.includes('?')) {
                const q = strong.textContent.trim();
                const a = li.textContent.replace(q, '').trim();
                if (a.length > 10) {
                    faqItems.push({
                        "@type": "Question",
                        "name": q,
                        "acceptedAnswer": { "@type": "Answer", "text": a }
                    });
                }
            }
        });
        if (faqItems.length > 0) {
            schemas.push({ "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faqItems });
        }

        schemas.forEach(obj => {
            const s = document.createElement('script');
            s.type = 'application/ld+json';
            s.textContent = JSON.stringify(obj);
            document.head.appendChild(s);
        });
    }
  // === MICROSOFT CLARITY ===
(function(c, l, a, r, i, t, y) {
  c[a] = c[a] || function() { (c[a].q = c[a].q || []).push(arguments); };
  t = l.createElement(r);
  t.async = 1;
  t.src = "https://www.clarity.ms/tag/" + i;
  y = l.getElementsByTagName(r)[0];
  y.parentNode.insertBefore(t, y);
})(window, document, "clarity", "script", "zk9rl3wxqm");

});
// === АВТОМАТИЧНІ ПОСИЛАННЯ У ФУТЕРІ ДЛЯ ADSENSE ===
document.addEventListener('DOMContentLoaded', function() {
  const footerP = document.querySelector('.footer p');
  if (footerP && !footerP.innerHTML.includes('privacy.html')) {
    const isSubfolder = /\/(stiny|pidloga|inzheneriya|zagalni|statti)\//.test(window.location.pathname);
    const prefix = isSubfolder ? '../' : '';
    footerP.innerHTML += ` | <a href="${prefix}about.html" style="color: inherit; text-decoration: underline;">Про проєкт</a> | <a href="${prefix}privacy.html" style="color: inherit; text-decoration: underline;">Політика конфіденційності</a>`;
  }
  // Підключення Google AdSense
(function() {
  if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
    var adsScript = document.createElement('script');
    adsScript.async = true;
   adsScript.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7994796927762049';
    adsScript.crossOrigin = 'anonymous';
    document.head.appendChild(adsScript);
  }
})();
    // Підключення модуля «Зведений кошторис об'єкта»
  if (!document.querySelector('script[src*="estimate.js"]')) {
    const isSub = /\/(stiny|pidloga|inzheneriya|zagalni|statti)\//.test(window.location.pathname);
    const estScript = document.createElement('script');
    estScript.src = (isSub ? '../' : '') + 'js/estimate.js?v=3';
    document.body.appendChild(estScript);
  }



});

