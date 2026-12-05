function formatFacadeNum(num) {
    return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function updateFacadeDefaults() {
    const type = document.getElementById('insulationType').value;
    const thickInput = document.getElementById('thicknessMm');
    const priceInput = document.getElementById('insulationPrice');
    const priceLabel = document.getElementById('priceLabel');

    if (type === 'eps') {
        thickInput.value = 100;
        priceInput.value = 1850; // ціна за 1 м³ пінопласту ПСБ-С-25
        if (priceLabel) priceLabel.textContent = 'Ціна утеплювача за 1 м³ (грн)';
    } else if (type === 'xps') {
        thickInput.value = 50;
        priceInput.value = 3900; // ціна за 1 м³ екструдованого пінополістиролу
        if (priceLabel) priceLabel.textContent = 'Ціна утеплювача за 1 м³ (грн)';
    } else if (type === 'thermopanel') {
        thickInput.value = 100;
        priceInput.value = 650; // середня ціна термопанелей за 1 м²
        if (priceLabel) priceLabel.textContent = 'Ціна термопанелей за 1 м² (грн)';
    } else {
        thickInput.value = 100;
        priceInput.value = 3200; // ціна за 1 м³ фасадної мінвати
        if (priceLabel) priceLabel.textContent = 'Ціна утеплювача за 1 м³ (грн)';
    }
    calculateFacade();
}

function calculateFacade() {
    const type = document.getElementById('insulationType').value;
    const perimeter = parseFloat(document.getElementById('wallPerimeter').value) || 0;
    const height = parseFloat(document.getElementById('wallHeight').value) || 0;
    const openings = parseFloat(document.getElementById('openingsArea').value) || 0;
    const thickMm = parseFloat(document.getElementById('thicknessMm').value) || 100;
    const priceVal = parseFloat(document.getElementById('insulationPrice').value) || 0;
    const reserve = parseFloat(document.getElementById('reserve').value) || 0;

    // Чиста площа фасаду
    const grossArea = perimeter * height;
    const netArea = Math.max(0, grossArea - openings);
    const totalArea = netArea * (1 + reserve / 100);

    // Об'єм утеплювача в м³
    const thickM = thickMm / 1000;
    const totalVolumeM3 = totalArea * thickM;

    // Площа 1 плити/панелі
    let sheetArea = 0.5;
    if (type === 'wool') sheetArea = 0.6;
    if (type === 'xps') sheetArea = 0.72;

    const sheetsCount = Math.ceil(totalArea / sheetArea);
    const dowelsCount = Math.ceil(netArea * 6);
    const startProfiles = Math.ceil(perimeter / 2.5);

    if (type === 'thermopanel') {
        // Для термопанелей: ціна за 1 м², клей лише на приклеювання (~5 кг/м²), сітка і короїд не потрібні
        const glueKg = netArea * 5.0;
        const glueBags25 = Math.ceil(glueKg / 25);
        const insulationCost = totalArea * priceVal;

        document.getElementById('resSheets').textContent = `${formatFacadeNum(sheetsCount)} панелей (${totalArea.toFixed(1)} м²)`;
        document.getElementById('resSubInfo').textContent = `Чиста площа фасаду: ${netArea.toFixed(1)} м² | Товщина основи: ${thickMm} мм`;
        document.getElementById('resGlue').textContent = `${glueBags25} мішків по 25 кг (~${formatFacadeNum(glueKg)} кг, лише монтаж)`;
        document.getElementById('resMesh').textContent = `Не потрібна (готовий захисний шар)`;
        document.getElementById('resDowels').textContent = `${formatFacadeNum(dowelsCount)} шт. (довжина ${thickMm + 60}–${thickMm + 80} мм)`;
        document.getElementById('resPlaster').textContent = `Не потрібна (декоративний фасад)`;
        document.getElementById('resProfile').textContent = `${startProfiles} планок по 2.5 м (${perimeter.toFixed(1)} пог. м)`;
        document.getElementById('resCost').textContent = `${formatFacadeNum(insulationCost)} грн`;
    } else {
        // Класичний мокрий фасад (пінопласт, мінвата, ЕППС)
        const glueRate = type === 'wool' ? 11.0 : 9.5;
        const glueKg = netArea * glueRate;
        const glueBags25 = Math.ceil(glueKg / 25);

        const meshM2 = netArea * 1.15;
        const meshRolls = Math.ceil(meshM2 / 50);

        const plasterKg = netArea * 2.8;
        const plasterBuckets = Math.ceil(plasterKg / 25);

        const insulationCost = totalVolumeM3 * priceVal;

        document.getElementById('resSheets').textContent = `${formatFacadeNum(sheetsCount)} листів (${totalArea.toFixed(1)} м²)`;
        document.getElementById('resSubInfo').textContent = `Чиста площа фасаду: ${netArea.toFixed(1)} м² | Об'єм: ${totalVolumeM3.toFixed(2)} м³`;
        document.getElementById('resGlue').textContent = `${glueBags25} мішків по 25 кг (~${formatFacadeNum(glueKg)} кг)`;
        document.getElementById('resMesh').textContent = `${Math.ceil(meshM2)} м² (${meshRolls} рул. по 50 м²)`;
        document.getElementById('resDowels').textContent = `${formatFacadeNum(dowelsCount)} шт. (довжина ${thickMm + 60}–${thickMm + 80} мм)`;
        document.getElementById('resPlaster').textContent = `${plasterBuckets} відер по 25 кг (~${formatFacadeNum(plasterKg)} кг)`;
        document.getElementById('resProfile').textContent = `${startProfiles} планок по 2.5 м (${perimeter.toFixed(1)} пог. м)`;
        document.getElementById('resCost').textContent = `${formatFacadeNum(insulationCost)} грн`;
    }
}

function copyResults() {
    const text = `Розрахунок утеплення фасаду (БудКальк):\n` +
                 `• Утеплювач (із запасом): ${document.getElementById('resSheets').textContent}\n` +
                 `• ${document.getElementById('resSubInfo').textContent}\n` +
                 `• Клей: ${document.getElementById('resGlue').textContent}\n` +
                 `• Фасадна армуюча сітка: ${document.getElementById('resMesh').textContent}\n` +
                 `• Дюбелі-«парасольки»: ${document.getElementById('resDowels').textContent}\n` +
                 `• Декоративна штукатурка: ${document.getElementById('resPlaster').textContent}\n` +
                 `• Цокольний стартовий профіль: ${document.getElementById('resProfile').textContent}\n` +
                 `• Орієнтовна вартість матеріалу: ${document.getElementById('resCost').textContent}`;

    navigator.clipboard.writeText(text).then(() => {
        const btn = document.getElementById('copyBtn');
        const orig = btn.textContent;
        btn.textContent = '✅ Скопійовано!';
        setTimeout(() => btn.textContent = orig, 2000);
    });
}

window.addEventListener('DOMContentLoaded', calculateFacade);
