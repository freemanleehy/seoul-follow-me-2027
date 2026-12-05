const mapTarget = document.querySelector('#route-map');
const list = document.querySelector('#route-stops');
const optionList = document.querySelector('#route-option-list');
const options = document.querySelector('#route-options');
const cityButton = document.querySelector('#route-city');
const dateLinks = [...document.querySelectorAll('#route-dates a')];
const map = window.L ? L.map(mapTarget, { scrollWheelZoom: false }) : null;
const routeLayer = map && L.layerGroup().addTo(map);
const optionLayer = map && L.layerGroup().addTo(map);

if (map) {
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);
} else {
  mapTarget.textContent = '地圖暫時無法載入，仍可用下方的逐段導航。';
}

function mapLink(path, params) {
  return 'https://www.google.com/maps/' + path + '/?api=1&' + new URLSearchParams(params);
}

function locationQuery(stop) {
  if (stop.name === '仁川國際機場 T1') return 'Incheon International Airport Terminal 1';
  if (stop.kind === 'hotels') return stop.name + ', 28 Mareunnae-ro, Seoul';
  return stop.coords.join(',');
}

function addLink(parent, label, url) {
  const a = document.createElement('a');
  a.href = url;
  a.textContent = label;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  parent.append(a);
}

function addNavigation(parent, stop, previous) {
  addLink(parent, '地點地圖', mapLink('search', { query: locationQuery(stop) }));
  if (previous) {
    addLink(parent, stop.mode === 'transit' ? '上站至此 · 公共交通' : '上站至此 · 步行',
      mapLink('dir', { origin: locationQuery(previous), destination: locationQuery(stop), travelmode: stop.mode }));
  }
}

function createMarker(group, layer) {
  if (!map) return null;
  const { stop, entries } = group;
  const label = entries.map(entry => entry.number).join('／') || '備';
  const popup = document.createElement('div');
  popup.className = 'route-popup';
  const title = document.createElement('strong');
  title.textContent = stop.name;
  popup.append(title);
  for (const { stop: entry, previous } of entries) {
    const p = document.createElement('p');
    p.textContent = entry.at + ' · ' + entry.note;
    popup.append(p);
    addNavigation(popup, entry, previous);
  }
  if (!entries.length) addNavigation(popup, stop);
  return L.marker(stop.coords, {
    title: stop.name,
    icon: L.divIcon({
      className: 'route-marker',
      html: '<span class="route-pin ' + stop.kind + '">' + label + '</span>',
      iconSize: [label.length > 2 ? 45 : 28, 28]
    })
  }).bindPopup(popup).addTo(layer);
}

function addStop(parent, stop, number, previous, marker) {
  const li = document.createElement('li');
  const title = document.createElement(marker ? 'button' : 'strong');
  if (marker) {
    title.type = 'button';
    title.addEventListener('click', () => {
      map.setView(stop.coords, Math.max(15, map.getZoom()));
      marker.openPopup();
    });
  }
  if (number) {
    const tag = document.createElement('span');
    tag.className = 'route-num ' + stop.kind;
    tag.textContent = number;
    title.append(tag, ' ');
  }
  title.append(stop.name);
  const time = document.createElement('small');
  time.textContent = stop.at;
  const note = document.createElement('p');
  note.textContent = stop.note;
  li.append(title, time, note);
  addNavigation(li, stop, previous);
  parent.append(li);
}

function renderDay() {
  const match = location.hash.match(/^#d([1-7])$/);
  const dayNumber = match ? Number(match[1]) : 1;
  const day = routeDays[dayNumber - 1];
  document.querySelector('#route-title').textContent = '2 月 ' + (20 + dayNumber) + ' 日 · ' + day.title;
  document.querySelector('#route-itinerary').href = 'itinerary.html#d' + dayNumber;
  dateLinks.forEach((link, i) => {
    if (i === dayNumber - 1) link.setAttribute('aria-current', 'date');
    else link.removeAttribute('aria-current');
  });
  list.replaceChildren();
  optionList.replaceChildren();
  routeLayer?.clearLayers();
  optionLayer?.clearLayers();
  const groups = new Map();
  day.stops.forEach((stop, i) => {
    const previous = day.stops[i - 1];
    const key = stop.coords.join(',');
    if (!groups.has(key)) groups.set(key, { stop, entries: [] });
    groups.get(key).entries.push({ stop, number: i + 1, previous });
    if (map && previous) {
      L.polyline([previous.coords, stop.coords], {
        color: '#225c50',
        weight: 4,
        opacity: .8,
        dashArray: stop.mode === 'transit' ? '7 7' : null,
        interactive: false
      }).addTo(routeLayer);
    }
  });
  for (const group of groups.values()) group.marker = createMarker(group, routeLayer);
  day.stops.forEach((stop, i) => addStop(list, stop, i + 1, day.stops[i - 1], groups.get(stop.coords.join(',')).marker));
  for (const stop of day.options) {
    addStop(optionList, stop, null, null, createMarker({ stop, entries: [] }, optionLayer));
  }
  const fit = cityOnly => {
    if (!map) return;
    const airport = stop => stop.name === '仁川國際機場 T1';
    const shown = day.stops.filter(stop => !cityOnly || !airport(stop));
    map.fitBounds(shown.map(stop => stop.coords), { padding: [32, 32], maxZoom: 16 });
  };
  const hasAirport = day.stops.some(stop => stop.name === '仁川國際機場 T1');
  cityButton.hidden = !hasAirport || !map;
  cityButton.onclick = () => fit(true);
  document.querySelector('#route-fit').onclick = () => fit(false);
  fit(hasAirport);
}

function toggleOptions() {
  document.querySelector('#route-backup').hidden = !options.checked;
  if (map && options.checked) optionLayer.addTo(map);
  else if (map) optionLayer.remove();
}

window.addEventListener('hashchange', renderDay);
options.addEventListener('change', toggleOptions);
renderDay();
toggleOptions();
