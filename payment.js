// ================= PAYMENT PAGE SCRIPT =================
document.addEventListener('DOMContentLoaded', () => {
  loadPaymentPage();
});

function loadPaymentPage() {
  const pendingBookingStr = sessionStorage.getItem('pendingBooking');
  if (!pendingBookingStr) {
    alert('No pending booking found.');
    window.location.href = 'dashboard.html';
    return;
  }

  const booking = JSON.parse(pendingBookingStr);
  const totalEl = document.getElementById('totalAmount');
  if (totalEl) totalEl.textContent = `\u20B9${booking.totalPrice?.toLocaleString() || 0}`;
  document.getElementById('itemTitle').textContent = booking.itemTitle || 'Item';
}

function selectPayment() {
  const method = document.querySelector('input[name="payment"]:checked')?.value;
  if (!method) return alert('Please select a payment method');

  const section = document.getElementById('paymentSection');

  const paymentConfigs = {
    UPI: `
      <h3>UPI Payment</h3>
      <img src="images/UPI.jpeg" style="width:200px; margin:20px 0; border-radius:10px;">
      <p><strong>UPI ID:</strong> sharemithra@ybl</p>
      <button class="btn btn-primary w-full" onclick="confirmPayment('UPI')">I've Paid - Confirm</button>
    `,
    Card: `
      <h3>Credit/Debit Card</h3>
      <div class="form-group">
        <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19">
      </div>
      <div class="date-time-grid">
        <input type="text" id="expiry" placeholder="MM/YY" maxlength="5">
        <input type="text" id="cvv" placeholder="123" maxlength="3">
      </div>
      <button class="btn btn-primary w-full" onclick="confirmPayment('Card')">Pay Securely</button>
    `,
    Cash: `
      <h3>Cash on Delivery</h3>
      <p>Pay when you pickup the item.</p>
      <button class="btn btn-primary w-full" onclick="confirmPayment('Cash')">Confirm Booking</button>
    `
  };

  section.innerHTML = paymentConfigs[method];
}

async function confirmPayment(method) {
  const pendingBookingStr = sessionStorage.getItem('pendingBooking');
  const booking = JSON.parse(pendingBookingStr);
  const token = sessionStorage.getItem('token');

  try {
    const res = await fetch('/api/bookings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ ...booking, paymentMethod: method, status: method === 'Cash' ? 'pending_payment' : 'confirmed' })
    });

    if (res.ok) {
      alert('Payment confirmed! Check dashboard.');
      sessionStorage.removeItem('pendingBooking');
      window.location.href = 'dashboard.html';
    } else {
      const err = await res.json();
      alert(`Error: ${err.error || 'Update failed'}`);
    }
  } catch (err) {
    alert('Network error. Please try again.');
  }
}
