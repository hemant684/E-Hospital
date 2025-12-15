// Admin Dashboard JavaScript

const token = localStorage.getItem('token');

// Dummy data for demonstration
const dummyUsers = [
  { name: 'John Doe', email: 'john@example.com', role: 'patient', status: 'active' },
  { name: 'Dr. Jane Smith', email: 'jane@example.com', role: 'doctor', status: 'active' },
  { name: 'Alice Johnson', email: 'alice@example.com', role: 'nurse', status: 'inactive' },
];

const dummyDoctors = [
  { name: 'Dr. John Doe', specialization: 'Cardiology', experience: '10 years', status: 'active' },
  { name: 'Dr. Jane Smith', specialization: 'Neurology', experience: '8 years', status: 'active' },
  { name: 'Dr. Mike Johnson', specialization: 'Pediatrics', experience: '12 years', status: 'active' },
];

// Load users
function loadUsers() {
  const usersList = document.getElementById('users-list');
  usersList.innerHTML = dummyUsers.map(user => `
    <tr class="border-b hover:bg-gray-50">
      <td class="py-2">${user.name}</td>
      <td class="py-2">${user.email}</td>
      <td class="py-2"><span class="px-2 py-1 rounded-full text-xs ${user.role === 'doctor' ? 'bg-green-100 text-green-800' : user.role === 'patient' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}">${user.role}</span></td>
      <td class="py-2"><span class="px-2 py-1 rounded-full text-xs ${user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">${user.status}</span></td>
      <td class="py-2">
        <button class="text-blue-600 hover:text-blue-800 mr-2" onclick="editUser('${user.email}')"><i class="fas fa-edit"></i></button>
        <button class="text-red-600 hover:text-red-800" onclick="deleteUser('${user.email}')"><i class="fas fa-trash"></i></button>
      </td>
    </tr>
  `).join('');
}

// Load doctors
function loadDoctors() {
  const doctorsList = document.getElementById('doctors-list');
  doctorsList.innerHTML = dummyDoctors.map(doctor => `
    <tr class="border-b hover:bg-gray-50">
      <td class="py-2">${doctor.name}</td>
      <td class="py-2">${doctor.specialization}</td>
      <td class="py-2">${doctor.experience}</td>
      <td class="py-2"><span class="px-2 py-1 rounded-full text-xs ${doctor.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">${doctor.status}</span></td>
      <td class="py-2">
        <button class="text-blue-600 hover:text-blue-800 mr-2" onclick="editDoctor('${doctor.name}')"><i class="fas fa-edit"></i></button>
        <button class="text-red-600 hover:text-red-800" onclick="deleteDoctor('${doctor.name}')"><i class="fas fa-trash"></i></button>
      </td>
    </tr>
  `).join('');
}

// Edit user
function editUser(email) {
  alert(`Edit user: ${email}`);
}

// Delete user
function deleteUser(email) {
  if (confirm(`Are you sure you want to delete user: ${email}?`)) {
    alert('User deleted');
    loadUsers();
  }
}

// Edit doctor
function editDoctor(name) {
  alert(`Edit doctor: ${name}`);
}

// Delete doctor
function deleteDoctor(name) {
  if (confirm(`Are you sure you want to delete doctor: ${name}?`)) {
    alert('Doctor deleted');
    loadDoctors();
  }
}

// Logout
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  window.location.href = 'index.html';
}

// Check authentication
if (!token) {
  window.location.href = 'login.html';
} else {
  // Decode token to check role (simplified)
  const payload = JSON.parse(atob(token.split('.')[1]));
  if (payload.role !== 'admin') {
    window.location.href = 'dashboard.html';
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadUsers();
  loadDoctors();
});
