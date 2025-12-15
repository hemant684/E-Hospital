// Add input animations
document.querySelectorAll('input, select').forEach(input => {
  input.addEventListener('focus', () => {
    input.classList.add('animate-pulse');
  });
  input.addEventListener('blur', () => {
    input.classList.remove('animate-pulse');
  });
});

// Register form submission
document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = e.target.querySelector('button[type="submit"]');
  const originalText = button.textContent;

  // Loading animation
  button.textContent = 'Creating Account...';
  button.disabled = true;
  button.classList.add('animate-pulse');

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const role = document.getElementById('role').value;

  // Client-side validation
  if (name.length < 2) {
    showNotification('Name must be at least 2 characters long', 'error');
    resetButton(button, originalText);
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showNotification('Please enter a valid email address', 'error');
    resetButton(button, originalText);
    return;
  }

  if (password.length < 6) {
    showNotification('Password must be at least 6 characters long', 'error');
    resetButton(button, originalText);
    return;
  }

  if (!role) {
    showNotification('Please select a role', 'error');
    resetButton(button, originalText);
    return;
  }

  try {
    const response = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role }),
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      showNotification('Account created successfully! Welcome to E-Hospital.', 'success');

      // Redirect after a short delay to show the success message
      setTimeout(() => {
        // Check for redirect parameter
        const urlParams = new URLSearchParams(window.location.search);
        const redirectUrl = urlParams.get('redirect');

        if (redirectUrl) {
          window.location.href = redirectUrl;
        } else {
          window.location.href = 'dashboard-new.html';
        }
      }, 1500);
    } else {
      showNotification(data.msg || 'Registration failed', 'error');
      // Shake animation on error
      button.classList.add('animate-shake');
      setTimeout(() => button.classList.remove('animate-shake'), 500);
    }
  } catch (error) {
    console.error('Error:', error);
    showNotification('Network error. Please try again.', 'error');
    button.classList.add('animate-shake');
    setTimeout(() => button.classList.remove('animate-shake'), 500);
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
