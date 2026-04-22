// ================= PAGE LOAD =================
window.onload = function () {
  if (document.getElementById('listingsGrid')) {
    loadItems();
  }
};

// ================= LOAD ITEMS FROM API =================
async function loadItems() {
  try {
    const url = new URLSearchParams(window.location.search);
    const category = url.get('category') || '';
    const search = url.get('search') || '';

    let apiUrl = '/api/items';
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    if (params.toString()) apiUrl += `?${params}`;

    const res = await fetch(apiUrl);
    if (!res.ok) throw new Error(`API error: ${res.status}`);

    const items = await res.json();
    const grid = document.getElementById('listingsGrid');
    if (!grid) {
      console.error('listingsGrid element not found');
      return;
    }

    if (!items.length) {
      grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: white;">No items found matching your search.</p>';
      return;
    }

    grid.innerHTML = items.map((item) => `
      <div class="card" onclick="openItem('${item._id}')" style="cursor:pointer;">
        <img src="${item.images?.[0] || 'https://via.placeholder.com/350x250?text=No+Image'}" class="card-img" alt="${item.title}" loading="lazy">
        <div class="card-body">
          <h3>${item.title}</h3>
          <p>${item.description?.substring(0, 100)}...</p>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span class="card-price">\u20B9${item.price}/day</span>
            ${item.owner ? `<small>by ${item.owner.name}</small>` : ''}
          </div>
        </div>
      </div>
    `).join('');

  } catch (err) {
    console.error('Load items error:', err.message || err);
    const grid = document.getElementById('listingsGrid');
    if (grid) {
      grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: white;">Failed to load items. Please try again.</p>';
    }
  }
}

// ================= OPEN ITEM DETAIL =================
function openItem(id) {
  window.location.href = `item.html?id=${id}`;
}

// ================= SEARCH FUNCTIONALITY =================
function searchItems() {
  const searchInput = document.getElementById('searchInput').value;
  const categoryFilter = document.getElementById('categoryFilter').value;

  const params = new URLSearchParams();
  if (searchInput) params.set('search', searchInput);
  if (categoryFilter) params.set('category', categoryFilter);

  window.location.search = params.toString();
}

// Search on Enter
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') searchItems();
    });
  }
});
