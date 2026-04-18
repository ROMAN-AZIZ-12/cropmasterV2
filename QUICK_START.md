# CropMaster - Quick Reference Guide

## 📌 Most Important Setup Step

**Before running ANYTHING, update the backend `.env` file:**

```bash
cd backend
# Edit .env - Set your MySQL password:
DB_PASSWORD=YOUR_MYSQL_PASSWORD
```

---

## ⚡ Quick Start (3 Steps)

### Step 1: Start Backend
```bash
cd backend
npm start
# or: node server.js
```
Expected: `Server running on port 5000`

### Step 2: Start Frontend (New Terminal)
```bash
cd frontend
npm run dev
```
Expected: `Local: http://localhost:5173`

### Step 3: Open Browser
Visit: `http://localhost:5173`

---

## ✅ Completed Files (Ready to Use)

### Backend
- `backend/server.js` - Express app
- `backend/config/db.js` - Database connector
- `backend/routes/*` - All 18 API route files
- `backend/.env` - Environment config (UPDATE PASSWORD!)

### Frontend Core
- `src/App.jsx` - Main routing
- `src/main.jsx` - Entry point
- `src/index.css` - Global styles
- `src/context/AuthContext.jsx` - State management
- `src/services/api.js` - API client
- `src/components/ProtectedRoute.jsx` - Auth guard

### Frontend Pages (Ready)
- `src/pages/auth/Login.jsx` ✅
- `src/pages/auth/SignupFarmer.jsx` ✅
- `src/pages/auth/SignupOwner.jsx` ✅
- `src/pages/auth/SignupBuyer.jsx` ✅
- `src/pages/buyer/BuyerHome.jsx` ✅ (Full marketplace)
- `src/pages/farmer/FarmerHome.jsx` ✅
- `src/pages/owner/OwnerHome.jsx` ✅

---

## 🚀 To-Do (Follow Implementation Guide)

### Farmer Pages (8 files)
- [ ] `src/pages/farmer/Weather.jsx`
- [ ] `src/pages/farmer/Soil.jsx`
- [ ] `src/pages/farmer/ReportDisease.jsx`
- [ ] `src/pages/farmer/UseChemical.jsx`
- [ ] `src/pages/farmer/UseMachine.jsx`
- [ ] `src/pages/farmer/Irrigation.jsx`
- [ ] `src/pages/farmer/Harvest.jsx`
- [ ] `src/pages/farmer/Storage.jsx`

### Owner Pages (2 files)
- [ ] `src/pages/owner/FarmlandManagement.jsx`
- [ ] `src/pages/owner/FarmerDetails.jsx`

### Shared Components (Optional)
- [ ] `src/components/Sidebar.jsx`
- [ ] `src/components/Navbar.jsx`

---

## 🎯 Test User Credentials

### Create While Running

**Farmer Signup:**
- NIC: `12345678901`
- Name: `Test Farmer`
- Password: `password123`

**Login as Farmer:**
- NIC: `12345678901`
- Password: `password123`

Same pattern for Owner and Buyer.

---

## 🔑 Key Files to Know

| File | Purpose |
|------|---------|
| `backend/server.js` | Express server entry point |
| `backend/routes/` | All API endpoints |
| `frontend/src/App.jsx` | React routing setup |
| `frontend/src/services/api.js` | All API calls (COPY & USE) |
| `frontend/src/context/AuthContext.jsx` | User state management |
| `README.md` | Full project documentation |
| `IMPLEMENTATION_GUIDE.md` | Step-by-step feature guide |

---

## 💻 Commands Reference

```bash
# Backend
cd backend
npm install              # Install dependencies
npm start               # Run server
npm run dev             # Run server (same as start)

# Frontend
cd frontend
npm install             # Install dependencies
npm run dev             # Start dev server
npm run build           # Build for production
npm run lint            # Check code quality
npm run preview         # Preview production build
```

---

## 🐛 Common Issues & Fixes

### "Cannot connect to database"
- Check MySQL is running
- Update `backend/.env` with correct password
- Verify database `cropmaster` exists

### "Port 5000 already in use"
- Kill process on port 5000
- Or change PORT in `.env`

### "Cannot find module 'mysql2'"
- Run: `cd backend && npm install`

### "API returning 404"
- Ensure backend is running on `http://localhost:5000`
- Check URL in `src/services/api.js` matches

### "Login not working"
- Check network tab in DevTools (should show `POST /farmer/login`)
- Check browser console for errors
- Verify credentials match signup data

---

## 📊 API Health Check

**Test backend is working:**
```bash
curl http://localhost:5000/health
# Should return: {"success":true,"message":"Server is running"}
```

---

## 🎨 Color Theme Reference

Use these colors in new components:

```javascript
primary:     '#2D6A4F'  // Dark green
secondary:   '#52B788'  // Light green
light:       '#B7E4C7'  // Very light green
background: '#F0FFF4'  // Off-white green
dark:       '#1B4332'  // Very dark green
error:      '#DC2626'  // Red
warning:    '#D97706'  // Yellow
```

---

## 📁 File Structure Quick Reference

```
Create new farmer page:
src/pages/farmer/Weather.jsx          ← Create here

Copy this pattern:
function Weather() {
  const [farmlands, setFarmlands] = useState([]);
  const [selectedFarmland, setSelectedFarmland] = useState('');
  
  useEffect(() => {
    fetchFarmlands();
  }, []);
  
  const fetchFarmlands = async () => {
    const response = await getFarmlandsByFarmerNIC(auth.nic);
    setFarmlands(response.data.data || []);
  };
  
  return (
    <div className="min-h-screen bg-background">
      {/* Use className utilities from index.css */}
    </div>
  );
}
```

---

## 🚀 Deployment Notes

- Backend: Change `DB_HOST` and `CORS` for production
- Frontend: Build with `npm run build`
- Serve `dist/` folder on static host
- Use environment variables for API URL

---

## 📞 Need Help?

1. Check `README.md` for full documentation
2. Check `IMPLEMENTATION_GUIDE.md` for feature details
3. Look at existing pages for patterns
4. Check browser DevTools console for errors
5. Check backend server logs for API errors

---

**Tip:** Keep this file open while developing!
