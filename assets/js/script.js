'use strict';

/**
 * element toggle function
 */

const elemToggleFunc = function (elem) { elem.classList.toggle("active"); }



/**
 * navbar toggle
 */

const navbar = document.querySelector("[data-navbar]");
const overlay = document.querySelector("[data-overlay]");
const navCloseBtn = document.querySelector("[data-nav-close-btn]");
const navOpenBtn = document.querySelector("[data-nav-open-btn]");
const navbarLinks = document.querySelectorAll("[data-nav-link]");

const navElemArr = [overlay, navCloseBtn, navOpenBtn];

/**
 * close navbar when click on any navbar link
 */

for (let i = 0; i < navbarLinks.length; i++) { navElemArr.push(navbarLinks[i]); }

/**
 * addd event on all elements for toggling navbar
 */

for (let i = 0; i < navElemArr.length; i++) {
  navElemArr[i].addEventListener("click", function () {
    elemToggleFunc(navbar);
    elemToggleFunc(overlay);
  });
}



/**
 * header active state
 */

const header = document.querySelector("[data-header]");

window.addEventListener("scroll", function () {
  window.scrollY >= 400 ? header.classList.add("active")
    : header.classList.remove("active");
}); 


/* ----------------------- */
/* Enquiry modal & submit  */
/* ----------------------- */

// open modal from hero button (only the main hero 'Make An Enquiry' button)
const heroEnquiryBtn = document.querySelector('.hero .btn');
const enquiryModal = document.getElementById('enquiryModal');
const enquiryForm = document.getElementById('enquiryForm');
const enquiryCloseBtn = document.getElementById('enquiryCloseBtn');
const enquiryCancelBtn = document.getElementById('enquiryCancelBtn');

if (heroEnquiryBtn && enquiryModal) {
  heroEnquiryBtn.addEventListener('click', function () {
    enquiryModal.classList.add('active');
    enquiryModal.setAttribute('aria-hidden', 'false');
  });

  enquiryCloseBtn?.addEventListener('click', function () {
    enquiryModal.classList.remove('active');
    enquiryModal.setAttribute('aria-hidden', 'true');
  });

  enquiryCancelBtn?.addEventListener('click', function () {
    enquiryModal.classList.remove('active');
    enquiryModal.setAttribute('aria-hidden', 'true');
  });

  enquiryModal.addEventListener('click', function (e) {
    if (e.target === enquiryModal) {
      enquiryModal.classList.remove('active');
      enquiryModal.setAttribute('aria-hidden', 'true');
    }
  });

  enquiryForm?.addEventListener('submit', async function (e) {
    e.preventDefault();
    const fd = new FormData(enquiryForm);
    const payload = {
      name: fd.get('name'),
      email: fd.get('email'),
      message: fd.get('message'),
      propertyId: fd.get('propertyId') || null
    };

    if (!payload.name || !payload.email || !payload.message) {
      alert('Please fill in name, email and message.');
      return;
    }

    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        alert('Enquiry sent — thank you!');
        enquiryForm.reset();
        enquiryModal.classList.remove('active');
      } else {
        alert(data.error || 'Failed to send enquiry');
      }
    } catch (err) {
      alert('Network error: ' + err.message);
    }
  });
}


/* ----------------------- */
/* Header actions (Search / Profile / Cart)
   - Add small search overlay and cart modal
*/

const headerActionBtns = document.querySelectorAll('.header-bottom-actions-btn');

// Ensure Profile button opens auth modal by default (in case auth init hasn't run yet)
const profileBtnDefault = document.querySelector('.header-bottom-actions-btn[aria-label="Profile"]');
function openAuthModal() {
  const modal = document.getElementById('authModal');
  if (!modal) return;
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  // default to login tab
  document.getElementById('authTabLogin')?.classList.add('active');
  document.getElementById('authTabSignup')?.classList.remove('active');
  document.getElementById('authLoginForm')?.style && (document.getElementById('authLoginForm').style.display = 'block');
  document.getElementById('authSignupForm')?.style && (document.getElementById('authSignupForm').style.display = 'none');
  document.getElementById('authMsg') && (document.getElementById('authMsg').textContent = '');
}

if (profileBtnDefault) {
  profileBtnDefault.onclick = openAuthModal;
}

function createSearchOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'search-overlay';
  overlay.innerHTML = `
    <div class="search-panel">
      <button class="search-close" aria-label="Close">×</button>
      <form id="searchForm">
        <input name="q" type="search" placeholder="Search properties, locations..." autocomplete="off" />
        <button type="submit" class="btn">Search</button>
      </form>
    </div>
  `;

  overlay.querySelector('.search-close').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelector('#searchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const q = this.q.value.trim();
    if (!q) return alert('Please enter a search term');
    // For now, just show an alert; could call /api/properties with query later
    alert('Search for: ' + q);
    overlay.remove();
  });

  document.body.appendChild(overlay);
  const input = overlay.querySelector('input[name=q]');
  if (input) input.focus();
}

