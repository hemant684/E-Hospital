// Check authentication
const token = localStorage.getItem('token');
if (!token) {
  window.location.href = 'login.html';
}

const user = JSON.parse(localStorage.getItem('user'));

if (user.role !== 'doctor') {
  window.location.href = 'dashboard.html';
}

// Load profile and set avatar
async function loadProfile() {
  try {
    const response = await fetch('http://localhost:3000/api/users/profile', {
      headers: { 'x-auth-token': token },
    });
    const userData = await response.json();
    if (response.ok && userData.profilePic) {
      const doctorAvatar = document.getElementById('doctorAvatar');
      doctorAvatar.src = `http://localhost:3000${userData.profilePic}?t=${Date.now()}`;
    }
  } catch (error) {
    console.error('Error loading profile:', error);
  }
}

// Load doctor's appointments
async function loadAppointments() {
  try {
    const response = await fetch('http://localhost:3000/api/appointments/doctor', {
      headers: { 'x-auth-token': token },
    });
    const appointments = await response.json();
    // Populate appointments table
    const tbody = document.querySelector('#appointments tbody');
    tbody.innerHTML = appointments.map(apt => `
      <tr class="hover:bg-gray-50">
        <td class="px-6 py-4 whitespace-nowrap">
          <div class="flex items-center">
            <img class="h-10 w-10 rounded-full" src="${apt.patient.user.profilePic ? 'http://localhost:3000' + apt.patient.user.profilePic : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face'}" alt="Patient">
            <div class="ml-4">
              <div class="text-sm font-medium text-gray-900">${apt.patient.user.name}</div>
              <div class="text-sm text-gray-500">${apt.patient.user.email}</div>
            </div>
          </div>
        </td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${new Date(apt.date).toLocaleDateString()} ${apt.time}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${apt.reason}</td>
        <td class="px-6 py-4 whitespace-nowrap">
          <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusClass(apt.status)}">${apt.status}</span>
        </td>
        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
          <button class="text-indigo-600 hover:text-indigo-900 mr-2" onclick="updateAppointment('${apt._id}', 'confirmed')">Confirm</button>
          <button class="text-red-600 hover:text-red-900" onclick="updateAppointment('${apt._id}', 'cancelled')">Cancel</button>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('Error loading appointments:', error);
  }
}

// Get status class for styling
function getStatusClass(status) {
  switch (status) {
    case 'confirmed': return 'bg-green-100 text-green-800';
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    case 'cancelled': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
}

// Update appointment status
async function updateAppointment(id, status) {
  try {
    const response = await fetch(`http://localhost:3000/api/appointments/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-auth-token': token,
      },
      body: JSON.stringify({ status }),
    });
    if (response.ok) {
      loadAppointments();
      alert('Appointment updated successfully!');
    } else {
      alert('Error updating appointment');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

// Load patients
async function loadPatients() {
  try {
    const response = await fetch('http://localhost:3000/api/appointments/patients', {
      headers: { 'x-auth-token': token },
    });
    const patients = await response.json();
    // Populate patients grid
    const patientsGrid = document.querySelector('#patients .grid');
    patientsGrid.innerHTML = patients.map(patient => `
      <div class="border rounded-xl p-4 card-hover">
        <img src="${patient.user.profilePic ? 'http://localhost:3000' + patient.user.profilePic : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face'}" alt="Patient" class="w-20 h-20 rounded-full mx-auto mb-3">
        <h3 class="text-center font-semibold text-gray-800">${patient.user.name}</h3>
        <p class="text-center text-sm text-gray-600">Age: ${patient.age || 'N/A'} | ${patient.medicalHistory || 'No history'}</p>
        <div class="flex justify-center space-x-2 mt-3">
          <button class="text-blue-600 hover:text-blue-900 text-sm" onclick="viewPatientHistory('${patient._id}')">View History</button>
          <button class="text-green-600 hover:text-green-900 text-sm" onclick="prescribeMedicine('${patient._id}')">Prescribe</button>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading patients:', error);
  }
}

// Placeholder functions
function viewPatientHistory(patientId) {
  alert('Viewing patient history for ID: ' + patientId);
}

function prescribeMedicine(patientId) {
  alert('Prescribing medicine for patient ID: ' + patientId);
}

// Load data on page load
loadProfile();
loadAppointments();
loadPatients();
