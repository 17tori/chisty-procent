/*
 * calc.js — расчётный модуль прототипа «Чистый процент».
 * Считает доход по вкладу или накопительному счёту с учётом
 * капитализации, НДФЛ на проценты и инфляции.
 */

// Ставка НДФЛ на проценты по вкладам для резидентов, в пределах 2,4 млн руб. дохода
const NDFL_RATE = 0.13;
// Базовая сумма для расчёта необлагаемого лимита (ст. 214.2 НК РФ)
const TAX_FREE_BASE = 1_000_000;

/**
 * Необлагаемый лимит процентов за год.
 * @param {number} maxKeyRate максимальная ключевая ставка на 1-е число месяцев года, доля (0.16)
 */
function taxFreeLimit(maxKeyRate) {
  return TAX_FREE_BASE * maxKeyRate;
}

/**
 * Доход по вкладу.
 * @param {object} p
 * @param {number} p.amount    сумма, руб.
 * @param {number} p.rate      номинальная ставка, доля (0.145)
 * @param {number} p.months    срок, мес.
 * @param {boolean} p.capitalization ежемесячная капитализация
 */
function grossIncome({ amount, rate, months, capitalization }) {
  if (!(amount > 0) || !(rate >= 0) || !(months > 0)) {
    throw new RangeError('Сумма и срок должны быть больше нуля, ставка не может быть отрицательной');
  }
  if (capitalization) {
    return amount * (Math.pow(1 + rate / 12, months) - 1);
  }
  return amount * rate * months / 12;
}

/** Эффективная годовая ставка при m начислениях в год */
function effectiveRate(rate, m = 12) {
  return Math.pow(1 + rate / m, m) - 1;
}

/**
 * НДФЛ с процентов.
 * @param {number} income       проценты по этому вкладу за год
 * @param {number} otherIncome  проценты по другим вкладам за тот же год
 * @param {number} maxKeyRate   доля
 */
function ndfl(income, otherIncome, maxKeyRate) {
  const total = income + (otherIncome || 0);
  const base = Math.max(0, total - taxFreeLimit(maxKeyRate));
  // налог распределяется пропорционально доле этого вклада в сумме процентов
  return total > 0 ? base * NDFL_RATE * (income / total) : 0;
}

/** Реальная доходность по формуле Фишера */
function realRate(nominalEffective, inflation) {
  return (1 + nominalEffective) / (1 + inflation) - 1;
}

/** Полный расчёт для карточки предложения */
function calculate(p) {
  const gross = grossIncome(p);
  const tax = ndfl(gross, p.otherIncome || 0, p.maxKeyRate);
  const net = gross - tax;
  const years = p.months / 12;
  const netRate = Math.pow(1 + net / p.amount, 1 / years) - 1;
  return {
    gross: Math.round(gross),
    tax: Math.round(tax),
    net: Math.round(net),
    netRate,
    realRate: realRate(netRate, p.inflation),
  };
}

if (typeof module !== 'undefined') {
  module.exports = { grossIncome, effectiveRate, ndfl, realRate, calculate, taxFreeLimit };
}
