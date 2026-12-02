/* =========================================================
   ARUNACHALAM J — PORTFOLIO INTERACTIONS & SCROLL CHOREOGRAPHY
   ========================================================= */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------
  // 1. FOOTER YEAR & NAVBAR SCROLL STATE
  // ---------------------------------------------------------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  // ---------------------------------------------------------
  // 2. MOBILE MENU DRAWER
  // ---------------------------------------------------------
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-link'));

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('open');
      setDrawerOpen(!isOpen);
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer?.classList.contains('open')) {
      setDrawerOpen(false);
    }
  });

  // ---------------------------------------------------------
  // 3. INTERSECTION OBSERVER — SIDE & SLOW POPUP REVEALS
  // ---------------------------------------------------------
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const standardReveals = revealItems.filter((el) => el.dataset.revealSlow !== 'true');
    const slowReveals = revealItems.filter((el) => el.dataset.revealSlow === 'true');

    const standardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.dataset.delay || 0);
            setTimeout(() => entry.target.classList.add('revealed'), delay);
            standardObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -48px 0px' }
    );

    const slowObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('revealed', entry.isIntersecting);
        });
      },
      { threshold: 0.35, rootMargin: '-40px 0px -100px 0px' }
    );

    standardReveals.forEach((el) => standardObserver.observe(el));
    slowReveals.forEach((el) => slowObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('revealed'));
  }

  // ---------------------------------------------------------
  // 4. HERO PORTRAIT SCROLL ROTATION & MOUSE TILT
  // ---------------------------------------------------------
  const portraitMover = document.getElementById('portraitMover');
  const portraitFrame = document.getElementById('portraitFrame');
  const orbitOuter = document.getElementById('orbitOuter');
  const orbitInner = document.getElementById('orbitInner');
  const circularBadge = document.getElementById('circularBadge');

  let mouseX = 0;
  let mouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let ticking = false;

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;

  window.addEventListener(
    'mousemove',
    (e) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      mouseX = (e.clientX - cx) / cx;
      mouseY = (e.clientY - cy) / cy;
    },
    { passive: true }
  );

  // ---------------------------------------------------------
  // 5. EDUCATION & EXPERIENCE — ACTIVE TIMELINE BOX ON SCROLL/HOVER
  // ---------------------------------------------------------
  const timelineItems = Array.from(document.querySelectorAll('.timeline-item'));
  let hoveredTimelineIndex = -1;

  function setActiveTimelineItem(index) {
    timelineItems.forEach((item, idx) => {
      item.classList.toggle('is-active', idx === index);
    });
  }

  timelineItems.forEach((item, idx) => {
    item.addEventListener('mouseenter', () => {
      hoveredTimelineIndex = idx;
      setActiveTimelineItem(idx);
    });
    item.addEventListener('mouseleave', () => {
      hoveredTimelineIndex = -1;
      updateActiveTimelineFromScroll();
    });
    item.addEventListener('click', () => {
      setActiveTimelineItem(idx);
    });
  });

  function updateActiveTimelineFromScroll() {
    if (hoveredTimelineIndex !== -1 || timelineItems.length === 0) return;

    const focusY = window.innerHeight * 0.48;
    let closestIdx = 0;
    let closestDist = Infinity;

    timelineItems.forEach((item, idx) => {
      const rect = item.getBoundingClientRect();
      const itemCenter = rect.top + rect.height / 2;
      const dist = Math.abs(itemCenter - focusY);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    setActiveTimelineItem(closestIdx);
  }

  function updateScrollEffects() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollRatio = docHeight > 0 ? clamp(scrollY / docHeight, 0, 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${(scrollRatio * 100).toFixed(2)}%`;
    }

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 28);
    }

    // Active nav section
    let currentId = '';
    const checkLine = scrollY + window.innerHeight * 0.35;
    for (const sec of sections) {
      if (sec.offsetTop <= checkLine) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.slice(1);
      link.classList.toggle('active', target === currentId);
    });

    // Portrait & rings scroll rotation
    if (!prefersReducedMotion) {
      const outerAngle = scrollY * 0.14;
      const innerAngle = -scrollY * 0.2;
      const badgeAngle = scrollY * 0.09;

      if (orbitOuter) orbitOuter.style.transform = `rotate(${outerAngle.toFixed(2)}deg)`;
      if (orbitInner) orbitInner.style.transform = `rotate(${innerAngle.toFixed(2)}deg)`;
      if (circularBadge) circularBadge.style.transform = `rotate(${badgeAngle.toFixed(2)}deg)`;

      if (portraitMover) {
        const heroShiftY = clamp(scrollY * 0.08, 0, 48);
        const heroRot = clamp(scrollY * 0.015, 0, 6);
        portraitMover.style.transform = `translate3d(0, ${heroShiftY.toFixed(1)}px, 0) rotate(${heroRot.toFixed(2)}deg)`;
      }
    }

    updateActiveTimelineFromScroll();
    ticking = false;
  }

  function requestTick() {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollEffects);
      ticking = true;
    }
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', () => {
    requestTick();
    renderSkillArc();
  }, { passive: true });
  updateScrollEffects();

  // Subtle mouse-tilt on portrait frame (Desktop)
  function animatePortraitTilt() {
    if (!prefersReducedMotion && portraitFrame && window.innerWidth > 960) {
      smoothMouseX = lerp(smoothMouseX, mouseX, 0.08);
      smoothMouseY = lerp(smoothMouseY, mouseY, 0.08);
      const tiltY = smoothMouseX * 8;
      const tiltX = -smoothMouseY * 5;
      portraitFrame.style.transform = `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
    } else if (portraitFrame) {
      portraitFrame.style.transform = '';
    }
    window.requestAnimationFrame(animatePortraitTilt);
  }
  window.requestAnimationFrame(animatePortraitTilt);

  // ---------------------------------------------------------
  // 6. SKILLS FRONT-SHOWING 3D ROTATING ARC CAROUSEL
  // ---------------------------------------------------------
  const skillsWrapper = document.getElementById('skillsCarouselWrapper');
  const skillsStage = document.getElementById('skillsArcStage');
  const skillPanels = Array.from(document.querySelectorAll('#skillsArcStage .skill-panel'));
  const skillDots = Array.from(document.querySelectorAll('#skillDots .carousel-dot'));
  const skillPrevBtn = document.getElementById('skillPrev');
  const skillNextBtn = document.getElementById('skillNext');

  let activeSkillIdx = 0;
  let skillTimer = null;
  let isSkillHovered = false;
  let lastCursorZone = -1;

  function renderSkillArc() {
    const total = skillPanels.length;
    if (total === 0) return;

    const isMobile = window.innerWidth <= 720;
    const spreadX = isMobile ? 165 : 275;

    skillPanels.forEach((panel, idx) => {
      // Shortest circular offset in [-1, 0, 1, 2]
      let offset = (idx - activeSkillIdx) % total;
      if (offset < 0) offset += total;
      if (offset > total / 2) offset -= total;

      panel.classList.toggle('is-front', offset === 0);

      if (offset === 0) {
        panel.style.transform = 'translate3d(-50%, -50%, 50px) rotateY(0deg) scale(1)';
        panel.style.opacity = '1';
        panel.style.zIndex = '10';
        panel.style.pointerEvents = 'auto';
      } else if (offset === -1 || offset === 1) {
        const dir = offset;
        const tx = dir * spreadX;
        const rotY = -dir * 26;
        panel.style.transform = `translate3d(calc(-50% + ${tx}px), -50%, -120px) rotateY(${rotY}deg) scale(0.84)`;
        panel.style.opacity = isMobile ? '0.28' : '0.52';
        panel.style.zIndex = '5';
        panel.style.pointerEvents = 'auto';
      } else {
        // Back position tucked behind center so it stays a front-showing arc
        panel.style.transform = 'translate3d(-50%, -50%, -260px) rotateY(0deg) scale(0.66)';
        panel.style.opacity = '0.1';
        panel.style.zIndex = '1';
        panel.style.pointerEvents = 'none';
      }
    });

    skillDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === activeSkillIdx);
    });
  }

  function goToSkill(idx) {
    const total = skillPanels.length;
    activeSkillIdx = ((idx % total) + total) % total;
    renderSkillArc();
  }

  function startSkillAutoRotate() {
    if (prefersReducedMotion || skillTimer) return;
    // Wait ~1.5s at each card + ~0.8s smooth transition = 2300ms
    skillTimer = setInterval(() => {
      if (!isSkillHovered) {
        goToSkill(activeSkillIdx + 1);
      }
    }, 2300);
  }

  function stopSkillAutoRotate() {
    if (skillTimer) {
      clearInterval(skillTimer);
      skillTimer = null;
    }
  }

  if (skillsStage && skillPanels.length > 0) {
    renderSkillArc();
    startSkillAutoRotate();

    // Cursor control: hovering pauses auto-rotation and lets cursor position steer the arc
    skillsWrapper?.addEventListener('mouseenter', () => {
      isSkillHovered = true;
      stopSkillAutoRotate();
    });

    skillsWrapper?.addEventListener('mouseleave', () => {
      isSkillHovered = false;
      lastCursorZone = -1;
      startSkillAutoRotate();
    });

    skillsStage.addEventListener('mousemove', (e) => {
      if (!isSkillHovered) return;
      const rect = skillsStage.getBoundingClientRect();
      const relX = clamp((e.clientX - rect.left) / rect.width, 0, 0.999);
      const zone = Math.floor(relX * skillPanels.length);
      if (zone !== lastCursorZone) {
        lastCursorZone = zone;
        goToSkill(zone);
      }
    });

    skillPanels.forEach((panel, idx) => {
      panel.addEventListener('click', () => goToSkill(idx));
    });

    skillPrevBtn?.addEventListener('click', () => goToSkill(activeSkillIdx - 1));
    skillNextBtn?.addEventListener('click', () => goToSkill(activeSkillIdx + 1));

    skillDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const slide = Number(dot.dataset.slide || 0);
        goToSkill(slide);
      });
    });
  }

  // ---------------------------------------------------------
  // 7. PROJECTS — EXPLORE MORE PROJECTS TOGGLE
  // ---------------------------------------------------------
  const exploreMoreBtn = document.getElementById('exploreMoreProjectsBtn');
  const extraProjects = Array.from(document.querySelectorAll('.project-card--extra'));

  if (exploreMoreBtn && extraProjects.length > 0) {
    exploreMoreBtn.addEventListener('click', () => {
      const isExpanded = exploreMoreBtn.getAttribute('aria-expanded') === 'true';
      const nextState = !isExpanded;

      extraProjects.forEach((card, idx) => {
        card.classList.toggle('is-hidden', !nextState);
        if (nextState) {
          card.style.opacity = '0';
          card.style.transform = 'translateY(24px)';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 60 * idx);
        }
      });

      exploreMoreBtn.setAttribute('aria-expanded', String(nextState));
      const label = exploreMoreBtn.querySelector('span');
      if (label) {
        label.textContent = nextState ? 'Show Fewer Projects' : 'Explore More Projects';
      }
    });
  }

  // ---------------------------------------------------------
  // 8. CUSTOM CURSOR & MAGNETIC BUTTONS (DESKTOP)
  // ---------------------------------------------------------
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  if (!isTouchDevice && cursorDot && cursorRing) {
    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    let rx = cx;
    let ry = cy;
    let cursorVisible = false;

    window.addEventListener(
      'mousemove',
      (e) => {
        cx = e.clientX;
        cy = e.clientY;
        if (!cursorVisible) {
          cursorVisible = true;
          cursorDot.style.opacity = '1';
          cursorRing.style.opacity = '1';
        }
        cursorDot.style.left = `${cx}px`;
        cursorDot.style.top = `${cy}px`;
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      cursorVisible = false;
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });

    function renderCursorRing() {
      rx = lerp(rx, cx, 0.16);
      ry = lerp(ry, cy, 0.16);
      cursorRing.style.left = `${rx.toFixed(1)}px`;
      cursorRing.style.top = `${ry.toFixed(1)}px`;
      window.requestAnimationFrame(renderCursorRing);
    }
    window.requestAnimationFrame(renderCursorRing);

    const interactiveEls = document.querySelectorAll(
      'a, button, input, textarea, .project-card, .skill-panel, .timeline-item'
    );
    interactiveEls.forEach((el) => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-hover'));
    });

    if (!prefersReducedMotion) {
      const magneticBtns = document.querySelectorAll('.magnetic');
      magneticBtns.forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.transform = '';
        });
      });
    }
  }

  // ---------------------------------------------------------
  // 9. INTERACTIVE CONTACT FORM
  // ---------------------------------------------------------
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('name');
      const email = document.getElementById('email');
      const subject = document.getElementById('subject');
      const message = document.getElementById('message');

      const nameError = document.getElementById('nameError');
      const emailError = document.getElementById('emailError');
      const subjectError = document.getElementById('subjectError');
      const messageError = document.getElementById('messageError');

      let valid = true;

      if (!name.value.trim()) {
        nameError.textContent = 'Please enter your name.';
        valid = false;
      } else {
        nameError.textContent = '';
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.value.trim())) {
        emailError.textContent = 'Please enter a valid email address.';
        valid = false;
      } else {
        emailError.textContent = '';
      }

      if (!subject.value.trim()) {
        subjectError.textContent = 'Please add a subject.';
        valid = false;
      } else {
        subjectError.textContent = '';
      }

      if (message.value.trim().length < 10) {
        messageError.textContent = 'Message should be at least 10 characters.';
        valid = false;
      } else {
        messageError.textContent = '';
      }

      if (!valid) {
        formFeedback.textContent = '';
        return;
      }

      submitBtn.disabled = true;
      const btnSpan = submitBtn.querySelector('span');
      const originalText = btnSpan.textContent;
      btnSpan.textContent = 'Sending...';

      setTimeout(() => {
        btnSpan.textContent = 'Message Sent';
        formFeedback.textContent = `Thank you, ${name.value.trim()}! Your message has been received.`;
        contactForm.reset();

        setTimeout(() => {
          submitBtn.disabled = false;
          btnSpan.textContent = originalText;
        }, 2200);
      }, 650);
    });
  }
})();
