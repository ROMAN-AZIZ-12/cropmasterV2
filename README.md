# 🌾 CropMaster - Agriculture Management System

A complete full-stack agricultural management and marketplace system built with React, Express.js, and MySQL.

## 📋 Project Status

### ✅ COMPLETED (Ready to Use)
- **Backend**: 100% complete with all 18 API routes
- **Frontend Infrastructure**: Core setup complete (Auth, Routing, API service)
- **Authentication**: Full login/signup for Farmers, Owners, and Buyers
- **Marketplace**: Buyer listing and purchase functionality
- **Database Config**: All connections ready

### 🚀 IN PROGRESS (Follow Implementation Guide)
- Farmer feature pages (8 pages)
- Owner management pages (2 pages)
- Additional UI polish and components

---

## 🛠️ Tech Stack

**Frontend:**
- React 19.2.4
- Vite
- Tailwind CSS v3
- Axios
- React Router DOM v7
- React Context API

**Backend:**
- Node.js + Express.js
- MySQL2
- bcryptjs (password hashing)
- CORS enabled
- Environment variables (dotenv)

**Database:**
- MySQL with 19 tables
- Complete schema with constraints
- One-crop-per-farmland enforcement

---

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14+)
- MySQL Server running
- Create database: `CREATE DATABASE cropmaster;`

1. Clone the repo
2. Create a .env file
3. Copy content from .env.example
4. Add your MySQL credentials
5. Run the project

### Backend Setup

```bash
cd backend

# Install dependencies (already done)
npm install

# Configure environment
# Edit .env file:
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=YOUR_PASSWORD  ← IMPORTANT: Set your MySQL password
# DB_NAME=cropmaster
# PORT=5000

# Start server
node server.js
# Expected output: "Server running on port 5000"
```

### Frontend Setup

```bash
cd frontend

# Install dependencies (already done)
npm install

# Start development server
npm run dev
# Expected output: "Local: http://localhost:5173"

# Build for production
npm run build
```

---

## 🚀 Quick Start

### 1. Start the Backend
```bash
cd backend
node server.js
```
Server will be available at: `http://localhost:5000`

### 2. Start the Frontend
```bash
cd frontend
npm run dev
```
App will be available at: `http://localhost:5173`

### 3. Open Application
Navigate to `http://localhost:5173` in your browser

### 4. Create Test Account
- Click "New Farmer? Sign Up"
- Fill in form:
  - NIC: `12345678901` (unique)
  - Name: `John Farmer`
  - Password: `password123`
  - Age: `35`
  - Mobile: `1234567890`
  - Experience: `10 years`
- Click Register
- Login with same NIC and password

---

## 📁 Project Structure

```
cropmaster-v2/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── routes/
│   │   ├── farmers.js            # Farmer endpoints
│   │   ├── owners.js             # Owner endpoints
│   │   ├── buyers.js             # Buyer endpoints
│   │   ├── farmlands.js          # Farmland management
│   │   ├── crops.js              # Crop management
│   │   ├── diseases.js           # Disease catalog
│   │   ├── hostcrops.js          # Disease reports
│   │   ├── chemicals.js          # Chemical catalog
│   │   ├── chemicalusages.js     # Chemical applications
│   │   ├── machinerys.js         # Machinery catalog
│   │   ├── machineryusages.js    # Machinery usage
│   │   ├── irrigations.js        # Irrigation systems
│   │   ├── harvests.js           # Harvest methods
│   │   ├── storages.js           # Storage facilities
│   │   ├── weather.js            # Weather monitoring
│   │   ├── soils.js              # Soil monitoring
│   │   ├── marketlistings.js     # Marketplace
│   │   ├── transactions.js       # Purchase transactions
│   │   └── persons.js            # Person management
│   ├── server.js                 # Express app setup
│   ├── .env                      # Environment variables
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx     # ✅ Complete
│   │   │   │   ├── SignupFarmer.jsx    # ✅ Complete
│   │   │   │   ├── SignupOwner.jsx     # ✅ Complete
│   │   │   │   └── SignupBuyer.jsx     # ✅ Complete
│   │   │   ├── farmer/
│   │   │   │   ├── FarmerHome.jsx      # ✅ Complete
│   │   │   │   ├── Weather.jsx         # 🚀 TODO
│   │   │   │   ├── Soil.jsx            # 🚀 TODO
│   │   │   │   ├── ReportDisease.jsx   # 🚀 TODO
│   │   │   │   ├── UseChemical.jsx     # 🚀 TODO
│   │   │   │   ├── UseMachine.jsx      # 🚀 TODO
│   │   │   │   ├── Irrigation.jsx      # 🚀 TODO
│   │   │   │   ├── Harvest.jsx         # 🚀 TODO
│   │   │   │   └── Storage.jsx         # 🚀 TODO
│   │   │   ├── owner/
│   │   │   │   ├── OwnerHome.jsx       # ✅ Complete
│   │   │   │   ├── FarmlandManagement.jsx  # 🚀 TODO
│   │   │   │   └── FarmerDetails.jsx       # 🚀 TODO
│   │   │   └── buyer/
│   │   │       └── BuyerHome.jsx       # ✅ Complete
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx      # ✅ Complete
│   │   │   ├── Sidebar.jsx             # 🚀 TODO
│   │   │   └── Navbar.jsx              # 🚀 TODO
│   │   ├── context/
│   │   │   └── AuthContext.jsx         # ✅ Complete
│   │   ├── services/
│   │   │   └── api.js                  # ✅ Complete
│   │   ├── App.jsx                     # ✅ Complete
│   │   ├── main.jsx                    # ✅ Complete
│   │   └── index.css                   # ✅ Complete
│   ├── index.html                      # ✅ Complete
│   ├── tailwind.config.js              # ✅ Complete
│   ├── vite.config.js                  # ✅ Complete
│   └── package.json
│
├── IMPLEMENTATION_GUIDE.md             # Detailed guide for remaining features
└── README.md                           # This file
```

