(() => {
  'use strict';

  const analyticsId = 'G-E180CSG8CC';
  const consentKey = 'adv-cookie-consent-v1';
  let analyticsAllowed = false;

  function track(eventName, details){
    if (analyticsAllowed && typeof window.gtag === 'function') {
      window.gtag('event', eventName, details);
    }
  }

  function readConsent(){
    try {
      return window.localStorage.getItem(consentKey);
    } catch (error) {
      return null;
    }
  }

  function saveConsent(value){
    try {
      window.localStorage.setItem(consentKey, value);
    } catch (error) {
      // Preferința rămâne valabilă pentru pagina curentă dacă stocarea este blocată.
    }
  }

  function loadAnalytics(){
    if (document.querySelector('script[data-adv-analytics]')) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', analyticsId, { anonymize_ip: true });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analyticsId)}`;
    script.dataset.advAnalytics = 'true';
    document.head.appendChild(script);
  }

  function setupCookieConsent(){
    const banner = document.createElement('section');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-labelledby', 'cookie-title');
    banner.innerHTML = `
      <h2 id="cookie-title">Preferințe pentru statistici</h2>
      <p>Site-ul folosește Google Analytics numai dacă accepți. Cookie-urile necesare funcționării preferinței nu pot fi dezactivate. Poți afla mai multe în <a href="/politica-confidentialitate.html#cookie-uri">politica de confidențialitate</a>.</p>
      <div class="cookie-actions">
        <button class="cookie-accept" type="button" data-cookie-choice="accepted">Accept statisticile</button>
        <button class="cookie-reject" type="button" data-cookie-choice="rejected">Continuă fără statistici</button>
      </div>`;
    document.body.appendChild(banner);

    const settings = document.querySelector('[data-cookie-settings]') || document.createElement('button');
    settings.className = 'cookie-settings';
    settings.type = 'button';
    settings.textContent = 'Setări cookie';
    settings.setAttribute('aria-label', 'Modifică preferințele pentru cookie-uri');
    if (!settings.isConnected) document.body.appendChild(settings);
    let openedFromSettings = false;

    const applyChoice = (choice) => {
      saveConsent(choice);
      analyticsAllowed = choice === 'accepted';
      banner.hidden = true;
      settings.hidden = false;
      if (analyticsAllowed) loadAnalytics();
      else if (document.querySelector('script[data-adv-analytics]')) {
        // Scriptul GA deja încărcat nu poate fi descărcat în siguranță; reîncărcarea
        // oprește colectarea imediat ce preferința de refuz este salvată.
        window.location.reload();
      }
      if (openedFromSettings) {
        settings.focus({ preventScroll: true });
        openedFromSettings = false;
      }
    };

    banner.addEventListener('click', (event) => {
      const button = event.target.closest('[data-cookie-choice]');
      if (button) applyChoice(button.dataset.cookieChoice);
    });
    settings.addEventListener('click', () => {
      openedFromSettings = true;
      banner.hidden = false;
      settings.hidden = true;
      banner.querySelector('button').focus();
    });

    const consent = readConsent();
    if (consent === 'accepted') {
      banner.hidden = true;
      analyticsAllowed = true;
      loadAnalytics();
    } else if (consent === 'rejected') {
      banner.hidden = true;
    } else {
      settings.hidden = true;
    }
  }

  function setupRoleDisclosure(){
    if (document.querySelector('.role-disclosure')) return;
    const disclosure = document.createElement('aside');
    disclosure.className = 'role-disclosure';
    disclosure.setAttribute('aria-label', 'Clarificare privind rolul site-ului');
    disclosure.innerHTML = '<div class="container"><strong>Clarificare:</strong> AgentulDeVacante.ro este site-ul personal de prezentare și promovare al lui Stoica Robert și <strong>nu este agenție de turism</strong>. Pachetele turistice sunt oferite și contractate prin <a href="https://www.destine-holidays.ro/" target="_blank" rel="noopener">Destine Holidays</a>, iar agenția organizatoare este indicată în oferta și contractul transmise clientului. <a href="/despre-mine.html">Detalii despre rolul meu →</a></div>';
    const footer = document.querySelector('footer');
    const dock = document.querySelector('.social-dock');
    if (footer) footer.parentNode.insertBefore(disclosure, footer);
    else if (dock) dock.parentNode.insertBefore(disclosure, dock);
    else document.body.appendChild(disclosure);
  }

  function setupMenu(){
    const button = document.querySelector('[data-menu-toggle]');
    const menu = document.querySelector('[data-mobile-nav]');
    const dock = document.querySelector('.social-dock');
    if (!button || !menu) return;
    const closeMenu = (returnFocus = false) => {
      menu.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', 'Deschide meniul');
      button.textContent = '☰';
      if (dock) dock.style.removeProperty('display');
      if (returnFocus) button.focus();
    };
    button.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Închide meniul' : 'Deschide meniul');
      button.textContent = open ? '✕' : '☰';
      if (dock) {
        if (open) dock.style.display = 'none';
        else dock.style.removeProperty('display');
      }
    });
    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('open')) closeMenu(true);
    });
    document.addEventListener('click', (event) => {
      if (menu.classList.contains('open') && !menu.contains(event.target) && !button.contains(event.target)) closeMenu();
    });
    const desktop = window.matchMedia('(min-width:1181px)');
    const onDesktopChange = (event) => {
      if (event.matches) closeMenu();
    };
    if (desktop.addEventListener) desktop.addEventListener('change', onDesktopChange);
    else if (desktop.addListener) desktop.addListener(onDesktopChange);
  }

  function setupOfferDetails(){
    const details = document.querySelector('details#cerere-oferta');
    if (!details) return;
    const openFromHash = () => {
      if (location.hash === '#cerere-oferta') details.open = true;
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (link && link.hash === '#cerere-oferta' && link.origin === location.origin) details.open = true;
    });
  }

  function showToast(message){
    let toast = document.querySelector('.toast');
    if (!toast){
      toast = document.createElement('div');
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(window.__advToastTimer);
    window.__advToastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function setupLeadForm(){
    const form = document.querySelector('[data-lead-form]');
    if (!form) return;
    let whatsappDraftUrl = '';
    let formStarted = false;
    let lastFormErrorAt = 0;
    form.addEventListener('invalid', () => {
      const now = Date.now();
      if (now - lastFormErrorAt < 1000) return;
      lastFormErrorAt = now;
      track('form_error', { form_name: 'cerere_vacanta', page_location: location.href });
    }, true);
    form.addEventListener('input', () => {
      if (formStarted) return;
      formStarted = true;
      track('form_start', { form_name: 'cerere_vacanta', page_location: location.href });
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) {
        track('form_error', { form_name: 'cerere_vacanta', page_location: location.href });
        return;
      }
      const data = new FormData(form);
      const lines = [
        'Bună ziua! Doresc o ofertă de vacanță.',
        '',
        `Destinație: ${data.get('destinatie') || 'flexibil'}`,
        `Plecare din: ${data.get('plecare') || 'flexibil'}`,
        `Perioadă: ${data.get('perioada') || 'flexibilă'}`,
        `Durată: ${data.get('durata') || 'flexibilă'}`,
        `Adulți: ${data.get('adulti') || '2'}`,
        `Copii: ${data.get('copii') || '0'}`,
        data.get('varste_copii') ? `Vârsta copiilor: ${data.get('varste_copii')}` : '',
        `Buget total: ${data.get('buget') || 'de stabilit'}`,
        `Masă preferată: ${data.get('masa') || 'oricare'}`,
        data.get('detalii') ? `Alte detalii: ${data.get('detalii')}` : ''
      ].filter(Boolean);
      const url = `https://wa.me/40774171971?text=${encodeURIComponent(lines.join('\n'))}`;
      whatsappDraftUrl = url;
      // Păstrăm deschiderea în gestul utilizatorului, inclusiv în Safari pe iPhone.
      window.open(url, '_blank', 'noopener');
      let retry = form.querySelector('[data-whatsapp-retry]');
      if (!retry) {
        const paragraph = document.createElement('p');
        paragraph.className = 'whatsapp-retry';
        retry = document.createElement('button');
        retry.dataset.whatsappRetry = 'true';
        retry.type = 'button';
        retry.textContent = 'Deschide cererea în WhatsApp';
        // Păstrăm mesajul în memorie, în afara linkurilor urmărite de Analytics.
        retry.addEventListener('click', () => {
          window.location.assign(whatsappDraftUrl);
        });
        paragraph.appendChild(retry);
        form.appendChild(paragraph);
      }
      track('whatsapp_open', { method: 'whatsapp_form', page_location: location.href });
      showToast('Apasă Trimite în WhatsApp. Dacă nu s-a deschis, folosește butonul de sub formular.');
    });
  }

  function setupAccessibleFaqs(){
    document.querySelectorAll('.inner-v4 .faq-item').forEach((item, index) => {
      const button = item.querySelector('button.faq-q');
      const answer = item.querySelector('.faq-a');
      if (!button || !answer) return;
      item.removeAttribute('onclick');
      button.type = 'button';
      if (!answer.id) answer.id = `faq-answer-${index + 1}`;
      button.setAttribute('aria-controls', answer.id);
      const setOpen = (open) => {
        item.classList.toggle('open', open);
        button.setAttribute('aria-expanded', String(open));
        answer.hidden = !open;
      };
      setOpen(item.classList.contains('open'));
      button.addEventListener('click', () => setOpen(!item.classList.contains('open')));
    });
  }

  function setupTracking(){
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      if (link.hasAttribute('data-affiliate-search')) track('vacation_search_open', { partner: 'destine_holidays', placement: link.dataset.affiliateSearch, page_location: location.href });
      else if (href.includes('wa.me/')) track('whatsapp_open', { method: 'link', page_location: location.href });
      else if (href.includes('whatsapp.com/channel')) track('whatsapp_channel_click', { page_location: location.href });
      else if (href.startsWith('tel:')) track('phone_click', { page_location: location.href });
      else if (href.startsWith('mailto:')) track('email_click', { page_location: location.href });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupRoleDisclosure();
    setupCookieConsent();
    setupMenu();
    setupOfferDetails();
    setupLeadForm();
    setupAccessibleFaqs();
    setupTracking();
  });
})();
