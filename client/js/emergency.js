// Emergency page JavaScript

// Check authentication
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

function isAuthenticated() {
  return !!token;
}

// Redirect to login if not authenticated
if (!isAuthenticated()) {
  window.location.href = 'login.html?redirect=emergency.html';
}

// Logout function
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

// User location
let userLocation = null;

// Get user location
async function getUserLocation() {
  if (!navigator.geolocation) {
    alert('Geolocation is not supported by this browser.');
    return;
  }

  const locationStatus = document.getElementById('location-status');
  locationStatus.textContent = 'Getting your location...';

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      userLocation = {
        lat: position.coords.latitude,
        lng: position.coords.longitude
      };

      // Reverse geocode to get address
      try {
        const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${userLocation.lat}&longitude=${userLocation.lng}&localityLanguage=en`);
        const data = await response.json();
        const address = `${data.city}, ${data.principalSubdivision}, ${data.countryName}`;
        document.getElementById('visit-location').value = address;
        locationStatus.textContent = 'Location obtained successfully.';
      } catch (error) {
        console.error('Error reverse geocoding:', error);
        document.getElementById('visit-location').value = `${userLocation.lat}, ${userLocation.lng}`;
        locationStatus.textContent = 'Location coordinates obtained.';
      }
    },
    (error) => {
      console.error('Error getting location:', error);
      locationStatus.textContent = 'Failed to get location. Please enter manually.';
      alert('Unable to get your location. Please enter your address manually.');
    }
  );
}

// Quick request button
document.getElementById('quick-request-btn').addEventListener('click', () => {
  // Scroll to form
  document.getElementById('home-visit-form').scrollIntoView({ behavior: 'smooth' });
  // Set urgency to emergency
  document.getElementById('visit-urgency').value = 'emergency';
  // Focus on description
  document.getElementById('visit-description').focus();
});

// Book service from Home Medical Services section
function bookService(serviceType) {
  // Scroll to form
  document.getElementById('home-visit-form').scrollIntoView({ behavior: 'smooth' });
  // Set service type
  document.getElementById('visit-type').value = serviceType;
  // Clear description
  document.getElementById('visit-description').value = '';
  // Focus on description
  document.getElementById('visit-description').focus();
}

// Book service from Common Conditions section
function bookCondition(condition) {
  // Scroll to form
  document.getElementById('home-visit-form').scrollIntoView({ behavior: 'smooth' });
  // Set service type based on condition mapping
  const conditionMap = {
    fever: 'doctor',
    wound: 'nurse',
    injection: 'nurse',
    vital: 'nurse'
  };
  const serviceType = conditionMap[condition] || 'doctor';
  document.getElementById('visit-type').value = serviceType;
  // Set description
  document.getElementById('visit-description').value = `Requesting assistance for ${condition.replace('-', ' ')}`;
  // Focus on description
  document.getElementById('visit-description').focus();
}

// Get location button
document.getElementById('get-location-btn').addEventListener('click', getUserLocation);

// Find professionals
document.getElementById('find-professionals-btn').addEventListener('click', async () => {
  const serviceType = document.getElementById('service-type').value;
  if (!serviceType) {
    alert('Please select a service type first.');
    return;
  }

  if (!userLocation) {
    alert('Please get your location first.');
    return;
  }

  const resultsDiv = document.getElementById('professionals-results');
  resultsDiv.innerHTML = '<div class="text-center text-blue-600"><i class="fas fa-spinner fa-spin mr-2"></i>Finding available professionals...</div>';

  try {
    // This would normally call the server API, but for demo, we'll simulate
    const mockProfessionals = [
      { name: 'Dr. John Smith', type: 'Doctor', distance: '2.3 km', rating: 4.8, available: true },
      { name: 'Nurse Sarah Johnson', type: 'Nurse', distance: '1.8 km', rating: 4.9, available: true },
      { name: 'Dr. Mike Wilson', type: 'Doctor', distance: '3.1 km', rating: 4.7, available: false }
    ];

    setTimeout(() => {
      resultsDiv.innerHTML = mockProfessionals.map(prof => `
        <div class="bg-white p-4 rounded-lg shadow-md border">
          <div class="flex justify-between items-start">
            <div>
              <h3 class="font-semibold">${prof.name}</h3>
              <p class="text-sm text-gray-600">${prof.type} • ${prof.distance} away</p>
              <div class="flex items-center mt-1">
                <div class="flex text-yellow-400">
                  ${Array(5).fill().map((_, i) => `<i class="fas fa-star ${i < Math.floor(prof.rating) ? '' : 'text-gray-300'}"></i>`).join('')}
                </div>
                <span class="text-sm text-gray-600 ml-2">${prof.rating}</span>
              </div>
            </div>
            <button class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-300 ${prof.available ? '' : 'opacity-50 cursor-not-allowed'}" ${prof.available ? `onclick="requestProfessional('${prof.name}', '${prof.type}')"` : 'disabled'}>
              ${prof.available ? 'Request' : 'Unavailable'}
            </button>
          </div>
        </div>
      `).join('');
    }, 2000);
  } catch (error) {
    console.error('Error finding professionals:', error);
    resultsDiv.innerHTML = '<div class="text-center text-red-600">Error finding professionals. Please try again.</div>';
  }
});

// Request professional
function requestProfessional(profName, profType) {
  // Scroll to form and pre-fill
  document.getElementById('home-visit-form').scrollIntoView({ behavior: 'smooth' });
  document.getElementById('visit-type').value = profType.toLowerCase();
  document.getElementById('visit-description').value = `Requesting ${profType}: ${profName}`;
  document.getElementById('visit-description').focus();
}

// Home visit form submission
document.getElementById('home-visit-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!userLocation) {
    alert('Please get your location first.');
    return;
  }

  const type = document.getElementById('visit-type').value;
  const description = document.getElementById('visit-description').value;
  const location = document.getElementById('visit-location').value;
  const urgency = document.getElementById('visit-urgency').value;

  const requestStatus = document.getElementById('request-status');
  requestStatus.classList.remove('hidden');
  requestStatus.innerHTML = '<div class="text-blue-600"><i class="fas fa-spinner fa-spin mr-2"></i>Submitting your request...</div>';

  try {
    // Determine endpoint based on type
    const endpoint = type === 'first-aid' ? '/api/emergencies' : '/api/appointments';
    const body = type === 'first-aid' ? {
      emergencyType: 'first-aid',
      description,
      location: `${userLocation.lat},${userLocation.lng}`,
      severity: urgency
    } : {
      type: 'home-visit',
      description,
      location: `${userLocation.lat},${userLocation.lng}`,
      urgency,
      doctor: null // For general request
    };

    const response = await fetch(`http://localhost:3000${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-auth-token': token,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (response.ok) {
      requestStatus.innerHTML = `
        <div class="text-green-600">
          <i class="fas fa-check-circle mr-2"></i>Request submitted successfully!
          <br><small>Request ID: ${data._id || 'Generated'}</small>
          <br><small>Estimated response time: ${urgency === 'emergency' ? '30 minutes' : urgency === 'urgent' ? '1 hour' : '2 hours'}</small>
          <br><small>You will receive a confirmation call shortly.</small>
        </div>
      `;
      // Reset form
      e.target.reset();
    } else {
      requestStatus.innerHTML = `<div class="text-red-600"><i class="fas fa-exclamation-triangle mr-2"></i>${data.msg || 'Failed to submit request'}</div>`;
    }
  } catch (error) {
    console.error('Error submitting request:', error);
    requestStatus.innerHTML = '<div class="text-red-600"><i class="fas fa-exclamation-triangle mr-2"></i>Network error. Please try again.</div>';
  }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Auto-get location on page load
  getUserLocation();
});
