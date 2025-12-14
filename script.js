// ===== Authentication State =====
let isLoggedIn = false;

// Simulated user database (in real app, this would be on a server)
function getUsersDB() {
  const users = localStorage.getItem('usersDB');
  return users ? JSON.parse(users) : [];
}

function saveUsersDB(users) {
  localStorage.setItem('usersDB', JSON.stringify(users));
}

// Generate a simple hardware ID based on browser fingerprint
function generateHWID() {
  const nav = window.navigator;
  const screen = window.screen;
  let hwid = nav.userAgent.replace(/\D+/g, '');
  hwid += screen.height || '';
  hwid += screen.width || '';
  hwid += screen.pixelDepth || '';
  return hwid;
}

// Validate email format
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Find user by email
function findUser(email) {
  const users = getUsersDB();
  return users.find(user => user.email === email);
}

// Create new user
function createUser(email, password) {
  const users = getUsersDB();
  const newUser = {
    email: email,
    password: password,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  saveUsersDB(users);
  return newUser;
}

// Update user password
function updateUserPassword(email, newPassword) {
  const users = getUsersDB();
  const userIndex = users.findIndex(user => user.email === email);
  if (userIndex !== -1) {
    users[userIndex].password = newPassword;
    saveUsersDB(users);
    return true;
  }
  return false;
}

// Initialize - check if user was previously logged in
function initAuth() {
  const authStatus = localStorage.getItem('robotAuth');
  const storedHWID = localStorage.getItem('robotHWID');
  const currentHWID = generateHWID();
  const loggedInEmail = localStorage.getItem('loggedInEmail');
  
  if (authStatus === 'true' && storedHWID === currentHWID && loggedInEmail) {
    const user = findUser(loggedInEmail);
    if (user) {
      isLoggedIn = true;
    } else {
      isLoggedIn = false;
      localStorage.setItem('robotAuth', 'false');
      localStorage.removeItem('loggedInEmail');
    }
  } else {
    isLoggedIn = false;
    localStorage.setItem('robotAuth', 'false');
  }
  
  updateLoginButton();
}

// Update login button text based on auth status
function updateLoginButton() {
  const loginButtons = document.querySelectorAll('[data-page="auth"]');
  const controlButtons = document.querySelectorAll('[data-page="control"]');
  
  loginButtons.forEach(btn => {
    if (isLoggedIn) {
      btn.style.display = 'none';
    } else {
      btn.style.display = '';
      if (btn.classList.contains('btn-lg')) {
        btn.innerHTML = `Control Your Robot Now
            <svg class="btn-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>`;
      } else {
        btn.textContent = 'Login';
      }
      btn.classList.add('btn-primary');
      btn.classList.remove('btn-outline');
    }
  });
  
  controlButtons.forEach(btn => {
    if (isLoggedIn) {
      btn.style.display = '';
      btn.textContent = 'Control Panel';
      btn.classList.add('btn-primary');
      btn.classList.remove('btn-outline');
    } else {
      btn.style.display = 'none';
    }
  });
}

// Handle logout
function handleLogout() {
  isLoggedIn = false;
  localStorage.setItem('robotAuth', 'false');
  localStorage.removeItem('robotHWID');
  localStorage.removeItem('loggedInEmail');
  updateLoginButton();
  showToast('Logged Out', 'You have been logged out successfully');
  showPage('home');
}

// ===== Page Navigation =====
const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('[data-page]');

function showPage(pageId) {
  // Check if trying to access control panel without login
  if (pageId === 'control' && !isLoggedIn) {
    showToast('Authentication Required', 'Please login to access the control panel');
    showPage('auth');
    return;
  }

  // Handle logout click
  if (pageId === 'auth' && isLoggedIn) {
    handleLogout();
    return;
  }

  // Hide all pages
  pages.forEach(page => page.classList.remove('active'));
  
  // Show selected page
  const targetPage = document.getElementById(`page-${pageId}`);
  if (targetPage) {
    targetPage.classList.add('active');
  }
  
  // Update nav links
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.dataset.page === pageId) {
      link.classList.add('active');
    }
  });
  
  // Close mobile menu
  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenu) {
    mobileMenu.classList.remove('show');
  }
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
  
  // Trigger scroll animations on new page
  setTimeout(handleScrollAnimations, 100);
}

