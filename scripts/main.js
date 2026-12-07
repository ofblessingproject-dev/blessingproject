document.addEventListener('DOMContentLoaded', () => {
  // 연도
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 모바일 메뉴
  const nav = document.getElementById('nav');
  const toggle = nav && nav.querySelector('.site-nav__toggle');
  if (nav && toggle) {
    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.querySelectorAll('.site-nav__links a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  // 인트로가 끝나면 슬라이드를 일반 순환 타이밍으로 되돌릴 필요는 없음(CSS가 처리)
});
