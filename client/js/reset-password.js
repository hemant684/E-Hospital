// Get token from URL
const urlParams = new URLSearchParams(window.location.search);
const token = urlParams.get('token');

if (!token) {
  alert('Invalid reset link. Please request a new password reset.');
  window.location.href = 'login.html';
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

// Reset password form submission
document.getElementById('reset-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = e.target.querySelector('button[type="submit"]');
  const originalText = button.textContent;

  const newPassword = document.getElementById('new-password').value;
  const confirmPassword = document.getElementById('confirm-password').value;

  if (newPassword !== confirmPassword) {
    alert('Passwords do not match');
    return;
  }

  if (newPassword.length < 6) {
    alert('Password must be at least 6 characters long');
    return;
  }

  // Loading animation
  button.textContent = 'Resetting...';
  button.disabled = true;
  button.classList.add('animate-pulse');

  try {
    const response = await fetch('http://localhost:3000/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password: newPassword }),
    });

    const data = await response.json();

    if (response.ok) {
      alert('Password reset successful! You can now login with your new password.');
      window.location.href = 'login.html';
    } else {
      // Shake animation on error
      button.classList.add('input-error');
      setTimeout(() => button.classList.remove('input-error'), 500);
      alert(data.msg || 'Password reset failed');
    }
  } catch (error) {
    console.error('Error:', error);
    button.classList.add('input-error');
    setTimeout(() => button.classList.remove('input-error'), 500);
    alert('Server error');
  } finally {
    button.textContent = originalText;
    button.disabled = false;
    button.classList.remove('animate-pulse');
  }
});
