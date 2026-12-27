// Mobile menu, FAQ (one open at a time), contact form and newsletter sign-up
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.menu-toggle').forEach(function (btn) {
    var menu = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
  });
  var items = document.querySelectorAll('.faq details');
  items.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) items.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });
  // Contact form: sends to a Google Form (answers are saved in its linked Google Sheet).
  // The Google Form address is in data-endpoint on the <form> in contact/index.html.
  var form = document.getElementById('contact-form');
  if (form) {
    var status = form.querySelector('.form-status');
    var thanks = document.querySelector('.form-thanks');
    var btn = form.querySelector('button[type=submit]');
    function say(msg) { status.textContent = msg; status.style.display = msg ? 'block' : 'none'; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var endpoint = form.getAttribute('data-endpoint');
      if (!endpoint) { say('Sorry, the form is not connected yet. Please try again soon.'); return; }
      var data = new URLSearchParams(new FormData(form));
      if (data.get('website')) { form.style.display = 'none'; if (thanks) thanks.style.display = 'flex'; return; } // spam trap
      data.delete('website');
      btn.disabled = true; btn.textContent = 'Sending…'; say('');
      // Google Forms doesn't allow reading its reply from another site, so a completed request counts as sent.
      fetch(endpoint, { method: 'POST', mode: 'no-cors', body: data })
        .then(function () {
          form.style.display = 'none';
          if (thanks) thanks.style.display = 'flex';
        })
        .catch(function () {
          say('Sorry, something went wrong and your message was not sent. Please try again in a moment.');
        })
        .then(function () { btn.disabled = false; btn.textContent = 'Send'; });
    });
  }
});

// Newsletter sign-up (footer): MailerLite embedded form, restyled in style.css.
function ml_webform_success_48970971() {
  document.querySelectorAll('.ml-subscribe-form-48970971').forEach(function (box) {
    box.querySelector('.row-form').style.display = 'none';
    box.querySelector('.row-success').style.display = 'flex';
  });
}
document.addEventListener('DOMContentLoaded', function () {
  var box = document.querySelector('.ml-subscribe-form-48970971');
  if (!box) return;
  var ml = document.createElement('script');
  ml.src = 'https://groot.mailerlite.com/js/w/webforms.min.js?v83147fa8ce2d95cb73ece7f28b469519';
  document.body.appendChild(ml);
  try { fetch('https://assets.mailerlite.com/jsonp/1984183/forms/205003947951261183/takel'); } catch (e) {}
});

// Blog share: Instagram has no web share link. On phones open the share sheet (which includes Instagram);
// elsewhere copy the article link and open Instagram so it can be pasted into a story or post.
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('.share-ig');
  if (!a) return;
  var url = a.getAttribute('data-url') || location.href;
  var title = a.getAttribute('data-title') || document.title;
  if (navigator.share && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    e.preventDefault();
    navigator.share({ title: title, url: url }).catch(function () {});
    return;
  }
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(function () {
      var label = a.textContent;
      a.textContent = 'Link copied';
      setTimeout(function () { a.textContent = label; }, 2500);
    }).catch(function () {});
  }
});

// Sticky header: the nav (and its mobile menu) stays at the top once you scroll.
document.addEventListener('DOMContentLoaded', function () {
  var nav = document.querySelector('.lp nav');
  if (!nav) return;
  var menu = nav.nextElementSibling && nav.nextElementSibling.classList.contains('mobile-menu') ? nav.nextElementSibling : null;
  var bar = document.createElement('div');
  bar.className = 'site-bar' + (nav.classList.contains('nav-dark') ? ' is-light' : '');
  var spacer = document.createElement('div');
  spacer.setAttribute('aria-hidden', 'true');
  spacer.style.display = 'none';
  nav.parentNode.insertBefore(spacer, nav);
  nav.parentNode.insertBefore(bar, nav);
  bar.appendChild(nav);
  if (menu) bar.appendChild(menu);
  function update() {
    var stuck = bar.classList.contains('is-stuck');
    var top = (stuck ? spacer : bar).getBoundingClientRect().top + window.scrollY;
    var limit = top + nav.offsetHeight;
    if (!stuck && window.scrollY > limit) {
      spacer.style.height = bar.offsetHeight + 'px';
      spacer.style.display = 'block';
      bar.classList.add('is-stuck');
    } else if (stuck && window.scrollY <= top) {
      bar.classList.remove('is-stuck');
      spacer.style.display = 'none';
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
});

// Free meditation banner: adds the email to MailerLite without leaving the page.
// The email with the audio is sent by an automation in MailerLite.
document.addEventListener('DOMContentLoaded', function () {
  var form = document.querySelector('.med-form');
  if (!form) return;
  var banner = form.closest('.med-banner');
  var status = banner.querySelector('.med-status');
  var btn = form.querySelector('button');
  var label = btn.textContent;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (btn.disabled) return;
    btn.disabled = true; btn.textContent = 'Sending…'; status.textContent = '';
    fetch(form.action, { method: 'POST', body: new FormData(form) })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.success) {
          banner.classList.add('is-done');
          status.textContent = 'Thank you. Your meditation is on its way to your inbox. If you don’t see it soon, check your spam folder.';
          return;
        }
        var err = data && data.errors && data.errors.fields && data.errors.fields.email;
        status.textContent = err ? 'Please check your email address and try again.' : 'Sorry, something went wrong. Please try again in a moment.';
      })
      .catch(function () { status.textContent = 'Sorry, something went wrong. Please try again in a moment.'; })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });
});
