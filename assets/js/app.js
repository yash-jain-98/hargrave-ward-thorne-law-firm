/* ==========================================================================
   Hargrave, Ward & Thorne LLP — Interactive UI & Page Controllers
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.HWT_DATA || {};

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------------------
     Shared Header Scroll State & Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.querySelector('.site-header');
    const toggle = document.querySelector('.nav-toggle');
    const drawer = document.getElementById('mobile-drawer');

    if (header) {
      const onScroll = () => {
        header.classList.toggle('site-header--scrolled', window.scrollY > 18);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (toggle && drawer) {
      toggle.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
      });

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          drawer.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        });
      });

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
          drawer.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Accessible Institutional Modal Controller
     ------------------------------------------------------------------------ */
  let lastFocusedEl = null;

  function ensureModalRoot() {
    let backdrop = document.getElementById('hwt-modal');
    if (backdrop) return backdrop;

    backdrop = document.createElement('div');
    backdrop.id = 'hwt-modal';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'hwt-modal-title');
    backdrop.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <div>
            <span class="kicker kicker--light" id="hwt-modal-kicker"></span>
            <h2 class="display-title" id="hwt-modal-title" style="font-size: clamp(1.55rem, 2.5vw, 2.15rem); margin-top: 0.5rem; color: #ffffff;"></h2>
          </div>
          <button type="button" class="modal-close" id="hwt-modal-close" aria-label="Close dialog">&times;</button>
        </div>
        <div class="modal-body" id="hwt-modal-body"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const closeBtn = backdrop.querySelector('#hwt-modal-close');
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
        closeModal();
      }
    });

    return backdrop;
  }

  function openModal({ kicker, title, bodyHtml }) {
    lastFocusedEl = document.activeElement;
    const backdrop = ensureModalRoot();
    backdrop.querySelector('#hwt-modal-kicker').textContent = kicker || '';
    backdrop.querySelector('#hwt-modal-title').textContent = title || '';
    backdrop.querySelector('#hwt-modal-body').innerHTML = bodyHtml || '';
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    backdrop.querySelector('#hwt-modal-close').focus();
  }

  function closeModal() {
    const backdrop = document.getElementById('hwt-modal');
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  /* ------------------------------------------------------------------------
     Modal Content Builders (Matters, Attorneys, Insights, Legal Notices)
     ------------------------------------------------------------------------ */
  function showMatterBrief(matterId) {
    const m = (DATA.matters || []).find((item) => item.id === matterId);
    if (!m) return;

    const detailsList = m.details.map((d) => `<li>${escapeHtml(d)}</li>`).join('');
    openModal({
      kicker: `${m.category} · ${m.year}`,
      title: m.title,
      bodyHtml: `
        <div class="modal-meta-grid">
          <div>
            <div class="modal-meta-label">Industry Sector</div>
            <div class="modal-meta-value">${escapeHtml(m.sector)}</div>
          </div>
          <div>
            <div class="modal-meta-label">Matter Scale</div>
            <div class="modal-meta-value">${escapeHtml(m.value)}</div>
          </div>
          <div>
            <div class="modal-meta-label">Resolution</div>
            <div class="modal-meta-value">${escapeHtml(m.outcome)}</div>
          </div>
        </div>
        <div class="modal-prose">
          <p><strong>Lead Counsel:</strong> ${escapeHtml(m.lead)} (${escapeHtml(m.office)})</p>
          <h4>Matter Summary</h4>
          <p>${escapeHtml(m.summary)}</p>
          <h4>Key Advocacy &amp; Strategic Execution</h4>
          <ul>${detailsList}</ul>
          <p class="form-hint" style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-light);">
            Prior results do not guarantee a similar outcome. Case summaries reflect representative matters handled by Hargrave, Ward &amp; Thorne LLP.
          </p>
        </div>
      `
    });
  }

  function showAttorneyDossier(attorneyId) {
    const a = (DATA.attorneys || []).find((item) => item.id === attorneyId);
    if (!a) return;

    const highlightsList = (a.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('');
    openModal({
      kicker: `${a.office} · ${a.practice}`,
      title: a.name,
      bodyHtml: `
        <div class="modal-meta-grid">
          <div>
            <div class="modal-meta-label">Position</div>
            <div class="modal-meta-value">${escapeHtml(a.role)}</div>
          </div>
          <div>
            <div class="modal-meta-label">Direct Desk</div>
            <div class="modal-meta-value">${escapeHtml(a.phone)}</div>
          </div>
          <div>
            <div class="modal-meta-label">Electronic Mail</div>
            <div class="modal-meta-value"><a href="mailto:${escapeHtml(a.email)}" style="color: var(--accent-brass-dark);">${escapeHtml(a.email)}</a></div>
          </div>
        </div>
        <div class="modal-prose">
          <p>${escapeHtml(a.bio)}</p>
          <h4>Selected Experience &amp; Recognition</h4>
          <ul>${highlightsList}</ul>
          <h4>Education &amp; Judicial Clerkships</h4>
          <p>${escapeHtml(a.education)}<br><strong>Clerkship:</strong> ${escapeHtml(a.clerkship)}</p>
          <h4>Bar &amp; Court Admissions</h4>
          <p>${escapeHtml(a.admissions)}</p>
          <div style="margin-top: 1.5rem;">
            <a href="contact.html?counsel=${encodeURIComponent(a.name)}" class="btn btn--dark btn--sm">Request Consultation with ${escapeHtml(a.name.split(' ')[0])} ${escapeHtml(a.name.split(' ').slice(-1)[0])}</a>
          </div>
        </div>
      `
    });
  }

  function showInsightArticle(insightId) {
    const post = (DATA.insights || []).find((item) => item.id === insightId);
    if (!post) return;

    const paragraphs = (post.body || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    openModal({
      kicker: `${post.category} · ${post.date}`,
      title: post.title,
      bodyHtml: `
        <div class="modal-meta-grid">
          <div>
            <div class="modal-meta-label">Author(s)</div>
            <div class="modal-meta-value">${escapeHtml(post.author)}</div>
          </div>
          <div>
            <div class="modal-meta-label">Practice Desk</div>
            <div class="modal-meta-value">${escapeHtml(post.authorRole)}</div>
          </div>
          <div>
            <div class="modal-meta-label">Reading Time</div>
            <div class="modal-meta-value">${escapeHtml(post.readTime)}</div>
          </div>
        </div>
        <div class="modal-prose">
          ${paragraphs}
          <p class="form-hint" style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-light);">
            This briefing is published for informational purposes only and does not constitute legal advice or establish an attorney-client relationship.
          </p>
        </div>
      `
    });
  }

  function showLegalNotice(type) {
    const notices = {
      disclaimer: {
        kicker: 'Institutional Governance',
        title: 'Attorney Advertising & Legal Disclaimer',
        html: `
          <div class="modal-prose">
            <p>The materials appearing on this website are provided by Hargrave, Ward &amp; Thorne LLP for informational purposes only and do not constitute legal advice. Transmission or receipt of information from this website does not create an attorney-client relationship.</p>
            <p>Prior results referenced on this site do not guarantee a similar outcome in any future matter. Every litigation, regulatory inquiry, and corporate transaction depends on its unique factual and jurisdictional posture.</p>
            <p>In accordance with applicable rules of professional conduct in New York, Illinois, and the District of Columbia, portions of this website may constitute Attorney Advertising.</p>
          </div>
        `
      },
      privacy: {
        kicker: 'Data Stewardship',
        title: 'Privacy & Confidentiality Notice',
        html: `
          <div class="modal-prose">
            <p>Hargrave, Ward &amp; Thorne LLP respects the privacy of visitors and prospective clients. Information submitted via our online consultation intake desk is used solely to perform preliminary conflict-of-interest checks and route your inquiry to an appropriate partner.</p>
            <p>Please do not transmit confidential, proprietary, or privileged material through online forms until our conflicts department has cleared your matter and a formal engagement letter has been executed.</p>
          </div>
        `
      }
    };

    const notice = notices[type];
    if (!notice) return;
    openModal({
      kicker: notice.kicker,
      title: notice.title,
      bodyHtml: notice.html
    });
  }

  /* Global Click Delegation for Modals */
  function initGlobalTriggers() {
    document.addEventListener('click', (e) => {
      const matterBtn = e.target.closest('[data-matter-id]');
      if (matterBtn) {
        e.preventDefault();
        showMatterBrief(matterBtn.getAttribute('data-matter-id'));
        return;
      }

      const attorneyBtn = e.target.closest('[data-attorney-id]');
      if (attorneyBtn) {
        e.preventDefault();
        showAttorneyDossier(attorneyBtn.getAttribute('data-attorney-id'));
        return;
      }

      const insightBtn = e.target.closest('[data-insight-id]');
      if (insightBtn) {
        e.preventDefault();
        showInsightArticle(insightBtn.getAttribute('data-insight-id'));
        return;
      }

      const noticeBtn = e.target.closest('[data-legal-notice]');
      if (noticeBtn) {
        e.preventDefault();
        showLegalNotice(noticeBtn.getAttribute('data-legal-notice'));
      }
    });
  }

  /* ------------------------------------------------------------------------
     Page-Specific Interactive Controllers
     ------------------------------------------------------------------------ */
  function initAttorneysDirectory() {
    const partnersContainer = document.getElementById('attorneys-featured-grid');
    const counselContainer = document.getElementById('attorneys-counsel-list');
    const emptyState = document.getElementById('attorneys-empty');
    if (!partnersContainer || !counselContainer) return;

    const officePills = document.querySelectorAll('[data-office-filter]');
    const practiceSelect = document.getElementById('attorney-practice-filter');
    const searchInput = document.getElementById('attorney-search');

    let activeOffice = 'All';

    function render() {
      const practiceVal = practiceSelect ? practiceSelect.value : 'All';
      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();

      const filtered = (DATA.attorneys || []).filter((a) => {
        const matchOffice = activeOffice === 'All' || a.office === activeOffice;
        const matchPractice = practiceVal === 'All' || a.practice === practiceVal;
        const matchQuery =
          !query ||
          a.name.toLowerCase().includes(query) ||
          a.role.toLowerCase().includes(query) ||
          a.practice.toLowerCase().includes(query) ||
          a.education.toLowerCase().includes(query);
        return matchOffice && matchPractice && matchQuery;
      });

      const featured = filtered.filter((a) => a.portrait);
      const directory = filtered.filter((a) => !a.portrait);

      partnersContainer.className = featured.length <= 2 ? 'managing-grid' : 'partners-grid';
      partnersContainer.innerHTML = featured
        .map(
          (a) => `
          <article class="managing-card">
            <div class="partner-card__media">
              <img src="${escapeHtml(a.portrait)}" alt="${escapeHtml(a.name)}, ${escapeHtml(a.role)}">
              <span class="partner-card__office">${escapeHtml(a.office)}</span>
            </div>
            <div class="partner-card__body">
              <h3 class="partner-card__name">${escapeHtml(a.name)}</h3>
              <p class="partner-card__role">${escapeHtml(a.role)}</p>
              <p class="partner-card__focus">${escapeHtml(a.bio)}</p>
              <div class="partner-card__action">
                <span class="form-hint">${escapeHtml(a.phone)}</span>
                <button type="button" class="link-btn link-btn--dark" data-attorney-id="${escapeHtml(a.id)}">View Dossier →</button>
              </div>
            </div>
          </article>
        `
        )
        .join('');

      counselContainer.innerHTML = directory
        .map(
          (a) => `
          <div class="counsel-row">
            <div>
              <div class="counsel-row__name">${escapeHtml(a.name)}</div>
              <div class="counsel-row__title">${escapeHtml(a.role)}</div>
            </div>
            <div class="counsel-row__meta">${escapeHtml(a.practice)}</div>
            <div class="counsel-row__meta">${escapeHtml(a.office)}</div>
            <div class="counsel-row__meta">${escapeHtml(a.education.split('·')[0].trim())}</div>
            <div>
              <button type="button" class="link-btn link-btn--dark" data-attorney-id="${escapeHtml(a.id)}">View Dossier →</button>
            </div>
          </div>
        `
        )
        .join('');

      partnersContainer.style.display = featured.length ? 'grid' : 'none';
      counselContainer.style.display = directory.length ? 'block' : 'none';
      if (emptyState) {
        emptyState.style.display = filtered.length ? 'none' : 'block';
      }
    }

    officePills.forEach((btn) => {
      btn.addEventListener('click', () => {
        officePills.forEach((p) => p.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeOffice = btn.getAttribute('data-office-filter');
        render();
      });
    });

    if (practiceSelect) practiceSelect.addEventListener('change', render);
    if (searchInput) searchInput.addEventListener('input', render);

    render();
  }

  function initMattersArchive() {
    const grid = document.getElementById('matters-archive-grid');
    if (!grid) return;

    const categoryPills = document.querySelectorAll('[data-matter-filter]');
    const emptyState = document.getElementById('matters-empty');
    let activeCategory = 'All';

    function render() {
      const items = (DATA.matters || []).filter(
        (m) => activeCategory === 'All' || m.category === activeCategory
      );

      grid.innerHTML = items
        .map(
          (m) => `
          <article class="matter-card matter-card--light">
            <div>
              <div class="matter-card__top">
                <span class="badge badge--light">${escapeHtml(m.category)}</span>
                <span class="matter-card__value">${escapeHtml(m.value)}</span>
              </div>
              <h3 class="matter-card__title">${escapeHtml(m.title)}</h3>
              <p class="matter-card__summary">${escapeHtml(m.summary)}</p>
            </div>
            <div class="matter-card__footer">
              <span class="matter-card__outcome">${escapeHtml(m.outcome)}</span>
              <button type="button" class="link-btn link-btn--dark" data-matter-id="${escapeHtml(m.id)}">Read Brief →</button>
            </div>
          </article>
        `
        )
        .join('');

      if (emptyState) emptyState.style.display = items.length ? 'none' : 'block';
    }

    categoryPills.forEach((btn) => {
      btn.addEventListener('click', () => {
        categoryPills.forEach((p) => p.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeCategory = btn.getAttribute('data-matter-filter');
        render();
      });
    });

    render();
  }

  function initInsightsArchive() {
    const grid = document.getElementById('insights-archive-grid');
    if (!grid) return;

    const pills = document.querySelectorAll('[data-insight-filter]');
    let activeCategory = 'All';

    function render() {
      const items = (DATA.insights || []).filter(
        (p) => activeCategory === 'All' || p.category === activeCategory
      );

      grid.innerHTML = items
        .map(
          (p) => `
          <article class="insight-card">
            <div>
              <div class="insight-card__meta">
                <span>${escapeHtml(p.category)}</span>
                <span>${escapeHtml(p.date)}</span>
              </div>
              <h3 class="insight-card__title">${escapeHtml(p.title)}</h3>
              <p class="insight-card__excerpt">${escapeHtml(p.excerpt)}</p>
            </div>
            <div class="insight-card__footer">
              <span class="insight-card__author">${escapeHtml(p.author)} · ${escapeHtml(p.readTime)}</span>
              <button type="button" class="link-btn link-btn--dark" data-insight-id="${escapeHtml(p.id)}">Read Memorandum →</button>
            </div>
          </article>
        `
        )
        .join('');
    }

    pills.forEach((btn) => {
      btn.addEventListener('click', () => {
        pills.forEach((p) => p.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeCategory = btn.getAttribute('data-insight-filter');
        render();
      });
    });

    render();
  }

  function initContactForm() {
    const form = document.getElementById('consultation-form');
    const confirmation = document.getElementById('consultation-confirmation');
    if (!form || !confirmation) return;

    const params = new URLSearchParams(window.location.search);
    const preferredCounsel = params.get('counsel');
    const notesField = form.querySelector('#matter-summary');
    if (preferredCounsel && notesField && !notesField.value) {
      notesField.value = `Requested Counsel: ${preferredCounsel}\n`;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      const requiredIds = ['full-name', 'organization', 'work-email', 'practice-area', 'office-desk', 'matter-summary'];
      requiredIds.forEach((id) => {
        const input = document.getElementById(id);
        const wrapper = input ? input.closest('.form-field') : null;
        if (!input || !wrapper) return;

        let ok = input.value.trim().length > 0;
        if (id === 'work-email' && ok) {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        }

        wrapper.classList.toggle('has-error', !ok);
        if (!ok) isValid = false;
      });

      const ack = document.getElementById('disclaimer-ack');
      const ackWrapper = ack ? ack.closest('.form-field') : null;
      if (ack && ackWrapper) {
        const ok = ack.checked;
        ackWrapper.classList.toggle('has-error', !ok);
        if (!ok) isValid = false;
      }

      if (!isValid) return;

      const refNum = `HWT-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 899999)}`;
      const office = document.getElementById('office-desk').value;
      const practice = document.getElementById('practice-area').value;

      document.getElementById('confirm-ref').textContent = refNum;
      document.getElementById('confirm-routing').textContent = `${office} Desk · ${practice}`;

      form.style.display = 'none';
      confirmation.classList.add('is-visible');
      confirmation.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    const resetBtn = document.getElementById('new-inquiry-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        form.style.display = 'block';
        confirmation.classList.remove('is-visible');
      });
    }
  }

  /* Boot */
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initGlobalTriggers();
    initAttorneysDirectory();
    initMattersArchive();
    initInsightsArchive();
    initContactForm();
  });
})();
