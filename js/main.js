/* Larkline Real Estate · Prototype v1
   Small helpers: mobile menu, neighborhood scroller arrows and the
   three-step valuation form. Nothing is sent anywhere in this prototype. */

(function () {
  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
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
    window.matchMedia('(min-width: 901px)').addEventListener('change', function () { setOpen(false); });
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

  /* Valuation form */
  var form = document.getElementById('valuation-form');
  if (!form) return;

  var steps = Array.prototype.slice.call(form.querySelectorAll('.form-step'));
  var progress = Array.prototype.slice.call(document.querySelectorAll('.progress-step'));
  var confirm = document.getElementById('valuation-confirm');
  var current = 0;

  var agents = {
    'West Loop': 'Daniel Reyes', 'Printers Row': 'Daniel Reyes', 'The Loop': 'Daniel Reyes',
    'Lakeview': 'Priya Nair', 'Gold Coast': 'Priya Nair', 'Old Town': 'Priya Nair',
    'Streeterville': 'Marcus Bell', 'Lakeshore East': 'Marcus Bell', 'Bronzeville': 'Marcus Bell',
    'Lincoln Park': 'Sofia Lindqvist', 'River North': 'Sofia Lindqvist', 'Logan Square': 'Sofia Lindqvist'
  };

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
    var agent = agents[area];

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
