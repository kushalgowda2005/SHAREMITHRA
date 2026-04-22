// Dashboard Script
document.addEventListener('DOMContentLoaded', () => {
  if (typeof checkTokenValid === 'function' && checkTokenValid()) {
    const userStr = sessionStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      const userNameEl = document.getElementById('userName');
      if (userNameEl) userNameEl.textContent = `Hi, ${user.name}!`;
    }
  } else {
    window.location.href = 'index.html';
  }
  loadUserData();
});

async function loadUserData() {
  const token = sessionStorage.getItem('token');
  if (!token) {
    window.location.href = 'index.html';
    return;
  }

  try {
    const res = await fetch('/api/bookings', {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!res.ok) throw new Error('Bookings fetch failed');

    const bookings = await res.json();
    displayBookings(bookings);
  } catch (err) {
    console.error(err);
    document.getElementById('myBookings').innerHTML = '<p>No bookings found.</p>';
  }
}

function displayBookings(bookings) {
  const container = document.getElementById('myBookings');

  if (!bookings || bookings.length === 0) {
    container.innerHTML = '<p>No bookings yet. <a href="index.html">Browse items</a></p>';
    return;
  }

  container.innerHTML = bookings.map((booking) => `
    <div class="card">
      <img src="${booking.itemImage || (booking.itemTitle ? 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(booking.itemTitle) : 'https://via.placeholder.com/300x200')}" alt="${booking.itemTitle || 'Item'}" style="width:100%; height:150px; object-fit:cover; border-radius:10px;">
      <div class="card-body">
        <h3>${booking.itemTitle || 'Item'}</h3>
        <p><strong>ID:</strong> ${booking._id.slice(-6)}</p>
        <p><strong>Total:</strong> \u20B9${booking.totalPrice || 0}</p>
        <p><strong>Period:</strong> ${booking.startDate} - ${booking.endDate}</p>
        <p><strong>Status:</strong> <span style="color: ${booking.status === 'confirmed' ? 'green' : 'orange'}">${booking.status || 'pending'}</span></p>
        <button class="btn btn-danger" onclick="deleteBooking('${booking._id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

function deleteBooking(id) {
  if (confirm('Delete booking?')) {
    fetch(`/api/bookings/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
    }).then((res) => {
      if (res.ok) location.reload();
      else alert('Delete failed');
    }).catch(() => alert('Network error'));
  }
}
