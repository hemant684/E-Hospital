// Check authentication
const token = localStorage.getItem('token');
if (!token) {
  window.location.href = 'login.html';
}

// Load profile data
async function loadProfile() {
  try {
    const response = await fetch('/api/users/profile', {
      headers: { 'x-auth-token': token },
    });
    const user = await response.json();

    if (response.ok) {
      // Set profile images
      const profileImg = document.getElementById('profileImg');
      const currentProfileImg = document.getElementById('currentProfileImg');
      if (user.profilePic) {
        profileImg.src = `${user.profilePic}?t=${Date.now()}`;
        currentProfileImg.src = `${user.profilePic}?t=${Date.now()}`;
      } else {
        profileImg.src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face';
        currentProfileImg.src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face';
      }

      // Populate view mode
      document.getElementById('profileName').textContent = user.name;
      document.getElementById('viewName').textContent = user.name;
      document.getElementById('profileRole').textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
      document.getElementById('viewEmail').textContent = user.email;
      document.getElementById('viewPhone').textContent = user.phone || 'Not provided';
      document.getElementById('viewAddress').textContent = user.address || 'Not provided';
      if (user.dateOfBirth) {
        const dob = new Date(user.dateOfBirth).toLocaleDateString();
        document.getElementById('viewDOB').textContent = dob;
      } else {
        document.getElementById('viewDOB').textContent = 'Not provided';
      }
      const medicalList = document.getElementById('viewMedicalHistory');
      if (user.medicalHistory && user.medicalHistory.length > 0) {
        medicalList.innerHTML = user.medicalHistory.map(condition => `<li class="text-gray-800">${condition}</li>`).join('');
      } else {
        medicalList.innerHTML = '<li class="text-gray-600 italic">No medical history provided</li>';
      }

      // Prepare for edit mode
      document.getElementById('name').value = user.name;
      document.getElementById('email').value = user.email;
      document.getElementById('phone').value = user.phone || '';
      document.getElementById('address').value = user.address || '';
      if (user.dateOfBirth) {
        document.getElementById('dateOfBirth').value = new Date(user.dateOfBirth).toISOString().split('T')[0];
      }
      document.getElementById('medicalHistory').value = user.medicalHistory ? user.medicalHistory.join(', ') : '';

      // Calculate profile completion
      calculateCompletion(user);
    } else {
      if (response.status === 401) {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
      } else {
        alert(user.msg || 'Error loading profile');
      }
    }
  } catch (error) {
    console.error('Error loading profile:', error);
    alert('Server error');
  }
}

// Calculate profile completion percentage
function calculateCompletion(user) {
  const fields = ['name', 'email', 'phone', 'address', 'dateOfBirth', 'medicalHistory'];
  let completed = 0;
  fields.forEach(field => {
    if (user[field] && (Array.isArray(user[field]) ? user[field].length > 0 : user[field].trim() !== '')) {
      completed++;
    }
  });
  const percentage = Math.round((completed / fields.length) * 100);
  document.getElementById('completionBar').style.width = `${percentage}%`;
  document.getElementById('completionText').textContent = `${percentage}% complete`;
}

// Toggle personal info edit mode
function toggleEditMode() {
  const form = document.getElementById('profileForm');
  const viewMode = document.getElementById('viewMode');
  const editBtn = document.getElementById('editBtn');

  if (form.classList.contains('hidden')) {
    form.classList.remove('hidden');
    viewMode.classList.add('hidden');
    editBtn.innerHTML = '<i class="fas fa-times mr-2"></i> Cancel';
  } else {
    form.classList.add('hidden');
    viewMode.classList.remove('hidden');
    editBtn.innerHTML = '<i class="fas fa-edit mr-2"></i> Edit';
    loadProfile();
  }
}

// Toggle medical history edit mode
function toggleMedicalEditMode() {
  const form = document.getElementById('medicalForm');
  const viewMode = document.getElementById('viewMedicalMode');
  const editBtn = document.getElementById('editMedicalBtn');

  if (form.classList.contains('hidden')) {
    form.classList.remove('hidden');
    viewMode.classList.add('hidden');
    editBtn.innerHTML = '<i class="fas fa-times mr-2"></i> Cancel';
  } else {
    form.classList.add('hidden');
    viewMode.classList.remove('hidden');
    editBtn.innerHTML = '<i class="fas fa-edit mr-2"></i> Edit';
    loadProfile();
  }
}

// Cancel edit
document.getElementById('cancelBtn').addEventListener('click', toggleEditMode);
document.getElementById('cancelMedicalBtn').addEventListener('click', toggleMedicalEditMode);