// Add click handlers to navigation links
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const pageId = link.dataset.page;
    if (pageId) {
      showPage(pageId);
    }
  });
});

// ===== Smooth Scroll for Anchor Links =====
const scrollLinks = document.querySelectorAll('.scroll-link');
scrollLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const targetId = link.getAttribute('href');
    const targetElement = document.querySelector(targetId);
    
    if (targetElement) {
      showPage('home');
      setTimeout(() => {
        targetElement.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
    
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu) {
      mobileMenu.classList.remove('show');
    }
  });
});

// ===== Mobile Menu Toggle =====
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');

if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('show');
  });
}

// ===== Control Panel Hamburger Menu =====
const controlMenuBtn = document.getElementById('controlMenuBtn');
const controlDropdown = document.getElementById('controlDropdown');
const logoutBtn = document.getElementById('logoutBtn');

if (controlMenuBtn && controlDropdown) {
  controlMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    controlDropdown.classList.toggle('show');
  });
  
  document.addEventListener('click', (e) => {
    if (!controlDropdown.contains(e.target) && e.target !== controlMenuBtn) {
      controlDropdown.classList.remove('show');
    }
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    handleLogout();
  });
}

// ===== Toast Notification =====
function showToast(title, message) {
  const toast = document.getElementById('toast');
  const toastTitle = document.getElementById('toastTitle');
  const toastMessage = document.getElementById('toastMessage');

  if (toast && toastTitle && toastMessage) {
    toastTitle.textContent = title;
    toastMessage.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
}

// ===== Drive Controls =====
const driveButtons = document.querySelectorAll('.drive-btn');
driveButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const direction = btn.dataset.direction;
    showToast(`Driving ${direction}`, 'Command sent to robot');
    
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => {
      btn.style.transform = '';
    }, 100);

    // TODO: Send command to ESP32
    // sendCommand('drive', direction);
  });
});

// ===== Keyboard Controls (WASD) =====
document.addEventListener('keydown', (e) => {
  const controlPage = document.getElementById('page-control');
  if (!controlPage || !controlPage.classList.contains('active')) return;
  
  const key = e.key.toLowerCase();
  let direction = null;
  let btnId = null;

  switch (key) {
    case 'w':
      direction = 'forward';
      btnId = 'btnForward';
      break;
    case 'a':
      direction = 'left';
      btnId = 'btnLeft';
      break;
    case 's':
      direction = 'backward';
      btnId = 'btnBackward';
      break;
    case 'd':
      direction = 'right';
      btnId = 'btnRight';
      break;
  }

  if (direction) {
    e.preventDefault();
    showToast(`Driving ${direction}`, 'Command sent to robot');
    const btn = document.getElementById(btnId);
    if (btn) {
      btn.style.transform = 'scale(0.95)';
      setTimeout(() => {
        btn.style.transform = '';
      }, 100);
    }
  }
});

// ===== Function Buttons =====
const pumpBtn = document.getElementById('pumpBtn');
const armsBtn = document.getElementById('armsBtn');
const captureBtn = document.getElementById('captureBtn');
const stopBtn = document.getElementById('stopBtn');

if (pumpBtn) {
  pumpBtn.addEventListener('click', () => {
    const isActive = pumpBtn.dataset.active === 'true';
    pumpBtn.dataset.active = (!isActive).toString();
    showToast(isActive ? 'Pump OFF' : 'Pump ON', isActive ? 'Water stopped' : 'Water flowing');
  });
}

