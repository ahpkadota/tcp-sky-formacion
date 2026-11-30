/* Shared behaviour for all three landing page versions:
   mobile nav, sticky header state, scroll reveal, quiz, contact form. */
document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Mobile navigation ---------- */
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  const setNav = (open) => {
    if (!toggle || !nav) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => setNav(!nav.classList.contains('is-open')));
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setNav(false)));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
    window.matchMedia('(min-width: 960px)').addEventListener('change', (e) => { if (e.matches) setNav(false); });
  }

  /* ---------- Header state on scroll ---------- */
  const header = document.querySelector('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Quiz ---------- */
  document.querySelectorAll('[data-quiz]').forEach((quiz) => {
    const result = quiz.querySelector('[data-quiz-result]');
    const resetBtn = quiz.querySelector('[data-quiz-reset]');
    const submitBtn = quiz.querySelector('[type="submit"]');
    const questions = Array.from(quiz.querySelectorAll('.quiz-q'));

    const messages = [
      { title: '¡Despegue pendiente!', text: 'Aún tienes mucho por descubrir sobre la profesión. Nuestro curso te lo enseña todo desde cero.' },
      { title: 'Buen comienzo', text: 'Tienes nociones básicas. Con nuestra formación oficial estarás listo para volar.' },
      { title: 'Casi en pista', text: 'Conoces bien la profesión. Solo te falta la certificación oficial AESA.' },
      { title: '¡Listo para el embarque!', text: 'Sabes muchísimo sobre ser TCP. Es el momento de convertir tu sueño en tu profesión.' },
    ];

    quiz.addEventListener('submit', (e) => {
      e.preventDefault();
      const unanswered = questions.filter((q) => !q.querySelector('input:checked'));
      questions.forEach((q) => q.classList.toggle('is-missing', unanswered.includes(q)));
      if (unanswered.length) {
        result.hidden = false;
        result.className = 'quiz-result is-warning';
        result.innerHTML = `<p class="quiz-result-text">Responde todas las preguntas para ver tu resultado (te ${unanswered.length === 1 ? 'falta 1' : 'faltan ' + unanswered.length}).</p>`;
        unanswered[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      let score = 0;
      questions.forEach((q) => {
        const checked = q.querySelector('input:checked');
        const correct = q.querySelector('input[data-correct]');
        q.querySelectorAll('.quiz-opt').forEach((opt) => opt.classList.remove('is-correct', 'is-wrong'));
        correct.closest('.quiz-opt').classList.add('is-correct');
        if (checked === correct) score++;
        else checked.closest('.quiz-opt').classList.add('is-wrong');
        q.querySelectorAll('input').forEach((i) => { i.disabled = true; });
        const explain = q.querySelector('.quiz-explain');
        if (explain) explain.hidden = false;
      });

      const m = messages[score];
      result.hidden = false;
      result.className = 'quiz-result is-done';
      result.innerHTML = `
        <p class="quiz-score"><strong>${score}</strong>/${questions.length}</p>
        <div>
          <p class="quiz-result-title">${m.title}</p>
          <p class="quiz-result-text">${m.text}</p>
        </div>`;
      if (submitBtn) submitBtn.hidden = true;
      if (resetBtn) resetBtn.hidden = false;
      result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        quiz.reset();
        questions.forEach((q) => {
          q.classList.remove('is-missing');
          q.querySelectorAll('input').forEach((i) => { i.disabled = false; });
          q.querySelectorAll('.quiz-opt').forEach((opt) => opt.classList.remove('is-correct', 'is-wrong'));
          const explain = q.querySelector('.quiz-explain');
          if (explain) explain.hidden = true;
        });
        result.hidden = true;
        resetBtn.hidden = true;
        if (submitBtn) submitBtn.hidden = false;
      });
    }

    quiz.addEventListener('change', (e) => {
      const q = e.target.closest('.quiz-q');
      if (q) q.classList.remove('is-missing');
    });
  });

  /* ---------- Contact form (front-end only; connect to a backend/email service) ---------- */
  document.querySelectorAll('[data-contact-form]').forEach((form) => {
    const status = form.querySelector('[data-form-status]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const name = (form.querySelector('[name="nombre"]')?.value || '').trim().split(' ')[0];
      status.hidden = false;
      status.textContent = `¡Gracias${name ? ', ' + name : ''}! Hemos recibido tu solicitud. Te contactaremos en menos de 24 horas.`;
      form.reset();
    });
  });

  /* ---------- Pre-select form intent from CTA buttons ---------- */
  document.querySelectorAll('[data-intent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const select = document.querySelector('[name="motivo"]');
      if (select) select.value = btn.dataset.intent;
    });
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
});
