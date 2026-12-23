const API_ROOT = 'https://api.frankfurter.dev/v2';
const form = document.querySelector('#converter-form');
const amountInput = document.querySelector('#amount');
const fromSelect = document.querySelector('#from-currency');
const toSelect = document.querySelector('#to-currency');
const convertedAmount = document.querySelector('#converted-amount');
const result = document.querySelector('#result');
const resultContent = document.querySelector('#result-content');
const resultDate = document.querySelector('#result-date');
const swapButton = document.querySelector('#swap-button');
const stateCopy = {
  loading: ['Loading', 'Fetching the latest available rate.'],
  error: ['Request failed', 'We couldn’t load the rate. Check your connection and try again.'],
  empty: ['No rate available', 'The request succeeded, but the source has no rate for this pair. Try another currency.'],
};

let requestNumber = 0;
let viewState = 'loading';
let currentRate = null;
let currentRateDate = '';

function renderState(state, options = {}) {
  viewState = state;
  result.className = `result result-${state}`;
  resultDate.textContent = '';

  if (state !== 'success') {
    convertedAmount.textContent = '—';
    const [title, description] = stateCopy[state];
    const icon = state === 'loading'
      ? '<span class="spinner" aria-hidden="true"></span>'
      : `<span class="state-icon" aria-hidden="true">${state === 'error' ? '!' : 'i'}</span>`;
    const retry = state === 'error' && options.showRetry
      ? '<button class="retry-button" type="button" id="retry-button">Try again</button>'
      : '';
    resultContent.innerHTML = `<div class="state-message">${icon}<div><h2>${title}</h2><p>${description}</p>${retry}</div></div>`;
    document.querySelector('#retry-button')?.addEventListener('click', convert);
    return;
  }

  const amount = Number(amountInput.value);
  if (!Number.isFinite(amount) || amount <= 0 || currentRate === null) return;
  const converted = amount * currentRate;
  const formattedAmount = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(amount);
  const formattedResult = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(converted);
  convertedAmount.textContent = formattedResult;
  resultContent.innerHTML = `<div class="state-message"><span class="state-icon" aria-hidden="true">✓</span><div><h2>Rate updated</h2><p>1 ${fromSelect.value} = ${currentRate.toLocaleString(undefined, { maximumFractionDigits: 6 })} ${toSelect.value} · ${formattedAmount} ${fromSelect.value} = ${formattedResult} ${toSelect.value}</p></div></div>`;
  resultDate.textContent = currentRateDate ? `Rate date: ${currentRateDate}` : 'Same currency';
}

function showAmountError() {
  viewState = 'input-error';
  convertedAmount.textContent = '—';
  result.className = 'result result-error';
  resultDate.textContent = '';
  resultContent.innerHTML = '<div class="state-message"><span class="state-icon" aria-hidden="true">!</span><div><h2>Enter an amount above zero</h2><p>Use a number greater than 0 to convert.</p></div></div>';
}

async function convert(event) {
  event?.preventDefault();
  const amount = Number(amountInput.value);
  if (!Number.isFinite(amount) || amount <= 0) {
    showAmountError();
    amountInput.focus();
    return;
  }

  const from = fromSelect.value;
  const to = toSelect.value;
  const thisRequest = ++requestNumber;
  if (from === to) {
    currentRate = 1;
    currentRateDate = '';
    renderState('success');
    return;
  }

  renderState('loading');
  try {
    const response = await fetch(`${API_ROOT}/rate/${encodeURIComponent(from.toLowerCase())}/${encodeURIComponent(to.toLowerCase())}`, { headers: { Accept: 'application/json' } });
    if (thisRequest !== requestNumber) return;
    if (response.status === 404) {
      currentRate = null;
      renderState('empty');
      return;
    }
    if (!response.ok) throw new Error(`Rate request failed (${response.status}).`);

    const data = await response.json();
    if (thisRequest !== requestNumber) return;
    if (typeof data?.rate !== 'number' || !Number.isFinite(data.rate)) {
      currentRate = null;
      renderState('empty');
      return;
    }
    currentRate = data.rate;
    currentRateDate = data.date || '';
    renderState('success');
  } catch {
    if (thisRequest === requestNumber) {
      currentRate = null;
      renderState('error', { showRetry: true });
    }
  }
}

form.addEventListener('submit', convert);
swapButton.addEventListener('click', () => {
  const previousFrom = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = previousFrom;
  convert();
});
amountInput.addEventListener('input', () => {
  if (viewState === 'success' && currentRate !== null) {
    if (Number(amountInput.value) > 0) renderState('success');
    else showAmountError();
  }
});
document.querySelectorAll('[data-state]').forEach((button) => {
  button.addEventListener('click', () => {
    const state = button.dataset.state;
    requestNumber += 1;
    if (state === 'live') {
      convert();
      return;
    }
    currentRate = null;
    renderState(state, { showRetry: state === 'error' });
  });
});

convert();
