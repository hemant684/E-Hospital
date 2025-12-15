// Check if user is already logged in
if (localStorage.getItem('token')) {
  const token = localStorage.getItem('token');
  const payload = JSON.parse(atob(token.split('.')[1]));
  if (payload.role === 'doctor') {
    window.location.href = 'doctor-dashboard.html';
  } else if (payload.role === 'admin') {
    window.location.href = 'admin-dashboard.html';
  } else {
    window.location.href = 'dashboard-new.html';
  }
}

// Add input animations
document.querySelectorAll('input').forEach(input => {
  input.addEventListener('focus', () => {
    input.classList.add('animate-pulse');
  });
  input.addEventListener('blur', () => {
    input.classList.remove('animate-pulse');
  });
});

// Login form submission
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = e.target.querySelector('button[type="submit"]');
  const originalText = button.textContent;

  // Loading animation
  button.textContent = 'Logging in...';
  button.disabled = true;
  button.classList.add('animate-pulse');

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  // Client-side validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showNotification('Please enter a valid email address', 'error');
    resetButton(button, originalText);
    return;
  }

  if (!password) {
    showNotification('Please enter your password', 'error');
    resetButton(button, originalText);
    return;
  }

  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      showNotification('Login successful! Redirecting...', 'success');

      // Redirect after a short delay to show the success message
      setTimeout(() => {
        // Check for redirect parameter
        const urlParams = new URLSearchParams(window.location.search);
        const redirectUrl = urlParams.get('redirect');

        if (redirectUrl) {
          window.location.href = redirectUrl;
        } else {
          // Redirect based on role
          if (data.user.role === 'doctor') {
            window.location.href = 'doctor-dashboard.html';
          } else if (data.user.role === 'admin') {
            window.location.href = 'admin-dashboard.html';
          } else {
            window.location.href = 'dashboard-new.html';
          }
        }
      }, 1500);
    } else {
      showNotification(data.msg || 'Login failed', 'error');
      // Shake animation on error
      button.classList.add('input-error');
      setTimeout(() => button.classList.remove('input-error'), 500);
    }
  } catch (error) {
    console.error('Error:', error);
    showNotification('Network error. Please try again.', 'error');
    button.classList.add('input-error');
    setTimeout(() => button.classList.remove('input-error'), 500);
  } finally {
    // Don't reset button immediately if successful (let redirect happen)
    if (!response || !response.ok) {
      resetButton(button, originalText);
    }
  }
});

// Helper function to show notifications
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-up ${
    type === 'success' ? 'bg-green-500' :
    type === 'error' ? 'bg-red-500' :
    'bg-blue-500'
  } text-white`;
  notification.innerHTML = `<i class="fas fa-${
    type === 'success' ? 'check-circle' :
    type === 'error' ? 'exclamation-triangle' :
    'info-circle'
  } mr-2"></i>${message}`;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 5000);
}

// Helper function to reset button
function resetButton(button, originalText) {
  button.textContent = originalText;
  button.disabled = false;
  button.classList.remove('animate-pulse');
}

// Forgot Password Modal
document.getElementById('forgot-password-link').addEventListener('click', (e) => {
  e.preventDefault();
  document.getElementById('forgot-modal').classList.remove('hidden');
});

document.getElementById('close-forgot-modal').addEventListener('click', () => {
  document.getElementById('forgot-modal').classList.add('hidden');
  document.getElementById('forgot-form').reset();
});

// Close modal when clicking outside
document.getElementById('forgot-modal').addEventListener('click', (e) => {
  if (e.target.id === 'forgot-modal') {
    document.getElementById('forgot-modal').classList.add('hidden');
    document.getElementById('forgot-form').reset();
  }
});

// Forgot password form submission
document.getElementById('forgot-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = e.target.querySelector('button[type="submit"]');
  const originalText = button.textContent;

  button.textContent = 'Sending...';
  button.disabled = true;
  button.classList.add('animate-pulse');

  const email = document.getElementById('forgot-email').value;

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    alert('Please enter a valid email address');
    button.textContent = originalText;
    button.disabled = false;
    button.classList.remove('animate-pulse');
    return;
  }

  try {
    const response = await fetch('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (response.ok) {
      // Show success message with better UX
      const successMsg = document.createElement('div');
      successMsg.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-up';
      successMsg.innerHTML = '<i class="fas fa-check-circle mr-2"></i>Password reset email sent! Check your inbox.';
      document.body.appendChild(successMsg);

      // Remove success message after 5 seconds
      setTimeout(() => {
        successMsg.remove();
      }, 5000);

      document.getElementById('forgot-modal').classList.add('hidden');
      document.getElementById('forgot-form').reset();
    } else {
      // Show error with better styling
      const errorMsg = document.createElement('div');
      errorMsg.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-up';
      errorMsg.innerHTML = '<i class="fas fa-exclamation-triangle mr-2"></i>' + (data.msg || 'Failed to send reset email');
      document.body.appendChild(errorMsg);

      setTimeout(() => {
        errorMsg.remove();
      }, 5000);
    }
  } catch (error) {
    console.error('Error:', error);
    const errorMsg = document.createElement('div');
    errorMsg.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-up';
    errorMsg.innerHTML = '<i class="fas fa-exclamation-triangle mr-2"></i>Network error. Please try again.';
    document.body.appendChild(errorMsg);

    setTimeout(() => {
      errorMsg.remove();
    }, 5000);
  } finally {
    button.textContent = originalText;
    button.disabled = false;
    button.classList.remove('animate-pulse');
  }
});
