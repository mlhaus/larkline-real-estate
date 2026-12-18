/* Larkline Real Estate · Prototype v1
   Small helpers: mobile menu, smart header, curtain footer, count-up numbers,
   rotating reviews, scroller arrows, homes filters and pages, journal search and the three-step
   valuation form. Nothing is sent anywhere in this prototype. */

(function () {
  var slice = function (list) { return Array.prototype.slice.call(list); };

  /* Which agent covers which neighborhood */
  var areaAgents = {
    'West Loop': 'Daniel Reyes', 'Printers Row': 'Daniel Reyes', 'The Loop': 'Daniel Reyes',
    'Lakeview': 'Priya Nair', 'Gold Coast': 'Priya Nair', 'Old Town': 'Priya Nair',
    'Streeterville': 'Marcus Bell', 'Lakeshore East': 'Marcus Bell', 'Bronzeville': 'Marcus Bell',
    'Lincoln Park': 'Sofia Lindqvist', 'River North': 'Sofia Lindqvist', 'Logan Square': 'Sofia Lindqvist'
  };

  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      if (open) toggle.closest('.site-header').classList.remove('is-hidden');
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    window.matchMedia('(min-width: 1101px)').addEventListener('change', function () { setOpen(false); });
  }

  /* Smart header: hidden while scrolling down, back as soon as the visitor
     scrolls up. It always has its solid background (.is-tinted in the HTML). */
  var siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    var HIDE_AFTER = 100;  /* never hide within the first 100px of the page */
    var DOWN_TRAVEL = 10;  /* px of downward travel before it hides */
    var prevY = window.scrollY;  /* position on the previous frame, for direction */
    var turnY = prevY;           /* where the visitor last scrolled up, for travel */
    var headerTicking = false;

    var mustStay = function (y) {
      return y <= HIDE_AFTER ||
        (nav && nav.classList.contains('is-open')) ||
        siteHeader.querySelector(':focus-visible') !== null;
    };
    var updateHeader = function () {
      headerTicking = false;
      var y = Math.max(0, window.scrollY);
      var goingUp = y < prevY;
      prevY = y;
      if (mustStay(y) || goingUp) {
        siteHeader.classList.remove('is-hidden');
        turnY = y;
      } else if (y - turnY > DOWN_TRAVEL) {
        siteHeader.classList.add('is-hidden');
      }
    };
    window.addEventListener('scroll', function () {
      if (!headerTicking) { headerTicking = true; window.requestAnimationFrame(updateHeader); }
    }, { passive: true });

    /* Keyboard focus inside the header always brings it back */
    siteHeader.addEventListener('focusin', function () {
      siteHeader.classList.remove('is-hidden');
    });
    updateHeader();
  }

  /* Curtain footer: the page content lifts off and uncovers a fixed footer.
     Only when the footer fits on the screen below the sticky header, so no
     link can end up out of reach. Without JavaScript it stays static. */
  var root = document.documentElement;
  var footer = document.querySelector('.site-footer');
  var header = document.querySelector('.site-header');
  if (footer && 'ResizeObserver' in window) {
    var footerHeight = 0;
    var ticking = false;

    var updateReveal = function () {
      ticking = false;
      if (!root.classList.contains('has-curtain')) return;
      var start = root.scrollHeight - window.innerHeight - footerHeight;
      /* The +1 absorbs sub-pixel scroll positions, so the end of the page reads as fully uncovered */
      var reveal = Math.min(1, Math.max(0, (window.scrollY + 1 - start) / footerHeight));
      if (footer.contains(document.activeElement)) reveal = 1;
      root.style.setProperty('--reveal', reveal.toFixed(3));
    };
    var requestReveal = function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateReveal); }
    };
    var measure = function () {
      footerHeight = footer.offsetHeight;
      var room = window.innerHeight - (header ? header.offsetHeight : 0);
      var fits = footerHeight > 0 && footerHeight <= room;
      root.classList.toggle('has-curtain', fits);
      root.style.setProperty('--footer-height', fits ? footerHeight + 'px' : '0px');
      if (!fits) root.style.removeProperty('--reveal');
      requestReveal();
    };

    new ResizeObserver(measure).observe(footer);
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    window.addEventListener('scroll', requestReveal, { passive: true });

    /* Tabbing into the footer scrolls to the end, so the focused link is
       never covered by the page content. */
    footer.addEventListener('focusin', function () {
      if (!root.classList.contains('has-curtain')) return;
      window.scrollTo({ top: root.scrollHeight, behavior: 'instant' });
      requestReveal();
    });
    footer.addEventListener('focusout', requestReveal);
    measure();
  }

  /* Count-up numbers in the stats. The final numbers are in the HTML, so
     they show as they are without JavaScript or with reduced motion.
     Screen readers get the final number from a hidden copy. */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (counters.length && !calm && 'IntersectionObserver' in window) {
    var COUNT_TIME = 1600; /* ms */
    var countUp = function (el) {
      var target = parseInt(el.dataset.count, 10);
      var startTime = null;
      var tick = function (now) {
        if (startTime === null) startTime = now;
        var t = Math.min(1, (now - startTime) / COUNT_TIME);
        var eased = 1 - Math.pow(1 - t, 3); /* ease out: fast start, gentle landing */
        el.textContent = String(Math.round(eased * target));
        if (t < 1) window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    };
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countObserver.unobserve(entry.target);
        countUp(entry.target);
      });
    }, { threshold: 0.6, rootMargin: '0px 0px -10% 0px' });
    counters.forEach(function (el) {
      el.textContent = '0';
      countObserver.observe(el);
    });
  }

  /* Rotating reviews: a new one every 7 seconds. Rotation waits while the mouse
     or the keyboard focus is on it, and stops for good with the pause button or
     the arrows. It doesn't start by itself with reduced motion. */
  var quotes = document.getElementById('quotes');
  if (quotes) {
    var QUOTE_TIME = 7000; /* ms */
    var slides = slice(quotes.querySelectorAll('.quote-slide'));
    var quotesTrack = document.getElementById('quotes-track');
    var quotesCount = document.getElementById('quotes-count');
    var quotesToggle = document.getElementById('quotes-toggle');
    var quoteIndex = 0;
    var quotesPlaying = false;

    var showQuote = function (index) {
      quoteIndex = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) { slide.classList.toggle('is-current', i === quoteIndex); });
      quotesCount.textContent = (quoteIndex + 1) + ' of ' + slides.length;
    };
    var playQuotes = function (playing) {
      quotesPlaying = playing;
      quotesToggle.setAttribute('aria-label', playing ? 'Pause the rotating reviews' : 'Play the rotating reviews');
      quotesToggle.querySelector('use').setAttribute('href', playing ? '#i-pause' : '#i-play');
      /* Screen readers hear a new review only when the visitor asked for it */
      quotesTrack.setAttribute('aria-live', playing ? 'off' : 'polite');
    };

    quotesToggle.addEventListener('click', function () { playQuotes(!quotesPlaying); });
    quotes.querySelectorAll('[data-quote]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        playQuotes(false);
        showQuote(quoteIndex + Number(btn.dataset.quote));
      });
    });

    quotes.classList.add('is-rotating');
    document.getElementById('quotes-bar').hidden = false;
    showQuote(0);
    playQuotes(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    window.setInterval(function () {
      var busy = document.hidden || quotes.matches(':hover') || quotes.querySelector(':focus-visible');
      if (quotesPlaying && !busy) showQuote(quoteIndex + 1);
    }, QUOTE_TIME);
  }

  /* Neighborhood scroller arrows */
  document.querySelectorAll('[data-scroll]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var track = document.getElementById(btn.getAttribute('aria-controls'));
      var card = track && track.firstElementChild;
      if (!card) return;
      var step = card.getBoundingClientRect().width + 20;
      track.scrollBy({ left: btn.dataset.scroll === 'next' ? step : -step, behavior: 'smooth' });
    });
  });

  /* Homes archive: search, filters, sorting, pages and grid or list view.
     Filters can be set from the address, for example homes.html?area=Lincoln%20Park */
  var homesForm = document.getElementById('homes-filter');
  if (homesForm) {
    var homesList = document.getElementById('homes-list');
    var homeItems = slice(homesList.children);
    var homesCount = document.getElementById('homes-count');
    var homesEmpty = document.getElementById('homes-empty');
    var homesEmptyText = document.getElementById('homes-empty-text');
    var fields = homesForm.elements;
    var filterNames = ['q', 'area', 'type', 'beds', 'price'];
    var homesPages = document.getElementById('homes-pages');
    var PER_PAGE = 6;
    /* Homes for sale first (0), then under contract (1), then sold (2) */
    var rank = function (item) { return Number(item.dataset.rank || 0); };

    var params = new URLSearchParams(window.location.search);
    filterNames.concat('sort').forEach(function (name) {
      if (params.has(name) && fields[name]) fields[name].value = params.get(name);
    });

    var pageButton = function (label, target, options) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'page-btn';
      btn.textContent = label;
      if (options.current) btn.setAttribute('aria-current', 'page');
      if (options.name) btn.setAttribute('aria-label', options.name);
      btn.disabled = Boolean(options.disabled);
      btn.addEventListener('click', function () {
        renderHomes(target);
        /* Back to the top of the list, also for keyboard and screen reader users */
        homesCount.focus({ preventScroll: true });
        homesCount.scrollIntoView({ block: 'start' });
      });
      homesPages.appendChild(btn);
    };

    var renderHomes = function (page) {
      var q = fields.q.value.trim().toLowerCase();
      var area = fields.area.value;
      var sort = fields.sort.value;
      homeItems.sort(function (a, b) {
        if (rank(a) !== rank(b)) return rank(a) - rank(b);
        if (sort === 'price-asc') return a.dataset.price - b.dataset.price;
        if (sort === 'price-desc') return b.dataset.price - a.dataset.price;
        return a.dataset.listed < b.dataset.listed ? 1 : -1;
      }).forEach(function (item) { homesList.appendChild(item); });

      var shown = homeItems.filter(function (item) {
        var d = item.dataset;
        return (!q || d.search.indexOf(q) > -1) &&
          (!area || d.area === area) &&
          (!fields.type.value || d.type === fields.type.value) &&
          (!fields.beds.value || Number(d.beds) >= Number(fields.beds.value)) &&
          (!fields.price.value || Number(d.price) <= Number(fields.price.value));
      });

      var pageCount = Math.max(1, Math.ceil(shown.length / PER_PAGE));
      page = Math.min(Math.max(1, page || 1), pageCount);
      var first = (page - 1) * PER_PAGE;
      var visible = shown.slice(first, first + PER_PAGE);
      homeItems.forEach(function (item) { item.hidden = visible.indexOf(item) === -1; });

      homesPages.textContent = '';
      homesPages.hidden = pageCount === 1;
      if (pageCount > 1) {
        pageButton('Previous', page - 1, { disabled: page === 1 });
        for (var n = 1; n <= pageCount; n++) pageButton(String(n), n, { current: n === page, name: 'Page ' + n });
        pageButton('Next', page + 1, { disabled: page === pageCount });
      }

      homesCount.textContent = pageCount > 1
        ? 'Showing ' + (first + 1) + ' to ' + (first + visible.length) + ' of ' + shown.length + ' homes'
        : shown.length === 1 ? '1 home' : shown.length + ' homes';
      homesEmpty.hidden = shown.length > 0;
      if (!shown.length) {
        homesEmptyText.textContent = area && areaAgents[area]
          ? 'There are no homes in ' + area + ' that match right now. ' + areaAgents[area] + ' covers ' + area + ' and often hears about homes before they are listed.'
          : 'Try fewer filters, or ask the agent for your neighborhood about homes coming up soon.';
      }

      /* Keep the address in step, so a filtered list can be shared */
      var out = new URLSearchParams();
      filterNames.forEach(function (name) { if (fields[name].value) out.set(name, fields[name].value); });
      if (sort !== 'newest') out.set('sort', sort);
      if (page > 1) out.set('page', page);
      var query = out.toString();
      window.history.replaceState(null, '', query ? '?' + query : window.location.pathname);
    };
    /* A changed filter or sort order always starts again on page 1 */
    var applyFilters = function () { renderHomes(1); };

    homesForm.addEventListener('input', applyFilters);
    homesForm.addEventListener('change', applyFilters);
    homesForm.addEventListener('submit', function (e) { e.preventDefault(); applyFilters(); });
    homesForm.addEventListener('reset', function () { window.setTimeout(applyFilters); });
    /* The sort menu sits outside the form element, so its events don't bubble to the form */
    fields.sort.addEventListener('change', applyFilters);

    var viewButtons = slice(document.querySelectorAll('[data-view]'));
    viewButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        homesList.classList.toggle('is-list', btn.dataset.view === 'list');
        viewButtons.forEach(function (other) { other.setAttribute('aria-pressed', String(other === btn)); });
      });
    });
    renderHomes(parseInt(params.get('page'), 10));
  }

  /* Journal search */
  var postSearch = document.getElementById('post-search');
  if (postSearch) {
    var posts = slice(document.querySelectorAll('[data-post]'));
    var postCount = document.getElementById('post-count');
    var postEmpty = document.getElementById('post-empty');
    var searchPosts = function () {
      var q = postSearch.value.trim().toLowerCase();
      var shown = posts.filter(function (post) {
        var match = !q || post.dataset.search.indexOf(q) > -1;
        post.hidden = !match;
        return match;
      }).length;
      postCount.textContent = shown === 1 ? '1 post' : shown + ' posts';
      postEmpty.hidden = shown > 0;
    };
    postSearch.addEventListener('input', searchPosts);
    document.getElementById('post-search-form').addEventListener('submit', function (e) { e.preventDefault(); searchPosts(); });
  }

  /* Valuation form */
  var form = document.getElementById('valuation-form');
  if (!form) return;

  var steps = Array.prototype.slice.call(form.querySelectorAll('.form-step'));
  var progress = Array.prototype.slice.call(document.querySelectorAll('.progress-step'));
  var confirm = document.getElementById('valuation-confirm');
  var current = 0;

  function show(index, focus) {
    steps.forEach(function (step, i) { step.hidden = i !== index; });
    progress.forEach(function (item, i) {
      item.classList.toggle('is-active', i === index);
      item.classList.toggle('is-done', i < index);
      if (i === index) item.setAttribute('aria-current', 'step'); else item.removeAttribute('aria-current');
    });
    current = index;
    if (focus === false) return;
    var first = steps[index].querySelector('input, select');
    if (first) first.focus({ preventScroll: true });
  }

  function message(field) {
    if (field.validity.valueMissing) return field.dataset.required || 'Please fill in this field.';
    if (field.validity.typeMismatch) return field.dataset.invalid || 'Please check this field.';
    if (field.validity.rangeUnderflow || field.validity.badInput) return 'Please enter a number.';
    return '';
  }

  function validate(step) {
    var ok = true;
    step.querySelectorAll('input, select').forEach(function (field) {
      var error = document.getElementById(field.id + '-error');
      var text = field.checkValidity() ? '' : message(field);
      field.setAttribute('aria-invalid', text ? 'true' : 'false');
      if (error) error.textContent = text;
      if (text && ok) { ok = false; field.focus(); }
    });
    return ok;
  }

  form.addEventListener('input', function (e) {
    var field = e.target;
    if (field.getAttribute('aria-invalid') === 'true' && field.checkValidity()) {
      field.setAttribute('aria-invalid', 'false');
      var error = document.getElementById(field.id + '-error');
      if (error) error.textContent = '';
    }
  });

  form.querySelectorAll('[data-next]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (validate(steps[current])) show(current + 1);
    });
  });
  form.querySelectorAll('[data-back]').forEach(function (btn) {
    btn.addEventListener('click', function () { show(current - 1); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(steps[current])) return;
    var submit = form.querySelector('[type="submit"]');
    if (submit.disabled) return;
    submit.disabled = true;
    submit.textContent = 'Sending your request…';

    var name = form.elements.name.value.trim().split(' ')[0];
    var area = form.elements.neighborhood.value;
    var agent = areaAgents[area];

    setTimeout(function () {
      document.getElementById('confirm-name').textContent = name;
      document.getElementById('confirm-agent').textContent = agent
        ? agent + ', who covers ' + area + ', will contact you to plan a visit to your home.'
        : 'Claire will match you with the agent who knows your area, who will then contact you to plan a visit.';
      form.hidden = true;
      document.querySelector('.progress').hidden = true;
      confirm.hidden = false;
      confirm.focus();
    }, 900);
  });

  show(0, false);
})();
