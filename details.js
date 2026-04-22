// Details page - auto-fill form + summary (like before)
document.addEventListener('DOMContentLoaded', loadBookingDetails);

async function loadBookingDetails() {
  const pendingBookingStr = sessionStorage.getItem('pendingBooking');
  if (!pendingBookingStr) {
    alert('No booking data');
    window.location.href = 'index.html';
    return;
  }
  const booking = JSON.parse(pendingBookingStr);
  populateDetails(booking);
}

function populateDetails(booking) {
  // Auto-fill name from logged-in user
  const userStr = sessionStorage.getItem('user');
  if (userStr) {
    const user = JSON.parse(userStr);
    document.getElementById('name').value = user.name;
  }

  // Booking summary
  document.getElementById('bookingSummary').innerHTML = `
    <div class="card" style="margin-bottom: 2rem;">
      <h3>${booking.itemTitle || 'Item'}</h3>
      <p><strong>Total:</strong> \u20B9${booking.totalPrice?.toLocaleString() || 0}</p>
      <p><strong>Period:</strong> ${new Date(booking.startDate).toLocaleDateString()} - ${new Date(booking.endDate).toLocaleDateString()}</p>
    </div>
  `;

  // Form submit handler
  document.getElementById('detailsForm').onsubmit = saveDetails;
}

function saveDetails(event) {
  event.preventDefault();

  const userDetails = {
    name: document.getElementById('name').value,
    phone: document.getElementById('phone').value,
    address: document.getElementById('address').value
  };

  sessionStorage.setItem('userDetails', JSON.stringify(userDetails));
  window.location.href = 'payment.html';
}
