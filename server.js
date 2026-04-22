const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(cors({ origin: true, credentials: true }));
app.use(express.static(__dirname));

const PORT = process.env.PORT || 5000;
const ITEMS_PATH = path.join(__dirname, 'data.json');
const USERS_PATH = path.join(__dirname, 'users.json');
const BOOKINGS_PATH = path.join(__dirname, 'bookings.json');

let itemsData = [];
let usersData = [];
let bookingsData = [];

const ownerMap = {
  user1: { name: 'Rajesh K' },
  user2: { name: 'Priya S' },
  user3: { name: 'Amit M' },
  user4: { name: 'Neha R' },
  user5: { name: 'Vikram P' },
  user6: { name: 'Sneha D' },
  user7: { name: 'Kiran B' },
  user8: { name: 'Lakshmi N' },
  user9: { name: 'Arjun T' },
  user10: { name: 'Divya G' }
};

function readJsonFile(filePath, fallbackValue) {
  try {
    if (!fs.existsSync(filePath)) return fallbackValue;
    const rawData = fs.readFileSync(filePath, 'utf8').trim();
    return rawData ? JSON.parse(rawData) : fallbackValue;
  } catch (err) {
    console.error(`Error reading ${path.basename(filePath)}:`, err);
    return fallbackValue;
  }
}

function writeJsonFile(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email
  };
}

function createToken(user) {
  return `valid-token-${user.id}`;
}

function getUserFromToken(token) {
  if (!token || !token.startsWith('valid-token-')) return null;
  const userId = token.replace('valid-token-', '');
  return usersData.find((user) => user.id === userId) || null;
}

function loadItems() {
  try {
    const jsonItems = readJsonFile(ITEMS_PATH, []);
    itemsData = jsonItems.map((item) => ({
      _id: `item${item.id}`,
      title: item.title,
      description: item.description,
      price: item.price,
      category: item.category,
      location: item.location,
      images: item.images,
      owner: ownerMap[item.owner] || { name: 'Anonymous' }
    }));
    console.log(`Loaded ${itemsData.length} items from data.json`);
  } catch (err) {
    console.error('Error loading data.json:', err);
    itemsData = [];
  }
}

function loadUsers() {
  usersData = readJsonFile(USERS_PATH, []);
  console.log(`Loaded ${usersData.length} users from users.json`);
}

function loadBookings() {
  bookingsData = readJsonFile(BOOKINGS_PATH, []);
  console.log(`Loaded ${bookingsData.length} bookings from bookings.json`);
}

function saveBookings() {
  writeJsonFile(BOOKINGS_PATH, bookingsData);
}

function getBookingItemDetails(booking) {
  const item = itemsData.find((entry) => entry._id === booking.item);

  return {
    itemTitle: booking.itemTitle || item?.title || 'Item',
    itemImage: booking.itemImage || item?.images?.[0] || ''
  };
}

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  const user = getUserFromToken(token);

  if (!user) {
    return res.status(401).json({ error: 'Please login with a valid account' });
  }

  req.user = sanitizeUser(user);
  next();
};

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = usersData.find(
    (entry) => entry.email.toLowerCase() === email.toLowerCase() && entry.password === password
  );

  if (!user) {
    return res.status(401).json({ error: 'Account not found. Please sign up first.' });
  }

  return res.json({
    token: createToken(user),
    user: sanitizeUser(user)
  });
});

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  const existingUser = usersData.find((entry) => entry.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const user = {
    id: `user${Date.now()}`,
    name: name.trim(),
    email: email.trim(),
    password
  };

  usersData.push(user);
  writeJsonFile(USERS_PATH, usersData);

  return res.status(201).json({
    token: createToken(user),
    user: sanitizeUser(user)
  });
});

app.get('/api/items', (req, res) => {
  try {
    let items = [...itemsData];
    const search = req.query.search?.toLowerCase();

    if (search) {
      items = items.filter((item) =>
        item.title.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search)
      );
    }

    const category = req.query.category;
    if (category) {
      items = items.filter((item) => item.category === category);
    }

    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load items' });
  }
});

app.get('/api/items/:id', (req, res) => {
  try {
    const item = itemsData.find((entry) => entry._id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: 'Item fetch failed' });
  }
});

app.post('/api/bookings', authMiddleware, (req, res) => {
  try {
    const itemDetails = getBookingItemDetails(req.body);
    const booking = {
      _id: `booking${Date.now()}`,
      ...req.body,
      ...itemDetails,
      user: req.user.id,
      userName: req.user.name,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    bookingsData.push(booking);
    saveBookings();
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ error: 'Booking failed' });
  }
});

app.put('/api/bookings', authMiddleware, (req, res) => {
  try {
    const index = bookingsData.findIndex((booking) => booking._id === req.body._id && booking.user === req.user.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const itemDetails = getBookingItemDetails(req.body);
    bookingsData[index] = {
      ...bookingsData[index],
      ...req.body,
      ...itemDetails,
      user: req.user.id,
      userName: req.user.name,
      updatedAt: new Date().toISOString()
    };

    saveBookings();
    return res.json(bookingsData[index]);
  } catch (error) {
    return res.status(500).json({ error: 'Update failed' });
  }
});

app.get('/api/bookings', authMiddleware, (req, res) => {
  const userBookings = bookingsData
    .filter((booking) => booking.user === req.user.id)
    .map((booking) => ({
      ...booking,
      ...getBookingItemDetails(booking)
    }));
  res.json(userBookings);
});

app.delete('/api/bookings/:id', authMiddleware, (req, res) => {
  const index = bookingsData.findIndex(
    (booking) => booking._id === req.params.id && booking.user === req.user.id
  );

  if (index === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  bookingsData.splice(index, 1);
  saveBookings();
  return res.json({ message: 'Deleted' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

loadItems();
loadUsers();
loadBookings();
app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