if (armsBtn) {
  armsBtn.addEventListener('click', () => {
    const isActive = armsBtn.dataset.active === 'true';
    armsBtn.dataset.active = (!isActive).toString();
    showToast(isActive ? 'Arms Closed (90Â°)' : 'Arms Open (180Â°)', isActive ? 'Pipes in closed position' : 'Pipes in open position');
  });
}

// ===== Capture Photo =====
const galleryGrid = document.getElementById('galleryGrid');
let photos = JSON.parse(localStorage.getItem('robotPhotos') || '[]');

function renderGallery() {
  if (!galleryGrid) return;

  if (photos.length === 0) {
    galleryGrid.innerHTML = '<p class="no-photos">No photos captured yet. Click "Snap" to take a photo.</p>';
  } else {
    galleryGrid.innerHTML = photos.map(photo => `
      <div class="gallery-item">
        <img src="${photo.url}" alt="Captured at ${photo.date}">
      </div>
    `).join('');
  }
}

if (captureBtn) {
  captureBtn.addEventListener('click', () => {
    showToast('Capturing photo', 'Requesting photo from ESP32...');

    setTimeout(() => {
      const newPhoto = {
        url: `https://picsum.photos/800/600?random=${Date.now()}`,
        date: new Date().toLocaleString()
      };
      photos.unshift(newPhoto);
      localStorage.setItem('robotPhotos', JSON.stringify(photos));
      renderGallery();
      showToast('Photo captured!', 'Photo saved to gallery');
    }, 500);
  });
}

renderGallery();

// ===== Emergency Stop =====
if (stopBtn) {
  stopBtn.addEventListener('click', () => {
    showToast('Emergency Stop!', 'Robot halted');
    if (pumpBtn) pumpBtn.dataset.active = 'false';
    if (armsBtn) armsBtn.dataset.active = 'false';
  });
}

// ===== Auth Tabs =====
const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

if (loginTab && signupTab && loginForm && signupForm) {
  loginTab.addEventListener('click', () => {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
  });

  signupTab.addEventListener('click', () => {
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
  });
}

// ===== Form Submissions =====
const loginButton = document.getElementById('loginButton');
const signupButton = document.getElementById('signupButton');
const forgotPasswordLink = document.getElementById('forgotPasswordLink');
const forgotPasswordModal = document.getElementById('forgotPasswordModal');
const closeForgotModal = document.getElementById('closeForgotModal');
const resetPasswordButton = document.getElementById('resetPasswordButton');

if (forgotPasswordLink) {
  forgotPasswordLink.addEventListener('click', (e) => {
    e.preventDefault();
    if (forgotPasswordModal) {
      forgotPasswordModal.classList.add('show');
    }
  });
}

if (closeForgotModal) {
  closeForgotModal.addEventListener('click', () => {
    if (forgotPasswordModal) {
      forgotPasswordModal.classList.remove('show');
    }
  });
}

if (forgotPasswordModal) {
  forgotPasswordModal.addEventListener('click', (e) => {
    if (e.target === forgotPasswordModal) {
      forgotPasswordModal.classList.remove('show');
    }
  });
}

if (resetPasswordButton) {
  resetPasswordButton.addEventListener('click', () => {
    const resetEmail = document.getElementById('resetEmail').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmNewPassword = document.getElementById('confirmNewPassword').value;
    
    if (!resetEmail || !isValidEmail(resetEmail)) {
      showToast('Invalid Email', 'Please enter a valid email address');
      return;
    }
    
    const user = findUser(resetEmail);
    if (!user) {
      showToast('Email Not Found', 'No account exists with this email address');
      return;
    }
    
    if (!newPassword || newPassword.length < 6) {
      showToast('Invalid Password', 'Password must be at least 6 characters');
      return;
    }
    
    if (newPassword !== confirmNewPassword) {
      showToast('Password Mismatch', 'Passwords do not match');
      return;
    }
    
    showToast('Email Sent', 'Password reset link sent to your email');
    
    setTimeout(() => {
      if (updateUserPassword(resetEmail, newPassword)) {
        showToast('Password Reset', 'Your password has been successfully reset');
        forgotPasswordModal.classList.remove('show');
        document.getElementById('resetEmail').value = '';
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmNewPassword').value = '';
      }
    }, 2000);
  });
}