// Edit button handlers
document.getElementById('editBtn').addEventListener('click', toggleEditMode);
document.getElementById('editMedicalBtn').addEventListener('click', toggleMedicalEditMode);

// Update personal info
document.getElementById('profileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = e.target.querySelector('button[type="submit"]');
  const originalText = button.innerHTML;

  button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Saving...';
  button.disabled = true;

  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const address = document.getElementById('address').value;
  const dateOfBirth = document.getElementById('dateOfBirth').value;
  const profilePic = document.getElementById('profilePic').files[0];

  const formData = new FormData();
  formData.append('name', name);
  formData.append('email', email);
  formData.append('phone', phone);
  formData.append('address', address);
  formData.append('dateOfBirth', dateOfBirth);
  if (profilePic) formData.append('profilePic', profilePic);

  try {
    const response = await fetch('http://localhost:3000/api/users/profile', {
      method: 'PUT',
      headers: { 'x-auth-token': token },
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      alert('Profile updated successfully!');
      toggleEditMode();
    } else {
      if (response.status === 401) {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
      } else {
        alert(data.msg || 'Error updating profile');
      }
    }
  } catch (error) {
    console.error('Error updating profile:', error);
    alert('Server error');
  } finally {
    button.innerHTML = originalText;
    button.disabled = false;
  }
});

// Update medical history
document.getElementById('medicalForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = e.target.querySelector('button[type="submit"]');
  const originalText = button.innerHTML;

  button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Saving...';
  button.disabled = true;

  const medicalHistoryInput = document.getElementById('medicalHistory').value;
  const medicalHistory = medicalHistoryInput.split(',').map(item => item.trim()).filter(item => item);

  const formData = new FormData();
  formData.append('medicalHistory', JSON.stringify(medicalHistory));

  try {
    const response = await fetch('http://localhost:3000/api/users/profile', {
      method: 'PUT',
      headers: { 'x-auth-token': token },
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      alert('Medical history updated successfully!');
      toggleMedicalEditMode();
    } else {
      if (response.status === 401) {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
      } else {
        alert(data.msg || 'Error updating medical history');
      }
    }
  } catch (error) {
    console.error('Error updating medical history:', error);
    alert('Server error');
  } finally {
    button.innerHTML = originalText;
    button.disabled = false;
  }
});

// Change password
document.getElementById('changePasswordBtn').addEventListener('click', async () => {
  const newPassword = document.getElementById('newPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  if (!newPassword || !confirmPassword) {
    alert('Please fill in both password fields');
    return;
  }

  if (newPassword !== confirmPassword) {
    alert('Passwords do not match');
    return;
  }

  const button = document.getElementById('changePasswordBtn');
  const originalText = button.innerHTML;

  button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Changing...';
  button.disabled = true;

  try {
    const response = await fetch('/api/users/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-auth-token': token,
      },
      body: JSON.stringify({ password: newPassword }),
    });


    const data = await response.json();

    if (response.ok) {
      alert('Password changed successfully!');
      document.getElementById('newPassword').value = '';
      document.getElementById('confirmPassword').value = '';
    } else {
      if (response.status === 401) {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
      } else {
        alert(data.msg || 'Error changing password');
      }
    }
  } catch (error) {
    console.error('Error changing password:', error);
    alert('Server error');
  } finally {
    button.innerHTML = originalText;
    button.disabled = false;
  }
});

// Add input animations
document.querySelectorAll('input, textarea, select').forEach(input => {
  input.addEventListener('focus', () => {
    input.classList.add('input-focus');
  });
  input.addEventListener('blur', () => {
    input.classList.remove('input-focus');
  });
});

// Profile picture upload
document.getElementById('uploadProfilePicBtn').addEventListener('click', async () => {
  const fileInput = document.getElementById('profilePicUpload');
  if (!fileInput.files[0]) {
    alert('Please select a file to upload.');
    return;
  }

  const formData = new FormData();
  formData.append('profilePic', fileInput.files[0]);

  try {
    const response = await fetch('/api/users/profile', {
      method: 'PUT',
      headers: { 'x-auth-token': token },
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      alert('Profile picture updated successfully!');
      loadProfile(); // Reload profile to update images
    } else {
      alert('Failed to update profile picture: ' + data.message);
    }
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    alert('An error occurred while uploading the profile picture.');
  }
});

// Load profile on page load
document.addEventListener('DOMContentLoaded', loadProfile);
