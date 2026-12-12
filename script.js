/* ══════════════════════════════════════════════════
   WebQuill Developers — Vintage Interactions & Animations
   ══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHamburger();
  initScrollReveal();
  initStatCounters();
  initSmoothScroll();
  initRetroTerminal();
  initVideoPlayer();
  initMascotWidget();
});

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* ─── Navbar Scroll Effect ─── */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
        ticking = false;
      });
      ticking = true;
    }
  });
}

/* ─── Mobile Hamburger ─── */
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (!hamburger || !navLinks) return;

  function closeMenu(returnFocus) {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (returnFocus) hamburger.focus();
  }

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMenu(true);
    }
  });
}

/* ─── Scroll Reveal ─── */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (prefersReducedMotion()) {
    elements.forEach((el) => el.classList.add('active'));
    return;
  }

  // Immediately reveal hero/above-the-fold elements on first paint
  elements.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      el.classList.add('active');
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -10px 0px' }
  );

  elements.forEach((el) => {
    if (!el.classList.contains('active')) {
      observer.observe(el);
    }
  });
}

/* ─── Animated Stat Counters ─── */
function initStatCounters() {
  const stats = document.querySelectorAll('.stat-number[data-target]');
  const statsContainer = document.querySelector('.hero-stats');
  if (!statsContainer || !stats.length) return;

  if (prefersReducedMotion()) {
    stats.forEach((stat) => {
      stat.textContent = parseInt(stat.getAttribute('data-target'), 10).toLocaleString();
    });
    return;
  }

  let counted = false;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !counted) {
          counted = true;
          stats.forEach((stat) => animateCount(stat));
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  observer.observe(statsContainer);
}

function animateCount(el) {
  const target = parseInt(el.getAttribute('data-target'), 10);
  const duration = 1600;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    el.textContent = Math.floor(eased * target).toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target.toLocaleString();
    }
  }

  requestAnimationFrame(update);
}

/* ─── Smooth Anchor Scrolling ─── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
  });
}

/* ─── Retro Typing Terminal ─── */
function initRetroTerminal() {
  const typedEl = document.getElementById('terminalTyped');
  if (!typedEl) return;

  const commands = [
    'npm run build --local-biz',
    'webquill sms-recover --clinic=dental',
    'vercel deploy --prod webquill-developers',
  ];

  if (prefersReducedMotion()) {
    typedEl.textContent = commands[0];
    return;
  }

  let cmdIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function tick() {
    const current = commands[cmdIndex];
    if (!deleting) {
      charIndex += 1;
      typedEl.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(tick, 2100);
        return;
      }
      setTimeout(tick, 55);
    } else {
      charIndex -= 1;
      typedEl.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        cmdIndex = (cmdIndex + 1) % commands.length;
        setTimeout(tick, 450);
        return;
      }
      setTimeout(tick, 28);
    }
  }

  tick();
}

/* ─── 50s Video Player UX ─── */
function initVideoPlayer() {
  const video = document.getElementById('pitchVideo');
  const playBtn = document.getElementById('videoPlayBtn');
  if (!video || !playBtn) return;

  playBtn.addEventListener('click', () => {
    playBtn.classList.add('is-hidden');
    video.focus();
    video.play().catch(() => {
      playBtn.classList.remove('is-hidden');
    });
  });

  video.addEventListener('play', () => {
    playBtn.classList.add('is-hidden');
  });
}

