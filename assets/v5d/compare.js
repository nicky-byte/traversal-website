// Derive the choices and cells from the readable, server-rendered table.
(() => {
  const panel = document.querySelector('.app-picker');
  const table = document.getElementById('feature-matrix');
  const button = panel.querySelector('button');
  const controls = panel.querySelector('#app-pair');
  const selectors = Array.from(controls.querySelectorAll('select'));
  const status = panel.querySelector('[role=status]');
  const rows = Array.from(table.rows, row => Array.from(row.cells));
  const names = rows[0].slice(1).map(header => header.textContent.trim());
  if (names.length < 2 || rows.some(row => row.length !== 1 && row.length !== names.length + 1)) return;

  function render() {
    const paired = !controls.hidden;
    const [left, right] = selectors.map(select => select.selectedIndex);
    selectors.forEach((select, i) => {
      for (const option of select.options) {
        option.disabled = option.index === (i === 0 ? right : left);
      }
    });
    table.classList.toggle('pair', paired);
    for (const [label, ...cells] of rows) {
      if (cells.length === 0) {
        label.colSpan = paired ? 3 : names.length + 1;
      } else {
        // Keep the selections in the order shown above the table.
        label.parentElement.replaceChildren(label, ...(paired ? [cells[left], cells[right]] : cells));
      }
    }
    table.parentElement.scrollLeft = 0;
    button.textContent = paired ? 'Show all apps' : 'Compare two apps';
    button.setAttribute('aria-expanded', String(paired));
    status.textContent = paired ? 'Comparing ' + names[left] + ' and ' + names[right] : 'Showing all apps';
  }

  selectors.forEach((select, i) => {
    for (const name of names) select.add(new Option(name));
    select.selectedIndex = i;
    select.addEventListener('change', render);
  });
  button.addEventListener('click', () => {
    controls.hidden = !controls.hidden;
    render();
  });
  panel.hidden = false;
})();
