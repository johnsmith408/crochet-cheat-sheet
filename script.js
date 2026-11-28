// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Safe storage (works even if browser blocks it)
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

// Capture ad tracking parameters (utm_*, fbclid, gclid, ttclid) so each signup shows its source
const params = new URLSearchParams(location.search);
['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid'].forEach(k => {
  if (params.get(k)) store.set('cc_' + k, params.get(k));
});

// ---------- Gallery ----------
const main = document.getElementById('gallery-main');
const thumbs = [...document.querySelectorAll('#thumbs button')];
const dotsWrap = document.getElementById('dots');
const slides = [...main.querySelectorAll('img')];
slides.forEach(() => dotsWrap.appendChild(document.createElement('span')));
const dots = [...dotsWrap.children];

function setActive(i) {
  thumbs.forEach((t, n) => t.classList.toggle('active', n === i));
  dots.forEach((d, n) => d.classList.toggle('on', n === i));
}
setActive(0);
thumbs.forEach((t, i) => t.addEventListener('click', () => {
  main.scrollTo({ left: main.clientWidth * i, behavior: 'smooth' });
  setActive(i);
}));
let raf;
main.addEventListener('scroll', () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => setActive(Math.round(main.scrollLeft / main.clientWidth)));
}, { passive: true });

// ---------- Lightbox for pages ----------
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
document.querySelectorAll('.pg').forEach(b => b.addEventListener('click', () => {
  const img = b.querySelector('img');
  lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false;
}));
document.getElementById('lb-close').addEventListener('click', () => { lb.hidden = true; });
lb.addEventListener('click', e => { if (e.target === lb) lb.hidden = true; });

// ---------- Forms (Formspree) ----------
function markJoined() { store.set('cc_joined', '1'); }

document.querySelectorAll('.signup-form').forEach(form => {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type=submit]');
    const msg = form.querySelector('.form-msg');
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Saving your spot...';
    msg.className = 'form-msg'; msg.textContent = '';

    const data = new FormData(form);
    data.append('source', form.dataset.source || 'page');
    data.append('_subject', 'New waitlist signup: Crochet Cheat Sheet Bundle');
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid'].forEach(k => {
      const v = store.get('cc_' + k); if (v) data.append(k, v);
    });

    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('bad');
      form.querySelector('input[type=email]').style.display = 'none';
      btn.style.display = 'none';
      msg.className = 'form-msg ok';
      msg.textContent = "You're on the list. Watch your inbox for your 25% off launch email.";
      markJoined();
      // Ad pixels: fire a Lead event if a pixel is installed
      if (window.fbq) fbq('track', 'Lead');
      if (window.ttq) ttq.track('SubmitForm');
      if (window.gtag) gtag('event', 'generate_lead');
      if (form.dataset.source === 'popup') setTimeout(closePopup, 2200);
    } catch (err) {
      msg.className = 'form-msg err';
      msg.textContent = 'Something went wrong. Please try again.';
      btn.textContent = label;
    } finally {
      btn.disabled = false;
    }
  });
});

// ---------- Sticky mobile bar ----------
const bar = document.getElementById('sticky-bar');
const heroForm = document.querySelector('.info .signup-form');
const finalSec = document.getElementById('final');
let heroVisible = true, finalVisible = false;
const updateBar = () => bar.classList.toggle('show', !heroVisible && !finalVisible && !store.get('cc_joined'));
new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting || e.boundingClientRect.top > 0; updateBar(); }).observe(heroForm);
new IntersectionObserver(([e]) => { finalVisible = e.isIntersecting; updateBar(); }).observe(finalSec);

// ---------- Popup (once per visitor, after 20s or exit intent) ----------
const popup = document.getElementById('popup');
function openPopup() {
  if (store.get('cc_joined') || store.get('cc_popup_seen') || !popup.hidden) return;
  popup.hidden = false; store.set('cc_popup_seen', '1');
}
function closePopup() { popup.hidden = true; }
setTimeout(openPopup, 20000);
document.addEventListener('mouseout', e => { if (!e.relatedTarget && e.clientY < 10) openPopup(); });
document.getElementById('popup-close').addEventListener('click', closePopup);
document.getElementById('popup-no').addEventListener('click', closePopup);
popup.addEventListener('click', e => { if (e.target === popup) closePopup(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closePopup(); lb.hidden = true; } });
