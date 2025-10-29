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
 * add event on all elements for toggling navbar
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


/* ======================= */
/* ENQUIRY MODAL */
/* ======================= */
const makeEnquiryBtn = document.getElementById('makeEnquiryBtn');
const enquiryModal = document.getElementById('enquiryModal');
const enquiryForm = document.getElementById('enquiryForm');
const enquiryCloseBtn = document.getElementById('enquiryCloseBtn');
const enquiryCancelBtn = document.getElementById('enquiryCancelBtn');

// Open enquiry modal
if (makeEnquiryBtn && enquiryModal) {
  makeEnquiryBtn.addEventListener('click', function(e) {
    e.preventDefault();
    enquiryModal.classList.add('active');
    enquiryModal.setAttribute('aria-hidden', 'false');
  });

  // Close modal handlers
  enquiryCloseBtn?.addEventListener('click', function() {
    enquiryModal.classList.remove('active');
    enquiryModal.setAttribute('aria-hidden', 'true');
  });

  enquiryCancelBtn?.addEventListener('click', function() {
    enquiryModal.classList.remove('active');
    enquiryModal.setAttribute('aria-hidden', 'true');
  });

  // Close on outside click
  enquiryModal.addEventListener('click', function(e) {
    if (e.target === enquiryModal) {
      enquiryModal.classList.remove('active');
      enquiryModal.setAttribute('aria-hidden', 'true');
    }
  });

  // Handle form submission
  enquiryForm?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(enquiryForm);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      message: formData.get('message'),
      timestamp: new Date().toISOString()
    };

    // Store in localStorage (simulating backend)
    let enquiries = JSON.parse(localStorage.getItem('enquiries') || '[]');
    enquiries.push(data);
    localStorage.setItem('enquiries', JSON.stringify(enquiries));

    alert('Thank you for your enquiry! We will contact you within 24 hours.');
    enquiryForm.reset();
    enquiryModal.classList.remove('active');
    enquiryModal.setAttribute('aria-hidden', 'true');
  });
}


/* ======================= */
/* CONTACT FORM */
/* ======================= */
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(contactForm);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      subject: formData.get('subject'),
      message: formData.get('message'),
      timestamp: new Date().toISOString()
    };

    // Store in localStorage (simulating backend)
    let contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
    contacts.push(data);
    localStorage.setItem('contacts', JSON.stringify(contacts));

    alert('Thank you for contacting us! We will get back to you soon.');
    contactForm.reset();
  });
}


/* ======================= */
/* AUTH MODAL (LOGIN/SIGNUP) */
/* ======================= */
const profileBtn = document.getElementById('profileBtn');
const authModal = document.getElementById('authModal');
const authCloseBtn = document.getElementById('authCloseBtn');
const authTabLogin = document.getElementById('authTabLogin');
const authTabSignup = document.getElementById('authTabSignup');
const authLoginForm = document.getElementById('authLoginForm');
const authSignupForm = document.getElementById('authSignupForm');
const authMsg = document.getElementById('authMsg');

// Open auth modal
if (profileBtn && authModal) {
  profileBtn.addEventListener('click', function(e) {
    e.preventDefault();
    
    // Check if user is already logged in
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (currentUser) {
      // Show user menu or profile
      alert(`Welcome back, ${currentUser.name}!\n\nLogged in as: ${currentUser.email}\n\nClick OK to logout.`);
      
      // Logout
      localStorage.removeItem('currentUser');
      profileBtn.innerHTML = '<ion-icon name="person-outline"></ion-icon><span>Profile</span>';
      location.reload();
    } else {
      // Open login modal
      authModal.classList.add('active');
      authModal.setAttribute('aria-hidden', 'false');
      authTabLogin.click(); // Default to login tab
    }
  });

  // Close modal
  authCloseBtn?.addEventListener('click', function() {
    authModal.classList.remove('active');
    authModal.setAttribute('aria-hidden', 'true');
    authMsg.textContent = '';
  });

  // Close on outside click
  authModal?.addEventListener('click', function(e) {
    if (e.target === authModal) {
      authModal.classList.remove('active');
      authModal.setAttribute('aria-hidden', 'true');
      authMsg.textContent = '';
    }
  });

  // Tab switching
  authTabLogin?.addEventListener('click', function() {
    authTabLogin.classList.add('active');
    authTabSignup.classList.remove('active');
    authLoginForm.style.display = 'block';
    authSignupForm.style.display = 'none';
    authMsg.textContent = '';
  });

  authTabSignup?.addEventListener('click', function() {
    authTabSignup.classList.add('active');
    authTabLogin.classList.remove('active');
    authSignupForm.style.display = 'block';
    authLoginForm.style.display = 'none';
    authMsg.textContent = '';
  });

  // Login form submission
  authLoginForm?.addEventListener('submit', function(e) {
    e.preventDefault();
    authMsg.textContent = '';

    const formData = new FormData(authLoginForm);
    const email = formData.get('email');
    const password = formData.get('password');

    // Get stored users
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
      // Login successful
      localStorage.setItem('currentUser', JSON.stringify({
        name: user.name,
        email: user.email
      }));

      authMsg.style.color = 'green';
      authMsg.textContent = 'Login successful!';
      
      setTimeout(() => {
        authModal.classList.remove('active');
        authModal.setAttribute('aria-hidden', 'true');
        profileBtn.innerHTML = `<ion-icon name="person-outline"></ion-icon><span>${user.name}</span>`;
        location.reload();
      }, 1000);
    } else {
      authMsg.style.color = '#b00';
      authMsg.textContent = 'Invalid email or password';
    }
  });

  // Signup form submission
  authSignupForm?.addEventListener('submit', function(e) {
    e.preventDefault();
    authMsg.textContent = '';

    const formData = new FormData(authSignupForm);
    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');

    // Get stored users
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if email already exists
    if (users.find(u => u.email === email)) {
      authMsg.style.color = '#b00';
      authMsg.textContent = 'Email already registered';
      return;
    }

    // Add new user
    users.push({ name, email, password });
    localStorage.setItem('users', JSON.stringify(users));

    authMsg.style.color = 'green';
    authMsg.textContent = 'Account created successfully! Please login.';
    
    setTimeout(() => {
      authTabLogin.click();
      authSignupForm.reset();
    }, 1500);
  });
}


/* ======================= */
/* CHECK LOGIN STATUS ON PAGE LOAD */
/* ======================= */
window.addEventListener('DOMContentLoaded', function() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
  
  if (currentUser && profileBtn) {
    profileBtn.innerHTML = `<ion-icon name="person-outline"></ion-icon><span>${currentUser.name}</span>`;
  }
});


/* ======================= */
/* SEARCH FUNCTIONALITY */
/* ======================= */
const searchBtn = document.getElementById('searchBtn');

if (searchBtn) {
  searchBtn.addEventListener('click', function() {
    const searchTerm = prompt('Enter property location, type, or price range:');
    
    if (searchTerm) {
      alert(`Searching for: "${searchTerm}"\n\nThis feature will show filtered results.`);
      // In production, this would filter and display properties
    }
  });
}