/* ─── Live Interactive Chatbot Demo Widget ─── */
function initMascotWidget() {
  const trigger = document.getElementById('mascotTrigger');
  const speechBubble = document.getElementById('mascotSpeechBubble');
  const chat = document.getElementById('mascotChat');
  const closeBtn = document.getElementById('mascotClose');
  const resetBtn = document.getElementById('mascotReset');
  const openFromServiceBtn = document.getElementById('openChatbotFromService');
  const messagesEl = document.getElementById('mascotMessages');
  const quickBtnsEl = document.getElementById('mascotQuickBtns');

  if (!trigger || !chat || !closeBtn || !resetBtn || !messagesEl || !quickBtnsEl) return;

  const bookingState = {
    service: '',
    slot: '',
  };

  function getTimeLabel() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function appendMessage(sender, text, options = {}) {
    const msg = document.createElement('div');
    msg.className = `mascot-msg mascot-msg--${sender}`;

    if (options.demoTag) {
      const tag = document.createElement('span');
      tag.className = 'demo-confirm-tag';
      tag.textContent = options.demoTag;
      msg.appendChild(tag);
      msg.appendChild(document.createElement('br'));
    }

    const body = document.createElement('span');
    body.textContent = text;
    msg.appendChild(body);

    if (options.links && options.links.length) {
      const linkRow = document.createElement('div');
      linkRow.className = 'mascot-inline-links';
      options.links.forEach((item) => {
        const a = document.createElement('a');
        a.href = item.href;
        a.textContent = item.label;
        a.className = `mascot-link-btn${item.teal ? ' mascot-link-btn--teal' : ''}`;
        if (item.external) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        linkRow.appendChild(a);
      });
      msg.appendChild(linkRow);
    }

    const time = document.createElement('span');
    time.className = 'mascot-time';
    time.textContent = `${sender === 'bot' ? 'BOT' : 'YOU'} • ${getTimeLabel()}`;
    msg.appendChild(time);

    messagesEl.appendChild(msg);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function renderButtons(buttons) {
    quickBtnsEl.innerHTML = '';
    buttons.forEach((btnDef) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = btnDef.label;
      btn.addEventListener('click', btnDef.onClick);
      quickBtnsEl.appendChild(btn);
    });
  }

  function showMainMenu() {
    renderButtons([
      {
        label: 'What can you build for me?',
        onClick: handleBuildOptions,
      },
      {
        label: 'Try a Salon/Dental Booking Demo',
        onClick: startBookingDemo,
      },
      {
        label: 'Contact WebQuill',
        onClick: handleContact,
      },
    ]);
  }

  function handleBuildOptions() {
    appendMessage('user', 'What can you build for me?');
    appendMessage(
      'bot',
      'We build 3 things for local businesses: (1) Fast Websites, (2) Missed-Call Text-Back Automations, and (3) 24/7 AI Chatbots that answer FAQs and guide customers to book.',
      {
        links: [
          { label: 'See Portfolio', href: '#portfolio' },
          {
            label: 'Contact on WhatsApp',
            href: 'https://wa.me/923393006080',
            external: true,
            teal: true,
          },
        ],
      }
    );
    renderButtons([
      { label: 'Try a Salon/Dental Booking Demo', onClick: startBookingDemo },
      { label: '← Back to Main Menu', onClick: showMainMenu },
    ]);
  }

  function startBookingDemo() {
    bookingState.service = '';
    bookingState.slot = '';
    appendMessage('user', 'Try a Salon/Dental Booking Demo');
    appendMessage(
      'bot',
      'Step 1 of 3 (Demo): Which service would you like to book?'
    );
    const services = ['Dental Checkup', 'Haircut & Beard', 'Salon Styling'];
    renderButtons(
      services.map((svc) => ({
        label: svc,
        onClick: () => pickService(svc),
      }))
    );
  }

  function pickService(svc) {
    bookingState.service = svc;
    appendMessage('user', svc);
    appendMessage(
      'bot',
      `Step 2 of 3 (Demo): Great choice! Pick a day & time for ${svc}:`
    );
    const slots = ['Tomorrow • 10:30 AM', 'Thu • 2:00 PM', 'Sat • 11:00 AM'];
    renderButtons(
      slots.map((slot) => ({
        label: slot,
        onClick: () => confirmBookingDemo(slot),
      }))
    );
  }

  function confirmBookingDemo(slot) {
    bookingState.slot = slot;
    appendMessage('user', slot);
    appendMessage(
      'bot',
      `Demo Confirmed! (${bookingState.service} — ${bookingState.slot}). In a real setup, this pings your phone & calendar.`,
      { demoTag: 'DEMO MODE • NO REAL BOOKING' }
    );
    renderButtons([
      { label: 'Try Another Booking Demo', onClick: startBookingDemo },
      { label: 'Contact WebQuill', onClick: handleContact },
      { label: '← Back to Main Menu', onClick: showMainMenu },
    ]);
  }

  function handleContact() {
    appendMessage('user', 'Contact WebQuill');
    appendMessage(
      'bot',
      'Reach WebQuill directly via WhatsApp or email at hello@webquill.xyz:',
      {
        links: [
          {
            label: 'WhatsApp',
            href: 'https://wa.me/923393006080',
            external: true,
            teal: true,
          },
          {
            label: 'hello@webquill.xyz',
            href: 'mailto:hello@webquill.xyz',
          },
        ],
      }
    );
    renderButtons([
      { label: 'Try a Salon/Dental Booking Demo', onClick: startBookingDemo },
      { label: '← Back to Main Menu', onClick: showMainMenu },
    ]);
  }

  function resetConversation() {
    messagesEl.innerHTML = '';
    bookingState.service = '';
    bookingState.slot = '';
    appendMessage(
      'bot',
      'Hey! I’m Quill. Want to see how I handle customers for local businesses?'
    );
    showMainMenu();
  }

  let lastOpener = trigger;

  function setChatOpen(open, returnFocus = false) {
    chat.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    if (speechBubble) {
      speechBubble.hidden = open;
    }
    if (open) {
      const firstBtn = quickBtnsEl.querySelector('button');
      (firstBtn || closeBtn).focus();
    } else if (returnFocus && lastOpener) {
      lastOpener.focus();
    }
  }

  trigger.addEventListener('click', () => {
    lastOpener = trigger;
    setChatOpen(chat.hidden, !chat.hidden);
  });

  closeBtn.addEventListener('click', () => {
    setChatOpen(false, true);
  });

  resetBtn.addEventListener('click', () => {
    resetConversation();
    const firstBtn = quickBtnsEl.querySelector('button');
    if (firstBtn) firstBtn.focus();
  });

  if (openFromServiceBtn) {
    openFromServiceBtn.addEventListener('click', () => {
      lastOpener = openFromServiceBtn;
      setChatOpen(true, false);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !chat.hidden) {
      setChatOpen(false, true);
    }
  });

  resetConversation();
}
