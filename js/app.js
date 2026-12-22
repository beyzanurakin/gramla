(() => {
  'use strict';

  const SOURCES = [
    {
      name: 'Gramhane',
      url: 'https://api.gramhane.com/v1/prices.json',
      read(data) {
        return {
          buy: data?.kurlar?.ALTIN?.alis,
          sell: data?.kurlar?.ALTIN?.satis,
          date: data?.meta?.tarih
        };
      }
    },
    {
      name: 'Trunçgil',
      url: 'https://finans.truncgil.com/v4/today.json',
      read(data) {
        return {
          buy: data?.GRA?.Buying,
          sell: data?.GRA?.Selling,
          date: data?.Update_Date
        };
      }
    }
  ];

  const amountInput = document.getElementById('grams');
  const buttons = [...document.querySelectorAll('button[data-side]')];
  const status = document.getElementById('status');
  const result = document.getElementById('result');
  const totalOutput = document.getElementById('total');
  const priceOutput = document.getElementById('price');
  const dateOutput = document.getElementById('date');
  const sourceOutput = document.getElementById('source');
  const currency = new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const number = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 4 });

  function parseGrams(raw) {
    const value = raw.trim();
    if (!value) throw new Error('Gram miktarını girin.');
    if (!/^\d+(?:[.,]\d+)?$/.test(value)) {
      throw new Error('Geçerli bir gram miktarı girin. Örnek: 1,5');
    }

    const parsed = Number(value.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      throw new Error('Gram miktarı sıfırdan büyük olmalıdır.');
    }
    return parsed;
  }

  async function fetchSourcePrice(source) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10_000);

    try {
      const response = await fetch(source.url, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`${source.name}: HTTP ${response.status}`);

      const raw = source.read(await response.json());
      if (
        typeof raw.buy !== 'number' || !Number.isFinite(raw.buy) || raw.buy <= 0 ||
        typeof raw.sell !== 'number' || !Number.isFinite(raw.sell) || raw.sell <= 0 ||
        typeof raw.date !== 'string' || !raw.date.trim()
      ) {
        throw new Error(`${source.name}: yanıt şeması veya fiyat/tarih değerleri geçersiz.`);
      }

      return { ...raw, source: source.name };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async function fetchCurrentPrice() {
    const errors = [];
    for (const source of SOURCES) {
      try {
        return await fetchSourcePrice(source);
      } catch (error) {
        errors.push(error);
      }
    }
    throw new AggregateError(errors, 'Her iki fiyat kaynağı da başarısız oldu.');
  }

  function calculate(grams, unitPrice) {
    const total = grams * unitPrice;
    if (!Number.isFinite(total)) {
      throw new Error('Hesaplama yapılamadı. Gram miktarını kontrol edin.');
    }
    return total;
  }

  function showError(message, error, technical = false) {
    if (technical) console.error('Altın hesaplama hatası:', error);
    result.hidden = true;
    status.textContent = message;
    status.classList.add('error');
  }

  async function handleCalculation(side) {
    status.textContent = '';
    status.classList.remove('error');
    result.hidden = true;

    let grams;
    try {
      grams = parseGrams(amountInput.value);
    } catch (error) {
      showError(error.message, error);
      return;
    }

    buttons.forEach(button => { button.disabled = true; });
    status.textContent = 'Güncel fiyat alınıyor…';
    try {
      const prices = await fetchCurrentPrice();
      const unitPrice = side === 'alis' ? prices.buy : prices.sell;
      const total = calculate(grams, unitPrice);
      totalOutput.textContent = currency.format(total);
      priceOutput.textContent = `${number.format(unitPrice)} ₺`;
      dateOutput.textContent = prices.date;
      sourceOutput.textContent = prices.source;
      result.hidden = false;
      status.textContent = '';
    } catch (error) {
      console.error('Altın hesaplama kaynak hataları:', error.errors || error);
      result.hidden = true;
      status.textContent = 'Her iki fiyat kaynağından da güncel fiyat alınamadı. Lütfen daha sonra tekrar deneyin.';
      status.classList.add('error');
    } finally {
      buttons.forEach(button => { button.disabled = false; });
    }
  }

  buttons.forEach(button => {
    button.addEventListener('click', () => handleCalculation(button.dataset.side));
  });
  document.getElementById('calculator').addEventListener('submit', event => event.preventDefault());
})();