---

## 🎯 Core Features

### 1. **Authentication** ✅
- Login for Farmers, Owners, Buyers
- Signup with validation
- Password hashing with bcryptjs
- Session management with localStorage

### 2. **Farmer Features** (Partial)
- ✅ View assigned farmlands
- ✅ Add crop types
- ✅ Assign crops to farmlands
- 🚀 Weather monitoring
- 🚀 Soil monitoring
- 🚀 Disease reporting
- 🚀 Chemical usage tracking
- 🚀 Machinery usage tracking
- 🚀 Irrigation management
- 🚀 Harvest management
- 🚀 Storage management

### 3. **Owner Features** (Partial)
- ✅ Dashboard with statistics
- ✅ View all farmlands
- 🚀 Create farmlands
- 🚀 Assign farmers to farmlands
- 🚀 Reassign farmers
- 🚀 View farmer details

### 4. **Buyer Features** ✅
- ✅ Browse available crops
- ✅ Purchase crops
- ✅ View purchase history
- ✅ Real-time price calculation

### 5. **Business Logic** ✅
- ✅ One crop per farmland (enforced)
- ✅ Farmer-farmland relationships
- ✅ Transaction management
- ✅ Marketplace status tracking (Available/Sold)

---

## 🔌 API Endpoints Summary

### Auth
- `POST /farmer/login` - Farmer login
- `POST /owner/login` - Owner login
- `POST /buyer/login` - Buyer login
- `POST /farmer/addNew` - Register farmer
- `POST /owner/addNew` - Register owner
- `POST /buyer/addNew` - Register buyer

### Farmlands
- `POST /farmland/addNew` - Create farmland
- `GET /farmland/getAll` - Get all farmlands
- `GET /farmland/getAll/:nic` - Get farmer's farmlands
- `PUT /farmland/updateCrop/:id/:cropId` - Assign crop (ONE CROP RULE)
- `PUT /farmland/updateFarmer/:id/:farmerNic` - Assign/reassign farmer

### Marketplace
- `POST /market/add` - Create listing
- `GET /market/available` - Get available crops
- `POST /transaction/add` - Purchase crop
- `GET /transaction/buyer/:nic` - Get buyer's purchases

[Full API documentation in specification]

---

## 📋 Database Schema

19 tables with proper relationships:
- **User Tables**: Person, Farmer, Owner, Buyer
- **Farmland**: Farmland, Crop
- **Monitoring**: Weather, Soil
- **Disease**: Disease, HostCrop
- **Resources**: Chemical, ChemicalUsage, Machinery, MachineryUsage
- **Operations**: Irrigation, Harvest, Storage
- **Marketplace**: MarketListing, Transaction

---

## 🧪 Testing

### Manual Testing Checklist

1. **Backend Health**
   - [ ] `GET http://localhost:5000/health` returns 200

2. **Authentication**
   - [ ] Can signup as Farmer
   - [ ] Can signup as Owner
   - [ ] Can signup as Buyer
   - [ ] Can login with correct credentials
   - [ ] Cannot login with wrong password
   - [ ] Passwords are hashed in database

3. **Protected Routes**
   - [ ] Cannot access `/farmerhome` without login
   - [ ] Cannot access buyer routes as farmer
   - [ ] Logout clears session

4. **Farmer Features**
   - [ ] Can view assigned farmlands
   - [ ] Can add crop types
   - [ ] Can assign crops (one per farmland)
   - [ ] Cannot assign second crop to same farmland

5. **Owner Features**
   - [ ] Can see dashboard statistics
   - [ ] Can create farmlands
   - [ ] Can create and manage all records

6. **Buyer Features**
   - [ ] Can see available listings
   - [ ] Can purchase crops
   - [ ] Listing status changes to "Sold" after purchase
   - [ ] Purchase appears in history

---

## 🔧 Troubleshooting

### Backend Issues

**Error: "Cannot find module 'mysql2'"**
```bash
cd backend
npm install
```

**Error: "Connection refused on port 5000"**
- Ensure backend is running: `node server.js`
- Check if port 5000 is available

**Error: "Access denied for user 'root'@'localhost'"**
- Update `.env` with correct MySQL password
- Ensure MySQL server is running

### Frontend Issues

**Error: "Cannot find module 'react'"**
```bash
cd frontend
npm install
```

**Error: "Port 5173 already in use"**
```bash
npm run dev -- --port 5174
```

**API calls failing (404/500)**
- Ensure backend is running on `localhost:5000`
- Check browser console for detailed error
- Verify CORS is enabled in backend

---

## 📚 Next Steps

1. **Read**: `IMPLEMENTATION_GUIDE.md` for detailed instructions
2. **Build**: Follow the implementation guide to build remaining pages
3. **Test**: Use testing checklist to verify functionality
4. **Deploy**: Follow deployment section of specification

---

## 🎨 UI/UX Features

- **Responsive Design**: Mobile, tablet, desktop compatible
- **Color Scheme**: Agricultural green theme with complementary colors
- **Form Validation**: Client-side validation with error messages
- **Loading States**: Spinners during async operations
- **Notifications**: Success/error alerts for user feedback
- **Accessibility**: WCAG compliant, keyboard navigation

---

## 📝 License

ISC

---

## 👨‍💼 Support

For implementation questions, refer to `IMPLEMENTATION_GUIDE.md`

For API documentation, see the specification files.

---

**Built with ❤️ for Agricultural Management**
