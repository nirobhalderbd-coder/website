/* ============================================================
   Nirob Halder Portfolio — Shared Interactions
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Footer year
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // 2. Sticky header scroll styling
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // 3. Mobile navigation toggle
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 4. Scroll reveal animation
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // 5. Animated skill progress bars (skills.html)
  const skillFills = document.querySelectorAll('.skill-fill[data-percent]');
  if (skillFills.length) {
    const animateBar = (bar) => {
      bar.style.width = `${bar.dataset.percent}%`;
    };

    if ('IntersectionObserver' in window) {
      const barObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateBar(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      skillFills.forEach((bar) => barObs.observe(bar));
    } else {
      skillFills.forEach(animateBar);
    }
  }

  // 6. Project category filter (projects.html)
  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  const projectCards = document.querySelectorAll('.project-card[data-category]');
  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        projectCards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('hidden', !match);
          if (match) {
            card.classList.add('visible');
          }
        });
      });
    });
  }

  // 7. Project detail modal (projects.html)
  const modal = document.getElementById('project-modal');
  if (modal) {
    const modalCategory = document.getElementById('modal-category');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalTools = document.getElementById('modal-tools');
    const modalHighlights = document.getElementById('modal-highlights');
    const closeBtn = modal.querySelector('.modal-close');

    const closeModal = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-open-project]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const card = trigger.closest('.project-card');
        if (!card) return;

        modalCategory.textContent = card.dataset.categoryLabel || 'Mechanical Engineering';
        modalTitle.textContent = card.dataset.title || '';
        modalDesc.textContent = card.dataset.description || '';

        const tools = (card.dataset.tools || '').split('|').filter(Boolean);
        modalTools.innerHTML = tools
          .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
          .join('');

        const highlights = (card.dataset.highlights || '').split('|').filter(Boolean);
        modalHighlights.innerHTML = highlights
          .map((h) => `<li>${escapeHtml(h)}</li>`)
          .join('');

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      });
    });

    closeBtn?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
  }

  // 8. Copy-to-clipboard buttons (contact.html)
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      const label = btn.dataset.copyLabel || 'Copied!';
      try {
        await navigator.clipboard.writeText(value);
        showToast(label);
      } catch {
        // Fallback for file:// contexts without clipboard permission
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        showToast(label);
      }
    });
  });

  // 9. Quick WhatsApp Message Form (contact.html)
  const whatsappForm = document.getElementById('whatsapp-form');
  if (whatsappForm) {
    whatsappForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('sender-name').value.trim();
      const topic = document.getElementById('sender-topic').value;
      const message = document.getElementById('sender-message').value.trim();

      if (!name || !message) {
        showToast('Please enter your name and message.');
        return;
      }

      const fullText =
        `Assalamu Alaikum / Hello Nirob!\n` +
        `Name: ${name}\n` +
        `Topic: ${topic}\n\n` +
        `${message}`;

      const url = `https://wa.me/8801334484585?text=${encodeURIComponent(fullText)}`;
      showToast('Opening WhatsApp with your message...');
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }
});

// Toast helper
let toastTimer;
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);
}
