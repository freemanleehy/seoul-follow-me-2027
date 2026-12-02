const form = document.querySelector('form[role="search"]');
const date = document.querySelector('#day');
const query = document.querySelector('#query');
const result = document.querySelector('#result');
const venues = Array.from(document.querySelectorAll('.venue-table tbody tr'));

function filterVenues() {
  const needle = query.value.trim().toLowerCase();
  let count = 0;
  for (const venue of venues) {
    const matchesDate = !date.value || venue.dataset.days.split(',').includes(date.value);
    venue.hidden = !(matchesDate && venue.textContent.toLowerCase().includes(needle));
    if (!venue.hidden) count++;
  }
  result.textContent = count ? `顯示 ${count} 個推介` : '沒有符合的推介，請試其他日期或關鍵字。';
}

function showLinkedVenue() {
  const venue = venues.find(row => '#' + row.id === location.hash);
  if (venue) {
    date.value = '';
    query.value = '';
  }
  filterVenues();
  if (venue) venue.scrollIntoView({ block: 'nearest' });
}

form.addEventListener('submit', event => event.preventDefault());
date.addEventListener('change', filterVenues);
query.addEventListener('input', filterVenues);
window.addEventListener('hashchange', showLinkedVenue);
showLinkedVenue();
