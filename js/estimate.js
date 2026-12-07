(function () {
    const STORAGE_KEY = 'budcalc_estimate_v1';

    function getEstimate() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (e) {
            return [];
        }
    }

    function saveEstimate(list) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (e) {}
        renderHeaderBadge();
    }

    function formatMoney(num) {
        return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }

    const style = document.createElement('style');
    style.textContent = `
        .bc-est-header-btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: #0f172a;
            color: #fff;
            border: 1px solid #334155;
            border-radius: 8px;
            padding: 7px 12px;
            font-size: 0.85rem;
            font-weight: 600;
            cursor: pointer;
            margin-left: auto;
            white-space: nowrap;
            transition: background 0.2s;
        }
        .bc-est-header-btn:hover { background: #ea580c; border-color: #ea580c; }
        .bc-est-badge {
            background: #ea580c;
            color: #fff;
            border-radius: 999px;
            padding: 1px 7px;
            font-size: 0.78rem;
            font-weight: 700;
        }
        .bc-add-box {
            margin-top: 10px;
            padding: 10px;
            background: #f8fafc;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .bc-room-input {
            width: 100%;
            padding: 8px 10px;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            font-size: 0.88rem;
            box-sizing: border-box;
        }
        .bc-add-btn {
            width: 100%;
            min-height: 44px;
            background: #0f172a;
            color: #fff;
            border: none;
            border-radius: 8px;
            font-size: 0.95rem;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.2s;
        }
        .bc-add-btn:hover { background: #1e293b; }
        .bc-modal-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(15, 23, 42, 0.65);
            z-index: 9999;
            display: none;
            align-items: center;
            justify-content: center;
            padding: 12px;
        }
        .bc-modal-backdrop.open { display: flex; }
        .bc-modal {
            background: #fff;
            width: 100%;
            max-width: 640px;
            max-height: 90vh;
            border-radius: 12px;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
        }
        .bc-modal-head {
            padding: 14px 16px;
            background: #0f172a;
            color: #fff;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .bc-modal-head h2 { margin: 0; font-size: 1.05rem; }
        .bc-modal-close {
            background: none;
            border: none;
            color: #cbd5e1;
            font-size: 1.5rem;
            line-height: 1;
            cursor: pointer;
        }
        .bc-modal-body {
            padding: 14px 16px;
            overflow-y: auto;
            flex: 1;
        }
        .bc-est-item {
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 12px;
            margin-bottom: 10px;
            background: #f8fafc;
        }
        .bc-est-item-top {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 8px;
            margin-bottom: 6px;
        }
        .bc-est-item-title {
            font-weight: 700;
            color: #0f172a;
            font-size: 0.95rem;
        }
        .bc-est-room-tag {
            display: inline-block;
            background: #ffedd5;
            color: #c2410c;
            font-size: 0.78rem;
            font-weight: 600;
            padding: 2px 8px;
            border-radius: 4px;
            margin-top: 3px;
        }
        .bc-est-del {
            background: #fee2e2;
            color: #b91c1c;
            border: none;
            border-radius: 6px;
            padding: 4px 8px;
            font-size: 0.8rem;
            cursor: pointer;
            flex-shrink: 0;
        }
        .bc-est-main {
            font-weight: 700;
            color: #ea580c;
            font-size: 0.95rem;
            margin-bottom: 4px;
        }
        .bc-est-details {
            margin: 0;
            padding-left: 16px;
            font-size: 0.85rem;
            color: #475569;
        }
        .bc-est-cost {
            margin-top: 6px;
            font-size: 0.88rem;
            font-weight: 700;
            color: #16a34a;
        }
        .bc-est-link {
            display: inline-block;
            margin-top: 6px;
            font-size: 0.8rem;
            color: #2563eb;
            text-decoration: underline;
        }
        .bc-modal-foot {
            padding: 12px 16px;
            border-top: 1px solid #e2e8f0;
            background: #fff;
        }
        .bc-total-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
            font-size: 1rem;
            font-weight: 700;
            color: #0f172a;
        }
        .bc-actions-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
        }
        .bc-act-btn {
            min-height: 42px;
            border: none;
            border-radius: 8px;
            font-size: 0.88rem;
            font-weight: 600;
            cursor: pointer;
            color: #fff;
            padding: 8px;
        }
        @media (max-width: 600px) {
            .bc-est-header-btn { padding: 6px 9px; font-size: 0.8rem; }
            .bc-est-label-text { display: none; }
        }
        @media print {
            body.bc-printing-estimate > *:not(#bcPrintSheet) { display: none !important; }
            #bcPrintSheet { display: block !important; font-family: sans-serif; color: #000; }
        }
    `;
    document.head.appendChild(style);
    function renderHeaderBadge() {
        const headerContainer = document.querySelector('.header-container');
        if (!headerContainer) return;

        const list = getEstimate();
        let btn = document.getElementById('bcHeaderEstimateBtn');

        if (list.length === 0) {
            if (btn) btn.remove();
            return;
        }

        if (!btn) {
            btn = document.createElement('button');
            btn.id = 'bcHeaderEstimateBtn';
            btn.type = 'button';
            btn.className = 'bc-est-header-btn';
            btn.addEventListener('click', openModal);
            const nav = headerContainer.querySelector('.nav');
            if (nav) {
                headerContainer.insertBefore(btn, nav);
            } else {
                headerContainer.appendChild(btn);
            }
        }

        const totalSum = list.reduce((acc, item) => acc + (item.cost || 0), 0);
        const sumText = totalSum > 0 ? ' • ' + formatMoney(totalSum) + ' грн' : '';
        btn.innerHTML = '📋 <span class="bc-est-label-text">Кошторис</span> <span class="bc-est-badge">' + list.length + '</span>' + sumText;
    }

    function captureCurrentCalculation() {
        const resultBox = document.querySelector('.calc-result-box');
        if (!resultBox) return null;

        const titleEl = document.querySelector('h1');
        const title = titleEl ? titleEl.textContent.trim() : 'Розрахунок';
        const roomInput = document.getElementById('bcRoomNoteInput');
        const roomNote = roomInput ? roomInput.value.trim() : '';

        const mainCard = resultBox.querySelector('.result-main-card');
        const mainText = mainCard ? mainCard.innerText.replace(/\n+/g, ' — ').trim() : '';

        const details = [];
        resultBox.querySelectorAll('.result-list li').forEach(function (li) {
            const line = li.innerText.replace(/\n+/g, ' ').trim();
            if (line) details.push(line);
        });

        let cost = 0;
        const estCostEl = document.getElementById('costTotalVal');
        const estCostRow = document.getElementById('costTotalRow');
        if (estCostEl && estCostRow && estCostRow.style.display !== 'none') {
            cost = parseFloat(estCostEl.textContent.replace(/[^\d.]/g, '')) || 0;
        } else {
            const fullText = resultBox.innerText;
            const uahMatches = fullText.match(/([\d\s.,]+)\s*грн/gi);
            if (uahMatches && uahMatches.length > 0) {
                const nums = uahMatches.map(function (m) {
                    return parseFloat(m.replace(/[^\d.]/g, '')) || 0;
                });
                cost = Math.max.apply(null, nums);
            }
        }

        const formBox = document.querySelector('.calc-form-box');
        const shareUrl = new URL(window.location.origin + window.location.pathname);
        shareUrl.searchParams.set('share', '1');
        if (formBox) {
            formBox.querySelectorAll('input[id], select[id]').forEach(function (el) {
                if (el.type === 'hidden' || el.type === 'button' || el.type === 'submit' || !el.id) return;
                if (el.type === 'checkbox') {
                    shareUrl.searchParams.set(el.id, el.checked ? '1' : '0');
                } else if (el.value !== '') {
                    shareUrl.searchParams.set(el.id, el.value);
                }
            });
        }
        const unitPriceInput = document.getElementById('unitPriceInput');
        if (unitPriceInput && unitPriceInput.value !== '') {
            shareUrl.searchParams.set('unitPriceInput', unitPriceInput.value);
        }

        return {
            id: Date.now().toString(),
            title: title,
            roomNote: roomNote,
            mainText: mainText,
            details: details,
            cost: cost,
            url: shareUrl.toString()
        };
    }

    function injectAddButton() {
        const resultBox = document.querySelector('.calc-result-box');
        if (!resultBox || document.getElementById('bcAddEstimateBox')) return;

        const anchor = document.getElementById('shareMessengersBox') ||
            document.getElementById('printBtn') ||
            document.getElementById('copyBtn') ||
            resultBox.querySelector('.btn-copy');
        if (!anchor) return;

        const box = document.createElement('div');
        box.id = 'bcAddEstimateBox';
        box.className = 'bc-add-box';

        const input = document.createElement('input');
        input.type = 'text';
        input.id = 'bcRoomNoteInput';
        input.className = 'bc-room-input';
        input.placeholder = 'Примітка або кімната (напр. Кухня, Стіни спальні)';
        input.maxLength = 50;

        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.id = 'bcAddEstimateBtn';
        addBtn.className = 'bc-add-btn';
        addBtn.textContent = '➕ Додати в кошторис об\'єкта';

        box.appendChild(input);
        box.appendChild(addBtn);
        anchor.after(box);

        addBtn.addEventListener('click', function () {
            const item = captureCurrentCalculation();
            if (!item) return;

            const list = getEstimate();
            list.push(item);
            saveEstimate(list);

            const orig = addBtn.textContent;
            addBtn.style.background = '#16a34a';
            addBtn.textContent = '✅ Додано! У кошторисі: ' + list.length + ' поз.';
            setTimeout(function () {
                addBtn.style.background = '';
                addBtn.textContent = orig;
            }, 2200);
        });
    }

    function buildFullEstimateText() {
        const list = getEstimate();
        if (list.length === 0) return '';

        let text = '🏗️ ЗВЕДЕНИЙ КОШТОРИС ОБ\'ЄКТА (БудКальк)\n';
        text += '====================================\n\n';

        let totalSum = 0;
        list.forEach(function (item, idx) {
            const room = item.roomNote ? ' [' + item.roomNote + ']' : '';
            text += (idx + 1) + '. ' + item.title + room + '\n';
            if (item.mainText) text += '   ★ ' + item.mainText + '\n';
            item.details.forEach(function (d) {
                text += '   • ' + d + '\n';
            });
            if (item.cost > 0) {
                totalSum += item.cost;
                text += '   💰 Вартість: ' + formatMoney(item.cost) + ' грн\n';
            }
            text += '\n';
        });    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function printFullEstimate() {
        const list = getEstimate();
        if (list.length === 0) return;

        let sheet = document.getElementById('bcPrintSheet');
        if (!sheet) {
            sheet = document.createElement('div');
            sheet.id = 'bcPrintSheet';
            sheet.style.display = 'none';
            document.body.appendChild(sheet);
        }

        let totalSum = 0;
        const rowsHtml = list.map(function (item, idx) {
            if (item.cost > 0) totalSum += item.cost;
            const roomBadge = item.roomNote ? ' — <em>' + escapeHtml(item.roomNote) + '</em>' : '';
            const detailsHtml = item.details.map(function (d) {
                return '<li>' + escapeHtml(d) + '</li>';
            }).join('');
            const costHtml = item.cost > 0
                ? '<div style="margin-top:4px;font-weight:bold;">Орієнтовна вартість: ' + formatMoney(item.cost) + ' грн</div>'
                : '';

            return '<div style="border-bottom:1px solid #ccc;padding:10px 0;">' +
                '<div style="font-weight:bold;font-size:15px;">' + (idx + 1) + '. ' + escapeHtml(item.title) + roomBadge + '</div>' +
                '<div style="margin:4px 0;font-size:14px;">' + escapeHtml(item.mainText) + '</div>' +
                '<ul style="margin:4px 0;padding-left:18px;font-size:13px;">' + detailsHtml + '</ul>' +
                costHtml +
                '</div>';
        }).join('');

        const dateStr = new Date().toLocaleDateString('uk-UA');
        const totalBlock = totalSum > 0
            ? '<div style="margin-top:16px;font-size:17px;font-weight:bold;text-align:right;">Разом за кошторисом: ' + formatMoney(totalSum) + ' грн</div>'
            : '';

        sheet.innerHTML = '<div style="max-width:750px;margin:0 auto;padding:20px;">' +
            '<h1 style="font-size:20px;margin:0 0 4px;">Зведений кошторис матеріалів — БудКальк</h1>' +
            '<div style="font-size:12px;color:#555;margin-bottom:16px;">Дата формування: ' + dateStr + ' | Сайт: bud-calc.com.ua</div>' +
            rowsHtml +
            totalBlock +
            '</div>';

        document.body.classList.add('bc-printing-estimate');
        window.print();
        setTimeout(function () {
            document.body.classList.remove('bc-printing-estimate');
        }, 500);
    }

    function openModal() {
        let backdrop = document.getElementById('bcEstimateModal');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'bcEstimateModal';
            backdrop.className = 'bc-modal-backdrop';
            backdrop.innerHTML =
                '<div class="bc-modal" role="dialog" aria-modal="true">' +
                    '<div class="bc-modal-head">' +
                        '<h2>📋 Зведений кошторис об\'єкта</h2>' +
                        '<button type="button" class="bc-modal-close" id="bcModalCloseBtn" aria-label="Закрити">&times;</button>' +
                    '</div>' +
                    '<div class="bc-modal-body" id="bcModalBody"></div>' +
                    '<div class="bc-modal-foot" id="bcModalFoot"></div>' +
                '</div>';
            document.body.appendChild(backdrop);

            backdrop.addEventListener('click', function (e) {
                if (e.target === backdrop) backdrop.classList.remove('open');
            });
            document.getElementById('bcModalCloseBtn').addEventListener('click', function () {
                backdrop.classList.remove('open');
            });
        }

        renderModalContent();
        backdrop.classList.add('open');
    }

    function renderModalContent() {
        const body = document.getElementById('bcModalBody');
        const foot = document.getElementById('bcModalFoot');
        if (!body || !foot) return;

        const list = getEstimate();
        if (list.length === 0) {
            body.innerHTML = '<p style="text-align:center;color:#64748b;padding:24px 0;">Кошторис поки що порожній. Розрахуйте потрібні матеріали на сторінках калькуляторів і натисніть «Додати в кошторис об\'єкта».</p>';
            foot.innerHTML = '';
            return;
        }

        let totalSum = 0;
        body.innerHTML = list.map(function (item, idx) {
            if (item.cost > 0) totalSum += item.cost;
            const roomHtml = item.roomNote
                ? '<div class="bc-est-room-tag">📍 ' + escapeHtml(item.roomNote) + '</div>'
                : '';
            const detailsHtml = item.details.map(function (d) {
                return '<li>' + escapeHtml(d) + '</li>';
            }).join('');
            const costHtml = item.cost > 0
                ? '<div class="bc-est-cost">💰 ' + formatMoney(item.cost) + ' грн</div>'
                : '';

            return '<div class="bc-est-item">' +
                '<div class="bc-est-item-top">' +
                    '<div>' +
                        '<div class="bc-est-item-title">' + (idx + 1) + '. ' + escapeHtml(item.title) + '</div>' +
                        roomHtml +
                    '</div>' +
                    '<button type="button" class="bc-est-del" data-del-id="' + escapeHtml(item.id) + '">Видалити</button>' +
                '</div>' +
                '<div class="bc-est-main">' + escapeHtml(item.mainText) + '</div>' +
                '<ul class="bc-est-details">' + detailsHtml + '</ul>' +
                costHtml +
                '<a href="' + escapeHtml(item.url) + '" class="bc-est-link">✏️ Відкрити та змінити розрахунок</a>' +
                '</div>';
        }).join('');

        body.querySelectorAll('[data-del-id]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const id = btn.getAttribute('data-del-id');
                const updated = getEstimate().filter(function (x) { return x.id !== id; });
                saveEstimate(updated);
                renderModalContent();
            });
        });

        const totalLabel = totalSum > 0 ? 'Разом: ' + formatMoney(totalSum) + ' грн' : '';
        foot.innerHTML =
            '<div class="bc-total-bar">' +
                '<span>Позицій: ' + list.length + '</span>' +
                '<span>' + totalLabel + '</span>' +
            '</div>' +
            '<div class="bc-actions-grid">' +
                '<button type="button" id="bcEstCopyAll" class="bc-act-btn" style="background:#ea580c;">📋 Скопіювати все</button>' +
                '<button type="button" id="bcEstPrintAll" class="bc-act-btn" style="background:#475569;">🖨️ Друк / PDF</button>' +
                '<button type="button" id="bcEstTgAll" class="bc-act-btn" style="background:#24A1DE;">✈️ Telegram</button>' +
                '<button type="button" id="bcEstVbAll" class="bc-act-btn" style="background:#7360F2;">💬 Viber</button>' +
            '</div>' +
            '<div style="text-align:right;margin-top:8px;">' +
                '<button type="button" id="bcEstClearAll" style="background:none;border:none;color:#94a3b8;font-size:0.8rem;text-decoration:underline;cursor:pointer;">Очистити весь кошторис</button>' +
            '</div>';

        document.getElementById('bcEstCopyAll').addEventListener('click', function () {
            const self = this;
            navigator.clipboard.writeText(buildFullEstimateText());
            self.textContent = '✅ Скопійовано!';
            setTimeout(function () { self.textContent = '📋 Скопіювати все'; }, 2000);
        });

        document.getElementById('bcEstPrintAll').addEventListener('click', printFullEstimate);

        document.getElementById('bcEstTgAll').addEventListener('click', function () {
            const text = buildFullEstimateText();
            window.open('https://t.me' + encodeURIComponent('https://bud-calc.com.ua') + '&text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
        });

        document.getElementById('bcEstVbAll').addEventListener('click', function () {
            window.location.href = 'viber://forward?text=' + encodeURIComponent(buildFullEstimateText());
        });

        document.getElementById('bcEstClearAll').addEventListener('click', function () {
            saveEstimate([]);
            renderModalContent();
        });
    }

    renderHeaderBadge();
    injectAddButton();
})();


        if (totalSum > 0) {
            text += '====================================\n';
            text += '💵 ЗАГАЛЬНА СУМА ЗА ОБ\'ЄКТОМ: ' + formatMoney(totalSum) + ' грн\n';
        }
        text += '\nРозраховано на https://bud-calc.com.ua';
        return text;
    }
    function printFullEstimate() {
        const list = getEstimate();
        if (list.length === 0) return;

        let sheet = document.getElementById('bcPrintSheet');
        if (!sheet) {
            sheet = document.createElement('div');
            sheet.id = 'bcPrintSheet';
            sheet.style.display = 'none';
            document.body.appendChild(sheet);
        }
        sheet.innerHTML = '';

        const wrap = document.createElement('div');
        wrap.style.cssText = 'max-width:750px;margin:0 auto;padding:20px;';

        const h1 = document.createElement('h1');
        h1.style.cssText = 'font-size:20px;margin:0 0 4px;';
        h1.textContent = 'Зведений кошторис матеріалів — БудКальк';

        const meta = document.createElement('div');
        meta.style.cssText = 'font-size:12px;color:#555;margin-bottom:16px;';
        meta.textContent = 'Дата формування: ' + new Date().toLocaleDateString('uk-UA') + ' | Сайт: bud-calc.com.ua';

        wrap.append(h1, meta);

        let totalSum = 0;
        list.forEach(function (item, idx) {
            if (item.cost > 0) totalSum += item.cost;

            const row = document.createElement('div');
            row.style.cssText = 'border-bottom:1px solid #ccc;padding:10px 0;';

            const title = document.createElement('div');
            title.style.cssText = 'font-weight:bold;font-size:15px;';
            title.textContent = (idx + 1) + '. ' + item.title + (item.roomNote ? ' — ' + item.roomNote : '');

            const main = document.createElement('div');
            main.style.cssText = 'margin:4px 0;font-size:14px;';
            main.textContent = item.mainText;

            const ul = document.createElement('ul');
            ul.style.cssText = 'margin:4px 0;padding-left:18px;font-size:13px;';
            item.details.forEach(function (d) {
                const li = document.createElement('li');
                li.textContent = d;
                ul.appendChild(li);
            });

            row.append(title, main, ul);

            if (item.cost > 0) {
                const cost = document.createElement('div');
                cost.style.cssText = 'margin-top:4px;font-weight:bold;';
                cost.textContent = 'Орієнтовна вартість: ' + formatMoney(item.cost) + ' грн';
                row.appendChild(cost);
            }
            wrap.appendChild(row);
        });

        if (totalSum > 0) {
            const totalDiv = document.createElement('div');
            totalDiv.style.cssText = 'margin-top:16px;font-size:17px;font-weight:bold;text-align:right;';
            totalDiv.textContent = 'Разом за кошторисом: ' + formatMoney(totalSum) + ' грн';
            wrap.appendChild(totalDiv);
        }

        sheet.appendChild(wrap);
        document.body.classList.add('bc-printing-estimate');
        window.print();
        setTimeout(function () {
            document.body.classList.remove('bc-printing-estimate');
        }, 500);
    }

    function openModal() {
        let backdrop = document.getElementById('bcEstimateModal');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'bcEstimateModal';
            backdrop.className = 'bc-modal-backdrop';

            const modal = document.createElement('div');
            modal.className = 'bc-modal';

            const head = document.createElement('div');
            head.className = 'bc-modal-head';

            const h2 = document.createElement('h2');
            h2.textContent = '📋 Зведений кошторис об\'єкта';

            const closeBtn = document.createElement('button');
            closeBtn.type = 'button';
            closeBtn.className = 'bc-modal-close';
            closeBtn.textContent = '×';
            closeBtn.addEventListener('click', function () {
                backdrop.classList.remove('open');
            });

            head.append(h2, closeBtn);

            const body = document.createElement('div');
            body.className = 'bc-modal-body';
            body.id = 'bcModalBody';

            const foot = document.createElement('div');
            foot.className = 'bc-modal-foot';
            foot.id = 'bcModalFoot';

            modal.append(head, body, foot);
            backdrop.appendChild(modal);
            document.body.appendChild(backdrop);

            backdrop.addEventListener('click', function (e) {
                if (e.target === backdrop) backdrop.classList.remove('open');
            });
        }

        renderModalContent();
        backdrop.classList.add('open');
    }
    function renderModalContent() {
        const body = document.getElementById('bcModalBody');
        const foot = document.getElementById('bcModalFoot');
        if (!body || !foot) return;

        body.innerHTML = '';
        foot.innerHTML = '';

        const list = getEstimate();
        if (list.length === 0) {
            const empty = document.createElement('p');
            empty.style.cssText = 'text-align:center;color:#64748b;padding:24px 0;';
            empty.textContent = 'Кошторис поки що порожній. Розрахуйте потрібні матеріали на сторінках калькуляторів і натисніть «Додати в кошторис об\'єкта».';
            body.appendChild(empty);
            return;
        }

        let totalSum = 0;
        list.forEach(function (item, idx) {
            if (item.cost > 0) totalSum += item.cost;

            const card = document.createElement('div');
            card.className = 'bc-est-item';

            const top = document.createElement('div');
            top.className = 'bc-est-item-top';

            const titleWrap = document.createElement('div');
            const titleEl = document.createElement('div');
            titleEl.className = 'bc-est-item-title';
            titleEl.textContent = (idx + 1) + '. ' + item.title;
            titleWrap.appendChild(titleEl);

            if (item.roomNote) {
                const tag = document.createElement('div');
                tag.className = 'bc-est-room-tag';
                tag.textContent = '📍 ' + item.roomNote;
                titleWrap.appendChild(tag);
            }

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'bc-est-del';
            delBtn.textContent = 'Видалити';
            delBtn.addEventListener('click', function () {
                const updated = getEstimate().filter(function (x) { return x.id !== item.id; });
                saveEstimate(updated);
                renderModalContent();
            });

            top.append(titleWrap, delBtn);

            const mainEl = document.createElement('div');
            mainEl.className = 'bc-est-main';
            mainEl.textContent = item.mainText;

            const ul = document.createElement('ul');
            ul.className = 'bc-est-details';
            item.details.forEach(function (d) {
                const li = document.createElement('li');
                li.textContent = d;
                ul.appendChild(li);
            });

            card.append(top, mainEl, ul);

            if (item.cost > 0) {
                const costEl = document.createElement('div');
                costEl.className = 'bc-est-cost';
                costEl.textContent = '💰 ' + formatMoney(item.cost) + ' грн';
                card.appendChild(costEl);
            }

            const link = document.createElement('a');
            link.href = item.url;
            link.className = 'bc-est-link';
            link.textContent = '✏️ Відкрити та змінити розрахунок';
            card.appendChild(link);

            body.appendChild(card);
        });

        const totalBar = document.createElement('div');
        totalBar.className = 'bc-total-bar';
        const countSpan = document.createElement('span');
        countSpan.textContent = 'Позицій: ' + list.length;
        const sumSpan = document.createElement('span');
        sumSpan.textContent = totalSum > 0 ? 'Разом: ' + formatMoney(totalSum) + ' грн' : '';
        totalBar.append(countSpan, sumSpan);

        const grid = document.createElement('div');
        grid.className = 'bc-actions-grid';

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'bc-act-btn';
        copyBtn.style.background = '#ea580c';
        copyBtn.textContent = '📋 Скопіювати все';
        copyBtn.addEventListener('click', function () {
            navigator.clipboard.writeText(buildFullEstimateText());
            copyBtn.textContent = '✅ Скопійовано!';
            setTimeout(function () { copyBtn.textContent = '📋 Скопіювати все'; }, 2000);
        });

        const printBtn = document.createElement('button');
        printBtn.type = 'button';
        printBtn.className = 'bc-act-btn';
        printBtn.style.background = '#475569';
        printBtn.textContent = '🖨️ Друк / PDF';
        printBtn.addEventListener('click', printFullEstimate);

        const tgBtn = document.createElement('button');
        tgBtn.type = 'button';
        tgBtn.className = 'bc-act-btn';
        tgBtn.style.background = '#24A1DE';
        tgBtn.textContent = '✈️ Telegram';
        tgBtn.addEventListener('click', function () {
            const text = buildFullEstimateText();
            window.open('https://t.me' + encodeURIComponent('https://bud-calc.com.ua') + '&text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
        });

        const vbBtn = document.createElement('button');
        vbBtn.type = 'button';
        vbBtn.className = 'bc-act-btn';
        vbBtn.style.background = '#7360F2';
        vbBtn.textContent = '💬 Viber';
        vbBtn.addEventListener('click', function () {
            window.location.href = 'viber://forward?text=' + encodeURIComponent(buildFullEstimateText());
        });

        grid.append(copyBtn, printBtn, tgBtn, vbBtn);

        const clearWrap = document.createElement('div');
        clearWrap.style.cssText = 'text-align:right;margin-top:8px;';
        const clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.style.cssText = 'background:none;border:none;color:#94a3b8;font-size:0.8rem;text-decoration:underline;cursor:pointer;';
        clearBtn.textContent = 'Очистити весь кошторис';
        clearBtn.addEventListener('click', function () {
            saveEstimate([]);
            renderModalContent();
        });
        clearWrap.appendChild(clearBtn);

        foot.append(totalBar, grid, clearWrap);
    }

    renderHeaderBadge();
    injectAddButton();
})();

