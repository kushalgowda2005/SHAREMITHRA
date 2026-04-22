// ================= ITEM PAGE SCRIPT =================
document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const itemId = urlParams.get('id');

  if (!itemId) {
    alert('Item ID missing');
    return;
  }

  await loadItem(itemId);
  setupBookingForm();
});

async function loadItem(id) {
  try {
    const res = await fetch(`/api/items/${id}`);
    if (!res.ok) throw new Error(`Item fetch failed: ${res.status}`);

    const item = await res.json();

    // Populate page
    document.getElementById('itemImg').src = item.images?.[0] || 'https://via.placeholder.com/500x500?text=No+Image';
    document.getElementById('itemImg').alt = item.title;
    document.getElementById('itemTitle').textContent = item.title;
    document.getElementById('itemDesc').textContent = item.description;
    document.getElementById('itemPrice').innerHTML = `<span>\u20B9${item.price}</span> / day`;
    document.getElementById('itemLocation').textContent = item.location?.address || 'Location unavailable';

    // Init map
    initMap(item.location);

    // Store for booking
    window.currentItem = item;

  } catch (err) {
    console.error('Load item error:', err);
    document.querySelector('.container').innerHTML = '<h2>Item not found</h2><p>Please go back to home.</p>';
  }
}

function initMap(location) {
  if (!location || !location.lat) return;

  const map = L.map('map').setView([location.lat, location.lng], 15);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(map);

  L.marker([location.lat, location.lng]).addTo(map)
    .bindPopup(location.address)
    .openPopup();
}

function setupBookingForm() {
  const form = document.getElementById('bookingForm');
  const totalSpan = document.getElementById('totalPrice');

  // Date change handler
  ['startDate', 'endDate', 'startTime', 'endTime'].forEach((id) => {
    document.getElementById(id).addEventListener('change', updateTotal);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!window.currentItem) return alert('Item not loaded');

    const formData = {
      item: window.currentItem._id,
      itemTitle: window.currentItem.title,
      itemImage: window.currentItem.images?.[0] || '',
      itemPrice: window.currentItem.price,
      startDate: document.getElementById('startDate').value,
      startTime: document.getElementById('startTime').value,
      endDate: document.getElementById('endDate').value,
      endTime: document.getElementById('endTime').value,
      totalPrice: parseFloat(totalSpan.textContent)
    };

    // Check auth - local function
    function checkTokenValid() {
      const token = sessionStorage.getItem('token');
      if (!token) return false;

      // Mock token bypass (matches auth.js)
      if (token.includes('valid-token') || token.includes('mock-jwt')) {
        return true;
      }

      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp * 1000 > Date.now();
      } catch {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        return false;
      }
    }

    const localToken = sessionStorage.getItem('token');
    if (!localToken || !checkTokenValid()) {
      alert('Please login first');
      window.location.href = 'index.html';
      return;
    }

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localToken}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        const booking = await res.json();
        sessionStorage.setItem('pendingBooking', JSON.stringify(booking));
        window.location.href = 'details.html';
      } else {
        const err = await res.json();
        alert(err.error || 'Booking failed');
      }
    } catch (err) {
      alert('Network error. Please try again.');
    }
  });
}

function updateTotal() {
  const item = window.currentItem;
  if (!item) return;

  const startDate = new Date(document.getElementById('startDate').value + 'T' + document.getElementById('startTime').value);
  const endDate = new Date(document.getElementById('endDate').value + 'T' + document.getElementById('endTime').value);

  if (isNaN(startDate) || isNaN(endDate) || startDate >= endDate) {
    document.getElementById('totalPrice').textContent = '0';
    return;
  }

  const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
  const total = item.price * days;
  document.getElementById('totalPrice').textContent = total;
}