function createCartModal() {
  const overlay = document.createElement('div');
  overlay.className = 'cart-modal';
  overlay.innerHTML = `
    <div class="cart-panel">
      <button class="cart-close" aria-label="Close">×</button>
      <h3>Your Cart</h3>
      <div class="cart-body">Your cart is empty.</div>
      <div style="margin-top:12px; text-align:right;"><button class="btn" id="cartContinue">Continue</button></div>
    </div>
  `;

  overlay.querySelector('.cart-close').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  overlay.querySelector('#cartContinue').addEventListener('click', () => overlay.remove());

  document.body.appendChild(overlay);
}

headerActionBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    const label = (btn.getAttribute('aria-label') || '').toLowerCase();
    if (label === 'search') {
      createSearchOverlay();
    } else if (label === 'profile') {
      // noop: profile behavior is handled by initAuthUI (redirect to /login or show name/logout)
      return;
    } else if (label === 'cart') {
      createCartModal();
    }
  });
});

// CTA -> Explore Properties: scroll to #property
const ctaExploreBtn = document.querySelector('.cta .cta-btn');
if (ctaExploreBtn) {
  ctaExploreBtn.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.getElementById('property');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      // fallback: navigate to top of property section link
      window.location.hash = '#property';
    }
  });
}

/* ----------------------- */
/* Auth UI: show logged-in user and logout */
/* ----------------------- */
async function fetchMe(token) {
  try {
    const res = await fetch('/api/me', {
      headers: { 'Authorization': token ? `Bearer ${token}` : '' }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.user || null;
  } catch (e) {
    return null;
  }
}

async function initAuthUI() {
  try {
    const token = localStorage.getItem('hv_token');
    const profileBtn = document.querySelector('.header-bottom-actions-btn[aria-label="Profile"]');
    if (!profileBtn) return;

    const user = token ? await fetchMe(token) : null;
    if (user) {
      // show name on profile button
      profileBtn.innerHTML = `<ion-icon name="person-outline"></ion-icon><span>${escapeHtml(user.name)}</span>`;
      profileBtn.classList.add('logged-in');

      // add logout button next to it
      let logoutBtn = document.querySelector('.header-logout-btn');
      if (!logoutBtn) {
        logoutBtn = document.createElement('button');
        logoutBtn.className = 'header-bottom-actions-btn header-logout-btn';
        logoutBtn.textContent = 'Logout';
        logoutBtn.addEventListener('click', () => {
          localStorage.removeItem('hv_token');
          // optional: inform server by clearing token stored on user (not implemented)
          window.location.reload();
        });
        profileBtn.parentNode.insertBefore(logoutBtn, profileBtn.nextSibling);
      }
    } else {
      // ensure clicking profile opens the auth modal
      profileBtn.onclick = openAuthModal;
    }
  } catch (err) {
    console.error('auth ui init error', err);
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function (m) { return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[m]; });
}

document.addEventListener('DOMContentLoaded', initAuthUI);

// --- Auth modal wiring ---
const authModal = document.getElementById('authModal');
const authCloseBtn = document.getElementById('authCloseBtn');
const authTabLogin = document.getElementById('authTabLogin');
const authTabSignup = document.getElementById('authTabSignup');
const authLoginForm = document.getElementById('authLoginForm');
const authSignupForm = document.getElementById('authSignupForm');
const authMsg = document.getElementById('authMsg');

function closeAuthModal() {
  if (!authModal) return;
  authModal.classList.remove('active');
  authModal.setAttribute('aria-hidden', 'true');
}

authCloseBtn?.addEventListener('click', closeAuthModal);
authModal?.addEventListener('click', (e) => { if (e.target === authModal) closeAuthModal(); });

authTabLogin?.addEventListener('click', function () {
  authTabLogin.classList.add('active');
  authTabSignup.classList.remove('active');
  authLoginForm.style.display = 'block';
  authSignupForm.style.display = 'none';
  authMsg.textContent = '';
});

authTabSignup?.addEventListener('click', function () {
  authTabSignup.classList.add('active');
  authTabLogin.classList.remove('active');
  authSignupForm.style.display = 'block';
  authLoginForm.style.display = 'none';
  authMsg.textContent = '';
});

// submit handlers
authLoginForm?.addEventListener('submit', async function (e) {
  e.preventDefault();
  authMsg.textContent = '';
  const fd = new FormData(authLoginForm);
  const payload = { email: fd.get('email'), password: fd.get('password') };
  try {
    const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (res.ok) {
      if (data.token) localStorage.setItem('hv_token', data.token);
      closeAuthModal();
      // re-init auth UI
      initAuthUI();
    } else {
      authMsg.textContent = data.error || 'Login failed';
    }
  } catch (err) {
    authMsg.textContent = 'Network error: ' + err.message;
  }
});

authSignupForm?.addEventListener('submit', async function (e) {
  e.preventDefault();
  authMsg.textContent = '';
  const fd = new FormData(authSignupForm);
  const payload = { name: fd.get('name'), email: fd.get('email'), password: fd.get('password') };
  try {
    const res = await fetch('/api/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (res.ok) {
      authMsg.style.color = 'green';
      authMsg.textContent = 'Account created. You can now log in.';
      // switch to login tab
      authTabLogin.click();
    } else {
      authMsg.style.color = '#b00';
      authMsg.textContent = data.error || 'Sign up failed';
    }
  } catch (err) {
    authMsg.style.color = '#b00';
    authMsg.textContent = 'Network error: ' + err.message;
  }
});
