/*
 * 홈페이지 콘텐츠 렌더링 — 내용은 data/portfolioData.js 에서 읽는다.
 * 영상 추가: portfolioData.js 의 해당 목록에 { "title": "...", "youtube_id": "..." } 를 넣고,
 * index.html 맨 아래 스크립트 주소의 ?v= 숫자를 바꾸면 바로 반영된다.
 */
(function () {
  const data = (typeof portfolioData !== 'undefined' && portfolioData) || {};
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PLAY = '<svg class="video__play" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M10 8.5v7l6-3.5z" fill="#FFFFFF"/></svg>';

  // 영상 카드: 썸네일만 먼저, 클릭하면 그 자리에서 재생
  function videoCard(item, no) {
    const id = esc(item.youtube_id);
    return `
      <div class="video">
        <button class="video__thumb" type="button" data-yt="${id}" aria-label="${esc(item.title)} 재생">
          <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" />
          ${no ? `<span class="video__no">${esc(no)}</span>` : ''}
          ${PLAY}
        </button>
        <span class="video__title">${esc(item.title)}</span>
      </div>`;
  }

  // ── 01 Filming
  function renderFilming() {
    const box = document.getElementById('render-filming');
    if (!box) return;
    const triangle = (data.original_ip || []).find((s) => (s.series_title || '').includes('트라이앵글'));
    const shorts = (data.short_film || []).filter((v) => (v.title || '').includes('트라이앵글'));
    const otherShorts = (data.short_film || []).filter((v) => !(v.title || '').includes('트라이앵글'));
    const extra = Array.isArray(data.filming_series) ? data.filming_series : [];

    // 큰 묶음: 3개 이상 / 작은 묶음: 2개 이하 (한 줄에 나란히)
    const groups = [];
    if (shorts.length) groups.push({ title: '트라이앵글 단편', meta: `외전 ${shorts.length}편`, items: shorts.slice().reverse() });
    extra.filter((s) => s.placement !== 'after_other').forEach((s) => groups.push({ title: s.series_title, meta: '', items: (s.items || []).slice().reverse() }));
    if (otherShorts.length) groups.push({ title: '단편 영화 · MV', meta: '', items: otherShorts });
    extra.filter((s) => s.placement === 'after_other').forEach((s) => groups.push({ title: s.series_title, meta: '', items: (s.items || []).slice().reverse() }));

    let html = '';
    if (triangle && triangle.items && triangle.items.length) {
      const eps = triangle.items.map((v, i) => ({ ...v, no: 'EP.' + String(i + 1).padStart(2, '0') })).reverse();
      const shown = 6;
      html += `
        <div class="film-group">
          <div class="film-group__head">
            <h3>웹드라마 「트라이앵글」</h3>
            ${eps.length > shown ? `<button class="film-group__more" type="button" data-more>전체 ${eps.length}화 보기 →</button>` : ''}
          </div>
          <div class="video-grid">
            ${eps.map((v, i) => `<div ${i >= shown ? 'hidden data-extra' : ''}>${videoCard(v, v.no)}</div>`).join('')}
          </div>
        </div>`;
    }

    const big = groups.filter((g) => g.items.length >= 3);
    const small = groups.filter((g) => g.items.length > 0 && g.items.length < 3);
    big.forEach((g) => {
      html += `
        <div class="film-group">
          <div class="film-group__head"><h3>${esc(g.title)}</h3>${g.meta ? `<span style="color:var(--ink-subtle);font-size:15px">${esc(g.meta)}</span>` : ''}</div>
          <div class="video-grid">${g.items.map((v) => videoCard(v)).join('')}</div>
        </div>`;
    });
    if (small.length) {
      html += `<div class="film-compact">${small.map((g) => `
        <div class="film-compact__col">
          <div class="film-compact__head"><h3>${esc(g.title)}</h3>${g.meta ? `<span>${esc(g.meta)}</span>` : ''}</div>
          ${g.items.map((v) => videoCard(v)).join('')}
        </div>`).join('')}</div>`;
    }
    box.innerHTML = html;

    const more = box.querySelector('[data-more]');
    if (more) more.addEventListener('click', () => {
      box.querySelectorAll('[data-extra]').forEach((el) => { el.hidden = false; });
      more.remove();
    });
  }

  // ── 02 Original IP
  function renderOriginalIP() {
    const box = document.getElementById('render-original-ip');
    if (!box) return;
    const channels = (data.original_ip || []).filter((s) => !(s.series_title || '').includes('트라이앵글'));
    box.innerHTML = channels.map((c) => `
      <a class="channel" href="${esc(c.channel_link || '#')}" target="_blank" rel="noopener">
        ${c.profile_image ? `<img src="${esc(c.profile_image)}" alt="" loading="lazy" />` : '<span class="channel__img" aria-hidden="true"></span>'}
        <h3>${esc(c.series_title)}</h3>
        <p>${esc(c.description || '')}</p>
        <span class="channel__link">유튜브 채널 →</span>
      </a>`).join('');
  }

  // ── 03 Photo
  function renderPhoto() {
    const box = document.getElementById('render-photo');
    if (!box) return;
    const photos = (data.sizzle || []).filter((p) => p.image);
    box.innerHTML = photos.map((p, i) => `<img src="${esc(p.image)}" alt="${esc(p.title || '사진 작업 ' + (i + 1))}" loading="lazy" />`).join('');
  }

  // ── 04 VTuber + Awards
  function renderVtuber() {
    const box = document.getElementById('render-vtuber');
    if (!box) return;
    box.innerHTML = (data.vtuber || []).map((v) => {
      const m = /^(.*?)\s*\((.*)\)\s*$/.exec(v.name || '');
      const ko = m ? m[1] : v.name, en = m ? m[2] : '';
      return `
        <a class="vtuber" href="${esc(v.link || '#')}" target="_blank" rel="noopener">
          ${v.profile_image ? `<img src="${esc(v.profile_image)}" alt="" loading="lazy" />` : ''}
          <div>
            <h3><img src="images/brand/star-blue.png" alt="" />${esc(ko)} ${en ? `<span>${esc(en)}</span>` : ''}</h3>
            <p>${esc(v.description || '')}</p>
            <span class="vtuber__link">치지직 방송국 →</span>
          </div>
        </a>`;
    }).join('');
  }
  function renderAwards() {
    const box = document.getElementById('render-awards');
    if (!box) return;
    box.innerHTML = (data.awards || []).map((a) => `<li><b>${esc(a.year)}</b><span>${esc(a.title)}</span></li>`).join('');
  }

  // 썸네일 클릭 → 그 자리에서 유튜브 재생
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.video__thumb[data-yt]');
    if (!btn || btn.querySelector('iframe')) return;
    const id = btn.getAttribute('data-yt');
    const player = document.createElement('div');
    player.className = 'video__thumb';
    player.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="YouTube 영상" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    btn.replaceWith(player);
  });

  const run = () => { renderFilming(); renderOriginalIP(); renderPhoto(); renderVtuber(); renderAwards(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
