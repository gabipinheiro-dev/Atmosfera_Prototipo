/* -------------------------------------------------------------------------
   1. DADOS ESTÁTICOS (conteúdo informativo da tela do protótipo)
   ------------------------------------------------------------------------- */

const designNotes = [
  { icon: '🎨', title: 'Fundo dinâmico', desc: 'Gradiente muda conforme o clima para feedback visual imediato.' },
  { icon: '📍', title: 'Localização automática', desc: 'App detecta onde você está e carrega o clima sem nenhuma ação sua.' },
  { icon: '🔑', title: 'Sem chave de API', desc: 'A conexão com a OpenWeather é feita pelo servidor — o usuário não configura nada.' },
  { icon: '🔄', title: '°C / °F intercambiável', desc: 'Troca de unidade por toque, sem recarregar a página.' },
  { icon: '📊', title: '3 abas de profundidade', desc: 'Agora / Previsão / Detalhes para não sobrecarregar a tela.' },
];

const nextSteps = [
  { step: '01', title: 'Teste de usabilidade', desc: 'Validar com usuários reais. Medir tempo até encontrar a temperatura.' },
  { step: '02', title: 'Cache no servidor', desc: 'Guardar respostas recentes no backend para reduzir chamadas à OpenWeather.' },
  { step: '03', title: 'MVP mobile', desc: 'React Native para iOS e Android com widget nativo e notificações push.' },
  { step: '04', title: 'Feedback contínuo', desc: 'A/B test do layout de previsão. Medir retenção D1, D7 e D30.' },
];

/* -------------------------------------------------------------------------
   2. HELPERS
   ------------------------------------------------------------------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const el = (tag, className, html) => {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (html !== undefined) e.innerHTML = html;
  return e;
};

/* -------------------------------------------------------------------------
   3. RENDER — conteúdo estático da tela (notas de design + próximos passos)
   ------------------------------------------------------------------------- */
function renderPrototypeStatic() {
  const notes = $('#notes-list');
  designNotes.forEach(n => {
    const row = el('div', 'note-row');
    row.innerHTML = `<span class="note-icon">${n.icon}</span><div><div class="note-title">${n.title}</div><div class="note-desc">${n.desc}</div></div>`;
    notes.appendChild(row);
  });

  const stepsGrid = $('#next-steps-grid');
  nextSteps.forEach(s => {
    const card = el('div', 'next-step-card');
    card.innerHTML = `<div class="next-step-num">${s.step}</div><div class="next-step-title">${s.title}</div><div class="next-step-desc">${s.desc}</div>`;
    stepsGrid.appendChild(card);
  });
}

/* =========================================================================
   4. INTEGRAÇÃO COM O BACKEND (que fala com a API OpenWeather)
   ========================================================================= */

// Todos os endpoints são relativos: o próprio Flask serve o front-end e a API.
const API_GEOCODE = '/api/geocode';
const API_REVERSE = '/api/reverse';
const API_WEATHER = '/api/weather';

// Gradientes de fundo por categoria de condição climática
const gradientByCategory = {
  sunny: { gradient: 'linear-gradient(160deg, #f97316 0%, #fb923c 30%, #fbbf24 60%, #fde68a 100%)', textColor: '#431407' },
  cloudy: { gradient: 'linear-gradient(160deg, #374151 0%, #4b5563 40%, #6b7280 70%, #9ca3af 100%)', textColor: '#f9fafb' },
  rainy: { gradient: 'linear-gradient(160deg, #1e3a5f 0%, #1d4ed8 40%, #3b82f6 70%, #60a5fa 100%)', textColor: '#dbeafe' },
  stormy: { gradient: 'linear-gradient(160deg, #0f0c29 0%, #302b63 50%, #24243e 100%)', textColor: '#e9d5ff' },
  snowy: { gradient: 'linear-gradient(160deg, #1e3a5f 0%, #3b82f6 30%, #bfdbfe 70%, #eff6ff 100%)', textColor: '#1e3a5f' },
  foggy: { gradient: 'linear-gradient(160deg, #374151 0%, #6b7280 40%, #d1d5db 80%, #f3f4f6 100%)', textColor: '#111827' },
};

