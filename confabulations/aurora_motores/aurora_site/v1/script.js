// ==============================
// AURORA MOTORES — SITE OFICIAL
// ==============================

// Header scroll effect
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

// Mobile menu
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');

hamburger.addEventListener('click', () => {
  mobileNav.classList.toggle('open');
});

// Close mobile nav when clicking a link
mobileNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileNav.classList.remove('open');
  });
});

// Vehicle tabs
const tabs = document.querySelectorAll('.tab');
const vehicleCards = document.querySelectorAll('.vehicle-card');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    // Update active tab
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    const category = tab.dataset.tab;

    // Show/hide cards with animation
    vehicleCards.forEach(card => {
      if (card.dataset.cat === category) {
        card.style.display = '';
        card.style.animation = 'fadeIn 0.3s ease';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// Smooth scroll for nav links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const headerHeight = 64;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// Contact form
function handleForm(e) {
  e.preventDefault();
  const notice = document.getElementById('formNotice');
  notice.style.display = 'block';
  e.target.reset();
  setTimeout(() => { notice.style.display = 'none'; }, 5000);
}

// Animate stats on scroll (IntersectionObserver)
function animateNumber(el, target, suffix = '') {
  const duration = 1800;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.round(eased * target);
    el.textContent = current + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// OS screen battery animation
function animateBattery() {
  const fill = document.querySelector('.battery-fill');
  if (fill) {
    fill.style.width = '0%';
    setTimeout(() => {
      fill.style.width = '78%';
    }, 500);
  }
}

// IntersectionObserver for elements
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');

      // Battery animation when OS section is visible
      if (entry.target.classList.contains('aurora-os-banner')) {
        animateBattery();
      }

      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll(
  '.vehicle-card, .tech-card, .race-card, .news-card, .contact-card, .timeline-item, .division-card, .aurora-os-banner, .metric-card, .pillar'
).forEach(el => observer.observe(el));

// Add CSS animation for fadeIn
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .vehicle-card,
  .tech-card,
  .race-card,
  .news-card,
  .contact-card,
  .timeline-item,
  .division-card,
  .metric-card,
  .pillar {
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.5s ease, transform 0.5s ease;
  }

  .vehicle-card.visible,
  .tech-card.visible,
  .race-card.visible,
  .news-card.visible,
  .contact-card.visible,
  .timeline-item.visible,
  .division-card.visible,
  .metric-card.visible,
  .pillar.visible {
    opacity: 1;
    transform: translateY(0);
  }

  .aurora-os-banner {
    opacity: 0;
    transition: opacity 0.8s ease;
  }

  .aurora-os-banner.visible {
    opacity: 1;
  }
`;
document.head.appendChild(style);
