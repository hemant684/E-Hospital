// Book doctor from home page
function bookDoctor(doctorName, specialty) {
  // Store doctor info in localStorage for appointment booking
  localStorage.setItem('selectedAppointmentDoctor', doctorName);
  localStorage.setItem('selectedAppointmentSpecialty', specialty);

  // Redirect to login, then dashboard will pre-fill appointment modal
  window.location.href = 'login.html?redirect=dashboard-new.html';
}

// Access service (existing function if any, but updating for consistency)
function accessService(page) {
  // Store service info if needed, but for now just navigate
  window.location.href = page;
}

// Other app logic can be added here if needed
