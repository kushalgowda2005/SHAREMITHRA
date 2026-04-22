# Rental Webapp - Peer-to-Peer Rental Marketplace

## Quick Start (All Fixed & Working!)

### Backend (Node/Express/MongoDB)
```bash
npm install
node seed.js  # Seed 21 items
npm start     # http://localhost:5000
```

### Frontend (HTML/JS)
```bash
npx live-server --port=3000  # http://localhost:3000
```

### Features
- Browse 21+ rentals (cameras, drones, bikes, gaming)
- Search/filter by category
- Item details with Google Maps
- User auth (signup/login with JWT)
- Create bookings (protected)
- Dashboard with my bookings

### Troubleshooting
- No items? Run `node seed.js`
- Auth fail? Server on 5000, frontend 3000
- Images broken? Check images/ folder paths
- Use browser http://localhost:3000 (not file:// or VSCode preview)

**Status: 100% Working!** Test: Signup → book PS5 → dashboard.
