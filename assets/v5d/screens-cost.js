(() => {
  const box = document.getElementById('screens-cost');
  const field = box.querySelector('input');
  const answer = box.querySelector('output');
  const totals = box.querySelector('dl');
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function showCost() {
    const months = field.valueAsNumber;
    const valid = Number.isInteger(months) && months >= 1 && months <= 120;
    field.setAttribute('aria-invalid', String(!valid));
    totals.hidden = !valid;
    if (!valid) {
      answer.textContent = 'Enter a whole number from 1 to 120.';
      return;
    }

    const years = Math.floor(months / 12);
    const extra = months % 12;
    const plans = [
      ['Monthly', months * 499],
      ['Annual', Math.ceil(months / 12) * 2999],
      ['Lifetime', 24999],
    ];
    const mixed = years > 0 && extra > 0;
    box.querySelector('[data-mixed]').hidden = !mixed;
    if (mixed) {
      const term = years + (years === 1 ? ' year' : ' years') + ' + ' +
        extra + (extra === 1 ? ' month' : ' months');
      box.querySelector('[data-mixed] dt').textContent = term;
      plans.push([term, years * 2999 + extra * 499]);
    }

    const rows = box.querySelectorAll('dd');
    plans.forEach(([, cost], i) => { rows[i].textContent = money.format(cost / 100); });
    const [[plan, price], [other, next]] = plans.sort((a, b) => a[1] - b[1]);
    answer.textContent = plan + ' costs the least at ' + money.format(price / 100) +
      '. That’s ' + money.format((next - price) / 100) + ' less than ' + other + '.';
  }

  field.addEventListener('input', showCost);
  window.addEventListener('pageshow', showCost);
  showCost();
  box.hidden = false;
})();
