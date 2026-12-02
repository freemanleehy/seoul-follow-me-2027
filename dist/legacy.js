(() => {
  const section = location.hash.slice(1);
  const page = location.pathname.split('/').pop();
  if (page === 'restaurants' || page === 'restaurants.html') {
    const cafeIds = ['blue', 'jinsun', 'osulloc', 'fritz', 'lowkey', 'nap', 'pokpo', 'bunker'];
    if (cafeIds.includes(section)) location.replace('cafes.html' + location.hash);
    return;
  }
  if (page && page !== 'index' && page !== 'index.html') return;
  const pages = { route: 'itinerary', food: 'food', events: 'events', shopping: 'shopping',
    creators: 'creators', episodes: 'episodes', airport: 'transport' };
  if (/^d[1-7]$/.test(section)) location.replace('itinerary.html' + location.hash);
  else if (Object.hasOwn(pages, section)) location.replace(pages[section] + '.html');
})();
