// Logout function
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

// Show appointment modal
function showAppointmentModal() {
  document.getElementById('appointment-modal').classList.remove('hidden');
  loadDoctors();
}

// Close appointment modal
function closeAppointmentModal() {
  document.getElementById('appointment-modal').classList.add('hidden');
}

// Close home medical modal
function closeHomeMedicalModal() {
  document.getElementById('home-medical-modal').classList.add('hidden');
  document.getElementById('request-form-section').classList.add('hidden');
  document.getElementById('home-visit-form').reset();
  document.getElementById('visit-status').classList.add('hidden');
}

function requestProfessional(profId, profName) {
  document.getElementById('request-form-section').classList.remove('hidden');
  document.getElementById('visit-description').focus();
}

// Load appointments
async function loadAppointments() {
  const appointmentsList = document.getElementById('appointments-list');
  appointmentsList.innerHTML = `
    <div class="bg-gray-50 p-4 rounded-lg animate-pulse">
      <div class="flex items-center mb-2">
        <div class="w-10 h-10 bg-gray-300 rounded-full mr-3"></div>
        <div class="flex-1">
          <div class="h-4 bg-gray-300 rounded w-3/4 mb-1"></div>
          <div class="h-3 bg-gray-300 rounded w-1/2"></div>
        </div>
      </div>
      <div class="h-3 bg-gray-300 rounded w-full mb-1"></div>
      <div class="h-3 bg-gray-300 rounded w-2/3"></div>
    </div>
    <div class="bg-gray-50 p-4 rounded-lg animate-pulse">
      <div class="flex items-center mb-2">
        <div class="w-10 h-10 bg-gray-300 rounded-full mr-3"></div>
        <div class="flex-1">
          <div class="h-4 bg-gray-300 rounded w-3/4 mb-1"></div>
          <div class="h-3 bg-gray-300 rounded w-1/2"></div>
        </div>
      </div>
      <div class="h-3 bg-gray-300 rounded w-full mb-1"></div>
      <div class="h-3 bg-gray-300 rounded w-2/3"></div>
    </div>
  `;

  try {
    const token = localStorage.getItem('token');
    const response = await fetch('http://localhost:3000/api/appointments', {
      headers: { 'x-auth-token': token },
    });

    if (!response.ok) {
      throw new Error('Failed to load appointments');
    }

    const appointments = await response.json();

    if (appointments.length === 0) {
      appointmentsList.innerHTML = '<p class="text-center text-gray-500 py-8">No appointments found.</p>';
      return;
    }

    appointmentsList.innerHTML = appointments.map(appointment => `
      <div class="bg-white p-4 rounded-lg shadow hover:shadow-lg transition duration-300">
        <div class="flex items-center mb-2">
          <div class="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold mr-3">
            ${appointment.doctorName ? appointment.doctorName.charAt(0) : 'D'}
          </div>
          <div>
            <h3 class="font-semibold">${appointment.doctorName || 'Doctor'}</h3>
            <p class="text-sm text-gray-600">${new Date(appointment.date).toLocaleDateString()} at ${appointment.time}</p>
          </div>
        </div>
        <p class="text-gray-700">${appointment.reason}</p>
      </div>
    `).join('');
  } catch (error) {
    appointmentsList.innerHTML = `<p class="text-center text-red-500 py-8">${error.message}</p>`;
  }
}

// Handle appointment form submission
document.getElementById('appointment-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const doctorId = document.getElementById('doctor-select').value;
  const date = document.getElementById('appointment-date').value;
  const time = document.getElementById('appointment-time').value;
  const reason = document.getElementById('appointment-reason').value;

  if (!doctorId || !date || !time || !reason) {
    alert('Please fill in all fields');
    return;
  }

  const token = localStorage.getItem('token');

  try {
    const response = await fetch('http://localhost:3000/api/appointments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-auth-token': token,
      },
    body: JSON.stringify({ doctor: doctorId, date, time, reason }),
    });

    if (!response.ok) {
      throw new Error('Failed to book appointment');
    }

    alert('Appointment booked successfully');
    closeAppointmentModal();
    loadAppointments();
  } catch (error) {
    alert(error.message);
  }
});

// Load doctors for appointment modal
async function loadDoctors() {
  const doctorSelect = document.getElementById('doctor-select');
  doctorSelect.innerHTML = '<option>Loading doctors...</option>';

  try {
    const token = localStorage.getItem('token');
    console.log('Loading doctors with token:', token ? 'present' : 'missing');

    const response = await fetch('http://localhost:3000/api/doctors', {
      headers: { 'x-auth-token': token },
    });

    console.log('Doctors API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Doctors API error:', errorText);
      throw new Error(`Failed to load doctors: ${response.status} ${response.statusText}`);
    }

    const doctors = await response.json();
    console.log('Doctors loaded:', doctors);

    if (doctors.length === 0) {
      doctorSelect.innerHTML = '<option>No doctors available</option>';
      return;
    }

    doctorSelect.innerHTML = '<option value="">Select a doctor</option>' +
      doctors.map(doc => {
        const doctorName = doc.user?.name || doc.name || doc.specialization || 'Doctor';
        console.log('Doctor:', doc._id, doctorName);
        return `<option value="${doc._id}">${doctorName}</option>`;
      }).join('');
  } catch (error) {
    console.error('Error loading doctors:', error);
    doctorSelect.innerHTML = '<option>Error loading doctors</option>';
  }
}

// Add event listeners for buttons that had inline onclick handlers
document.addEventListener('DOMContentLoaded', () => {
  // Logout buttons
  document.querySelectorAll('.logout-link, .logout-btn').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  });

  // Show appointment modal button
  document.querySelectorAll('.show-appointment-modal').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showAppointmentModal();
    });
  });

  // Close appointment modal button
  document.querySelectorAll('.close-appointment-modal').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      closeAppointmentModal();
    });
  });

  // Close home medical modal buttons
  document.querySelectorAll('.close-home-medical-modal').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      closeHomeMedicalModal();
    });
  });

  // Request professional buttons
  document.querySelectorAll('.request-professional-btn').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const profId = el.getAttribute('data-prof-id');
      const profName = el.getAttribute('data-prof-name');
      requestProfessional(profId, profName);
    });
  });
});
