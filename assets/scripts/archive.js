const list = document.querySelector('#post-list');
const yearBar = document.querySelector('#years');
const rows = [...list.querySelectorAll('li[data-year]')];
const years = [...new Set(rows.map((row) => row.dataset.year))].sort((a, b) => b.localeCompare(a));
const filters = years.map((year) => ({ label: `${year}年`, value: year }));

function show(value, button) {
  for (const row of rows) row.hidden = row.dataset.year !== value;
  for (const row of rows) row.classList.remove('kw-post-list__year-start');
  rows.find((row) => row.dataset.year === value)?.classList.add('kw-post-list__year-start');
  for (const item of yearBar.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item === button));
}

for (const filter of filters) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'filter-button';
  button.textContent = filter.label;
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => show(filter.value, button));
  yearBar.append(button);
}
const initialYear = years.includes('2026') ? '2026' : years[0];
const initialButton = [...yearBar.querySelectorAll('button')].find((button) => button.textContent === `${initialYear}年`);
if (initialYear) show(initialYear, initialButton);