if (loginButton) {
  loginButton.addEventListener('click', () => {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !isValidEmail(email)) {
      showToast('Invalid Email', 'Please enter a valid email address');
      return;
    }
    
    if (!password) {
      showToast('Missing Password', 'Please enter your password');
      return;
    }
    
    const user = findUser(email);
    
    if (!user) {
      showToast('Login Failed', 'Wrong email or password');
      return;
    }
    
    if (user.password !== password) {
      showToast('Login Failed', 'Wrong email or password');
      return;
    }
    
    isLoggedIn = true;
    localStorage.setItem('robotAuth', 'true');
    localStorage.setItem('loggedInEmail', email);
    
    const hwid = generateHWID();
    localStorage.setItem('robotHWID', hwid);
    
    updateLoginButton();
    
    showToast('Login Successful', 'Redirecting to control panel...');
    setTimeout(() => {
      showPage('control');
    }, 1000);
  });
}

if (signupButton) {
  signupButton.addEventListener('click', () => {
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('confirmPassword').value;
    
    if (!email || !isValidEmail(email)) {
      showToast('Invalid Email', 'Please enter a valid email address');
      return;
    }
    
    if (findUser(email)) {
      showToast('Email Already Exists', 'An account with this email already exists');
      return;
    }
    
    if (!password || password.length < 6) {
      showToast('Weak Password', 'Password must be at least 6 characters');
      return;
    }

    if (password !== confirm) {
      showToast('Password Mismatch', 'Passwords do not match');
      return;
    }

    createUser(email, password);
    
    showToast('Account Created', 'Please login to continue');
    loginTab.click();
    
    document.getElementById('signupEmail').value = '';
    document.getElementById('signupPassword').value = '';
    document.getElementById('confirmPassword').value = '';
  });
}

// ===== Scroll Animations =====
function handleScrollAnimations() {
  const elements = document.querySelectorAll('.animate-on-scroll');
  
  elements.forEach((el, index) => {
    const rect = el.getBoundingClientRect();
    const isVisible = rect.top < window.innerHeight - 50;
    
    if (isVisible) {
      setTimeout(() => {
        el.classList.add('visible');
      }, index * 50);
    }
  });
}

window.addEventListener('scroll', handleScrollAnimations);

window.addEventListener('load', () => {
  initAuth();
  
  if (!isLoggedIn) {
    showPage('home');
  }
  
  handleScrollAnimations();
  
  setTimeout(() => {
    const chartBars = document.querySelectorAll('.chart-bar-fill');
    chartBars.forEach(bar => {
      const width = bar.style.width;
      bar.style.width = '0%';
      setTimeout(() => {
        bar.style.width = width;
      }, 100);
    });
  }, 500);
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    observer.observe(el);
  });
}

// ===== ESP32 Connection (Example) =====
// Uncomment and modify for your ESP32 setup
/*
const ESP32_IP = '192.168.1.100';

function sendCommand(type, value) {
  fetch(`http://${ESP32_IP}/command`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, value })
  })
  .then(response => response.json())
  .then(data => console.log('Command sent:', data))
  .catch(error => console.error('Error:', error));
}

function connectCamera() {
  const cameraStream = document.getElementById('cameraStream');
  const cameraPlaceholder = document.getElementById('cameraPlaceholder');
  
  cameraStream.src = `http://${ESP32_IP}:81/stream`;
  cameraStream.style.display = 'block';
  cameraPlaceholder.style.display = 'none';
  
  const status = document.getElementById('connectionStatus');
  status.classList.add('connected');
  status.querySelector('span').textContent = 'Connected';
  
  const indicator = document.querySelector('.camera-indicator');
  if (indicator) indicator.classList.add('connected');
}

// connectCamera();
*/

console.log('Robot Control Panel loaded!');
console.log('Hold phone horizontally (landscape) for game controller layout.');