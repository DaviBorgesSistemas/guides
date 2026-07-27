// ==============================
// AURORA MOTORES — v2
// ==============================

// --- Preloader ---
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    setTimeout(() => preloader.classList.add('done'), 1800);
  }
});

// --- Header: transparente no topo, sólido ao scroll ---
const header = document.getElementById('header');
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

// --- Hamburger / mobile menu ---
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
  mobileMenu.setAttribute('aria-hidden', !open);
});

mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
  });
});

// --- Smooth scroll ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// --- Vehicle tabs ---
const vtabs = document.querySelectorAll('.vtab');
const vcards = document.querySelectorAll('.vcard');

vtabs.forEach(tab => {
  tab.addEventListener('click', () => {
    vtabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');

    const cat = tab.dataset.tab;
    vcards.forEach(card => {
      const match = card.dataset.cat === cat;
      card.hidden = !match;
      if (match) {
        card.style.animation = 'none';
        requestAnimationFrame(() => {
          card.style.animation = 'fadeUp 0.35s ease forwards';
        });
      }
    });
  });
});

// --- Reveal on scroll (IntersectionObserver) ---
const revealEls = document.querySelectorAll(
  '.vcard, .tech-card, .race-card, .news-card, .news-featured, .contact-card, ' +
  '.tl-item, .div-card, .metric-block, .pillar, .os-showcase, .stat-item'
);

revealEls.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));

// --- Anima barra da bateria no OS screen quando visível ---
const osShowcase = document.querySelector('.os-showcase');
if (osShowcase) {
  const barObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = document.querySelector('.os-bar-fill');
        if (fill) {
          fill.style.width = '0%';
          setTimeout(() => { fill.style.width = '78%'; }, 300);
        }
        barObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  barObserver.observe(osShowcase);
}

// --- Formulário de contato ---
function handleForm(e) {
  e.preventDefault();
  const notice = document.getElementById('formNotice');
  if (notice) {
    notice.hidden = false;
    e.target.reset();
    setTimeout(() => { notice.hidden = true; }, 5000);
  }
}