function categoryFromIcon(icon) {
  const code = (icon || '').slice(0, 2);
  if (code === '01') return 'sunny';
  if (['02', '03', '04'].includes(code)) return 'cloudy';
  if (['09', '10'].includes(code)) return 'rainy';
  if (code === '11') return 'stormy';
  if (code === '13') return 'snowy';
  if (code === '50') return 'foggy';
  return 'cloudy';
}

function owIconUrl(icon) {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`;
}

// Estado do protótipo
const proto = {
  unit: 'C',
  cityLabel: '—',
  current: null,
  forecastList: null,
  uvi: null,
};

function displayTemp(celsius) {
  if (celsius === null || celsius === undefined) return '--°';
  return proto.unit === 'C' ? `${Math.round(celsius)}°` : `${Math.round(celsius * 9 / 5 + 32)}°`;
}

function setStatus(msg, kind) {
  const box = $('#app-status');
  box.textContent = msg;
  box.className = 'app-status' + (kind ? ' ' + kind : '');
}

/* ---------- Chamadas ao backend próprio ---------- */
async function apiGet(url, params) {
  const usp = new URLSearchParams(params);
  const res = await fetch(`${url}?${usp.toString()}`);
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || body.message || `Erro ${res.status}`);
  return body;
}

async function geocodeCity(query) {
  return apiGet(API_GEOCODE, { q: query });
}

async function reverseGeocode(lat, lon) {
  const results = await apiGet(API_REVERSE, { lat, lon });
  return results[0] || null;
}

async function loadWeatherFor(lat, lon, cityLabel) {
  proto.cityLabel = cityLabel;
  setStatus('Carregando dados de clima...', '');
  try {
    const data = await apiGet(API_WEATHER, { lat, lon });
    proto.current = data.current;
    proto.forecastList = data.forecast;
    proto.uvi = data.uvi;
    setStatus(`Dados atualizados para ${cityLabel}.`, 'ok');
    renderWeather();
  } catch (err) {
    setStatus(`Não foi possível carregar o clima: ${err.message}`, 'err');
  }
}

/* ---------- Renderização do "aparelho" com dados reais ---------- */
function renderWeather() {
  const c = proto.current;
  if (!c) return;

  const category = categoryFromIcon(c.weather[0].icon);
  const theme = gradientByCategory[category];

  const screen = $('#phone-screen');
  screen.style.background = theme.gradient;
  screen.style.color = theme.textColor;

  $('#city-name').textContent = proto.cityLabel;
  const desc = c.weather[0].description
    ? c.weather[0].description.charAt(0).toUpperCase() + c.weather[0].description.slice(1)
    : '';
  $('#city-desc').textContent = desc;
  $('#unit-toggle').textContent = '°' + proto.unit;

  $('#big-temp').textContent = displayTemp(c.main.temp);
  $('#big-icon').innerHTML = `<img src="${owIconUrl(c.weather[0].icon)}" alt="${c.weather[0].description}">`;
  $('#big-label').textContent = desc;

  const windKmh = Math.round((c.wind?.speed || 0) * 3.6);
  const quickStats = [
    { label: 'Sensação', value: displayTemp(c.main.feels_like) },
    { label: 'Umidade', value: `${c.main.humidity}%` },
    { label: 'Vento', value: `${windKmh} km/h` },
    { label: 'UV', value: (proto.uvi !== null && proto.uvi !== undefined) ? Math.round(proto.uvi).toString() : '—' },
  ];
  $('#quick-stats').innerHTML = quickStats.map(s => `
    <div class="quick-stat">
      <div class="quick-stat-label">${s.label}</div>
      <div class="quick-stat-value">${s.value}</div>
    </div>`).join('');

  renderHourly();
  renderForecast();
  renderDetails(windKmh);
}

function renderHourly() {
  const wrap = $('#hourly-scroll');
  if (!proto.forecastList) { wrap.innerHTML = ''; return; }
  const items = proto.forecastList.slice(0, 8); // próximas 24h (passos de 3h)
  wrap.innerHTML = items.map((h, i) => {
    const time = new Date(h.dt * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return `
      <div class="hourly-item ${i === 0 ? 'is-now' : ''}">
        <div class="hourly-time">${time}</div>
        <div class="hourly-icon"><img src="${owIconUrl(h.weather[0].icon)}" alt="${h.weather[0].description}"></div>
        <div class="hourly-temp">${displayTemp(h.main.temp)}</div>
      </div>`;
  }).join('');
}

function renderForecast() {
  const wrap = $('#forecast-list');
  if (!proto.forecastList) { wrap.innerHTML = ''; return; }

  const byDay = new Map();
  proto.forecastList.forEach(item => {
    const date = new Date(item.dt * 1000);
    const key = date.toISOString().slice(0, 10);
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key).push(item);
  });

  const days = Array.from(byDay.entries()).slice(0, 7).map(([key, items]) => {
    const min = Math.min(...items.map(i => i.main.temp_min));
    const max = Math.max(...items.map(i => i.main.temp_max));
    const rain = Math.round(Math.max(...items.map(i => i.pop || 0)) * 100);
    const midday = items.reduce((best, i) => {
      const h = new Date(i.dt * 1000).getHours();
      const bestH = new Date(best.dt * 1000).getHours();
      return Math.abs(h - 12) < Math.abs(bestH - 12) ? i : best;
    }, items[0]);
    const dayLabel = new Date(key + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
    return { dayLabel, icon: midday.weather[0].icon, desc: midday.weather[0].description, min, max, rain };
  });

  wrap.innerHTML = days.map(d => `
    <div class="forecast-row">
      <span class="forecast-day">${d.dayLabel}</span>
      <span class="forecast-icon"><img src="${owIconUrl(d.icon)}" alt="${d.desc}"></span>
      <span class="forecast-rain">${d.rain}%</span>
      <div class="forecast-bar-wrap"><div class="forecast-bar"></div></div>
      <span class="forecast-min">${displayTemp(d.min)}</span>
      <span class="forecast-max">${displayTemp(d.max)}</span>
    </div>`).join('');
}

function renderDetails(windKmh) {
  const c = proto.current;
  const wrap = $('#details-grid');
  const sunrise = c.sys?.sunrise
    ? new Date(c.sys.sunrise * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : '—';
  const items = [
    { label: 'Umidade', value: `${c.main.humidity}%`, icon: '💧' },
    { label: 'Vento', value: `${windKmh} km/h`, icon: '💨' },
    { label: 'Índice UV', value: (proto.uvi !== null && proto.uvi !== undefined) ? Math.round(proto.uvi).toString() : '—', icon: '☀️' },
    { label: 'Visibilidade', value: c.visibility ? `${(c.visibility / 1000).toFixed(1)} km` : '—', icon: '👁' },
    { label: 'Pressão', value: `${c.main.pressure} hPa`, icon: '🌡' },
    { label: 'Nascer do sol', value: sunrise, icon: '🌅' },
  ];
  wrap.innerHTML = items.map(d => `
    <div class="detail-card">
      <div class="detail-icon">${d.icon}</div>
      <div class="detail-label">${d.label}</div>
      <div class="detail-value">${d.value}</div>
    </div>`).join('');
}

/* ---------- Interações da tela (busca, geolocalização, unidade, abas) ---------- */
let searchTimeout = null;
const DEFAULT_CITY = { lat: -23.5505, lon: -46.6333, label: 'São Paulo, SP' };

function initPrototypeInteractions() {
  const searchInput = $('#city-search');
  const resultsBox = $('#search-results');

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim();
    clearTimeout(searchTimeout);
    if (!q) { resultsBox.hidden = true; resultsBox.innerHTML = ''; return; }

    searchTimeout = setTimeout(async () => {
      try {
        const results = await geocodeCity(q);
        if (!results.length) {
          resultsBox.hidden = false;
          resultsBox.innerHTML = `<div class="search-result-item">Nenhuma cidade encontrada</div>`;
          return;
        }
        resultsBox.hidden = false;
        resultsBox.innerHTML = results.map((r, i) => {
          const label = [r.name, r.state, r.country].filter(Boolean).join(', ');
          return `<div class="search-result-item" data-i="${i}">📍 ${label}</div>`;
        }).join('');
        $$('.search-result-item', resultsBox).forEach(item => {
          item.addEventListener('click', () => {
            const r = results[Number(item.dataset.i)];
            if (!r) return;
            const label = [r.name, r.state, r.country].filter(Boolean).join(', ');
            searchInput.value = '';
            resultsBox.hidden = true;
            loadWeatherFor(r.lat, r.lon, label);
          });
        });
      } catch (err) {
        setStatus(`Erro na busca de cidade: ${err.message}`, 'err');
      }
    }, 300); // debounce de 300ms
  });

  $('#geo-btn').addEventListener('click', () => useMyLocation());

  $('#unit-toggle').addEventListener('click', () => {
    proto.unit = proto.unit === 'C' ? 'F' : 'C';
    if (proto.current) renderWeather();
    else $('#unit-toggle').textContent = '°' + proto.unit;
  });

  $$('.view-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.view-tab').forEach(t => t.classList.remove('is-active'));
      $$('.view-panel').forEach(p => p.classList.remove('is-active'));
      tab.classList.add('is-active');
      $('#view-' + tab.dataset.view).classList.add('is-active');
    });
  });

  // Carrega o clima automaticamente ao abrir o app — pede localização do navegador
  // e, se o usuário não permitir ou o navegador não suportar, cai para uma cidade padrão.
  autoLoadOnStart();
}

function useMyLocation() {
  if (!navigator.geolocation) {
    setStatus('Geolocalização não é suportada neste navegador.', 'err');
    return;
  }
  setStatus('Obtendo sua localização...', '');
  navigator.geolocation.getCurrentPosition(
    async pos => {
      const { latitude, longitude } = pos.coords;
      let label = 'Minha localização';
      try {
        const place = await reverseGeocode(latitude, longitude);
        if (place) label = [place.name, place.state, place.country].filter(Boolean).join(', ');
      } catch (e) { /* usa label padrão */ }
      loadWeatherFor(latitude, longitude, label);
    },
    err => {
      setStatus('Não foi possível obter sua localização — mostrando São Paulo.', 'err');
      loadWeatherFor(DEFAULT_CITY.lat, DEFAULT_CITY.lon, DEFAULT_CITY.label);
    }
  );
}

function autoLoadOnStart() {
  if (!navigator.geolocation) {
    loadWeatherFor(DEFAULT_CITY.lat, DEFAULT_CITY.lon, DEFAULT_CITY.label);
    return;
  }
  navigator.geolocation.getCurrentPosition(
    async pos => {
      const { latitude, longitude } = pos.coords;
      let label = 'Minha localização';
      try {
        const place = await reverseGeocode(latitude, longitude);
        if (place) label = [place.name, place.state, place.country].filter(Boolean).join(', ');
      } catch (e) { /* usa label padrão */ }
      loadWeatherFor(latitude, longitude, label);
    },
    () => loadWeatherFor(DEFAULT_CITY.lat, DEFAULT_CITY.lon, DEFAULT_CITY.label),
    { timeout: 6000 }
  );
}

/* =========================================================================
   5. INICIALIZAÇÃO
   ========================================================================= */
document.addEventListener('DOMContentLoaded', () => {
  renderPrototypeStatic();
  initPrototypeInteractions();
});
