import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAvailableListings, getBuyerTransactions, createTransaction } from '../../services/api';

export default function BuyerHome() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buyingId, setBuyingId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      console.log('Fetching available listings');
      const listingsRes = await getAvailableListings();
      console.log('Listings response:', listingsRes.data);
      
      console.log('Fetching buyer transactions for:', auth.nic);
      const purchasesRes = await getBuyerTransactions(auth.nic);
      console.log('Purchases response:', purchasesRes.data);

      setListings(listingsRes.data.data || []);
      setPurchases(purchasesRes.data.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load marketplace data');
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = async (listing) => {
    setBuyingId(listing.listingid);
    const totalAmount = listing.quantity * listing.price_per_unit;
    const purchaseData = {
      listingid: listing.listingid,
      buyernic: auth.nic,
      crop_name: listing.crop_name,
      quantity: listing.quantity,
      total_amount: totalAmount,
      txn_date: new Date().toISOString().split('T')[0]
    };
    console.log('Purchase data:', purchaseData);
    
    try {
      await createTransaction(purchaseData);
      alert('Purchase Successful!');
      fetchData();
    } catch (err) {
      console.error('Purchase error:', err);
      alert(err.response?.data?.message || 'Purchase failed');
    } finally {
      setBuyingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen page-wrapper flex flex-col items-center justify-center gap-4">
        <div className="spinner"></div>
        <p className="text-stone/60 text-sm">Loading marketplace...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper min-h-screen">
      {/* Navbar */}
      <nav className="topnav">
        <div>
          <div className="nav-title">🛒 Crop Marketplace</div>
          <div className="nav-subtitle">Welcome, {auth.userName}</div>
        </div>
        <button onClick={handleLogout} className="btn-primary-sm" style={{ background: 'linear-gradient(135deg, #E63946, #B41E35)' }}>
          Logout
        </button>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {error && <div className="alert-error mb-8 fade-in">{error}</div>}

        {/* Available Crops Section */}
        <div className="mb-16 fade-in">
          <h2 className="font-display text-3xl font-bold text-stone mb-8">Available Crops</h2>
          {listings.length === 0 ? (
            <div className="card text-center py-16 bg-gradient-to-br from-light to-smoke">
              <div className="text-6xl mb-4">🌾</div>
              <p className="text-stone/60 text-lg">No crops available in the marketplace yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map(listing => (
                <div key={listing.listingid} className="card hover:shadow-2xl hover:scale-105 transition-all bg-gradient-to-br from-white to-light/20 overflow-hidden border border-light/50">
                  <div className="mb-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-display text-xl font-bold text-stone flex-1">{listing.crop_name}</h3>
                      <span className="bg-gradient-to-r from-secondary to-primary text-white text-xs px-3 py-1.5 rounded-full font-bold shadow-md">Available</span>
                    </div>
                    <p className="text-xs text-stone/60 font-mono bg-smoke/50 px-2 py-1 rounded inline-block">👨‍🌾 {listing.farmernic}</p>
                  </div>

                  <div className="space-y-3 mb-4 py-4 border-y border-light">
                    <div className="flex justify-between text-sm">
                      <span className="text-stone/60 font-medium">📦 Quantity</span>
                      <span className="font-bold text-stone">{listing.quantity} kg</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-stone/60 font-medium">💰 Price/Unit</span>
                      <span className="font-bold text-stone">Rs. {listing.price_per_unit}</span>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 mb-4 border-2 border-green-200 shadow-sm">
                    <div className="text-xs text-stone/60 mb-1 font-semibold">Total Value</div>
                    <p className="font-display font-bold text-primary text-2xl font-mono">
                      Rs. {(listing.quantity * listing.price_per_unit).toFixed(2)}
                    </p>
                  </div>

                  <div className="flex justify-between items-center text-xs text-stone/60 mb-4 pb-4 border-b border-light">
                    <span>📅 Listed: {listing.listing_date}</span>
                  </div>

                  <button
                    onClick={() => handleBuy(listing)}
                    disabled={buyingId === listing.listingid}
                    className="btn-primary w-full py-3 text-base font-bold transition-all transform hover:scale-105"
                    style={{
                      background: buyingId === listing.listingid 
                        ? '#D8F3DC' 
                        : 'linear-gradient(135deg, #52B788, #2D6A4F)'
                    }}
                  >
                    {buyingId === listing.listingid ? '⏳ Processing...' : '🛒 Buy Now'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Purchase History Section */}
        <div className="fade-in">
          <h2 className="font-display text-3xl font-bold text-stone mb-8">Your Purchase History</h2>
          {purchases.length === 0 ? (
            <div className="card text-center py-16 bg-gradient-to-br from-light to-smoke">
              <div className="text-6xl mb-4">📦</div>
              <p className="text-stone/60 text-lg">You haven't purchased any crops yet.</p>
            </div>
          ) : (
            <div className="card overflow-hidden shadow-lg">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-primary to-secondary text-white">
                      <th className="px-6 py-4 text-left font-bold">🌾 Crop Name</th>
                      <th className="px-6 py-4 text-left font-bold">📦 Quantity (kg)</th>
                      <th className="px-6 py-4 text-left font-bold">💵 Total Amount</th>
                      <th className="px-6 py-4 text-left font-bold">📅 Transaction Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchases.map((purchase, index) => (
                      <tr key={purchase.txn_id || index} className="border-b border-light hover:bg-green-50/50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-stone">{purchase.crop_name}</td>
                        <td className="px-6 py-4 text-stone font-medium">{purchase.quantity}</td>
                        <td className="px-6 py-4 font-mono font-bold text-primary text-lg">Rs. {purchase.total_amount.toFixed(2)}</td>
                        <td className="px-6 py-4 text-stone/80 text-sm">{purchase.txn_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-0 px-6 py-4 bg-gradient-to-r from-primary/10 to-secondary/10 border-t-2 border-primary/20 flex items-center justify-between">
                <p className="text-stone font-bold text-lg">Total Transactions</p>
                <span className="bg-gradient-to-r from-primary to-secondary text-white rounded-full px-4 py-2 font-mono font-bold shadow-md">{purchases.length}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

