import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import confetti from "canvas-confetti";
import {
  Pill,
  Search,
  MapPin,
  Truck,
  CheckCircle2,
  AlertTriangle,
  ShoppingCart,
  Plus,
  Minus,
  CreditCard,
  QrCode,
  Store,
  Clock,
  ArrowRight
} from "lucide-react";

export default function MedicineSearchPage({ setActiveTab }) {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [medicines, setMedicines] = useState([]);
  const [selectedMedicineName, setSelectedMedicineName] = useState("Amoxicillin Bolus 1500mg");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [suppliersForMed, setSuppliersForMed] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);

  // Cart & Checkout State
  const [cartItem, setCartItem] = useState(null); // { medicine, supplier, quantity: 1 }
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [deliveryType, setDeliveryType] = useState("home_delivery");
  const [address, setAddress] = useState("Village Daurala, Near Sugar Mill");
  const [district, setDistrict] = useState("Meerut");
  const [pincode, setPincode] = useState("250221");
  const [orderSuccess, setOrderSuccess] = useState(null);

  useEffect(() => {
    loadMedicines();
  }, [categoryFilter]);

  useEffect(() => {
    if (selectedMedicineName) {
      searchSuppliers(selectedMedicineName);
    }
  }, [selectedMedicineName]);

  const loadMedicines = async () => {
    try {
      const res = await api.getMedicines({ category: categoryFilter });
      if (res.success) {
        setMedicines(res.medicines);
        if (res.medicines.length && !selectedMedicineName) {
          setSelectedMedicineName(res.medicines[0].name);
        }
      }
    } catch (err) {
      console.warn("Error loading medicines:", err);
    }
  };

  const searchSuppliers = async (medName) => {
    setLoadingSuppliers(true);
    try {
      const res = await api.searchSuppliersForMedicine(medName, 28.9845, 77.7064);
      if (res.success) {
        setSuppliersForMed(res.suppliers || []);
      }
    } catch (err) {
      console.warn(err);
    } finally {
      setLoadingSuppliers(false);
    }
  };

  const handleAddToCart = (medName, supplier) => {
    const med = medicines.find(m => m.name === medName);
    setCartItem({
      medicine: med || { name: medName, price: supplier.unitPrice },
      supplier,
      quantity: 1
    });
    setShowCheckoutModal(true);
    setOrderSuccess(null);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!cartItem) return;

    try {
      const res = await api.createOrder({
        supplierId: cartItem.supplier.supplierId,
        items: [
          {
            medicineId: cartItem.medicine._id || cartItem.medicine.id,
            medicineName: cartItem.medicine.name,
            quantity: cartItem.quantity
          }
        ],
        deliveryType,
        deliveryAddress: {
          address,
          village: "Daurala",
          district,
          state: "Uttar Pradesh",
          pincode,
          phone: user?.phone || "9876500001"
        },
        paymentMethod: "demo_pay"
      });

      if (res.success) {
        setOrderSuccess(res.order);
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        // Refresh supplier live stock
        searchSuppliers(selectedMedicineName);
      }
    } catch (err) {
      alert("Order error: " + err.message);
    }
  };

  const selectedMedObj = medicines.find(m => m.name === selectedMedicineName);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs sm:text-sm">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-2 text-blue-300 text-xs font-bold uppercase tracking-wider mb-1">
          <Pill className="w-4 h-4" /> 100% Live Veterinary Pharmacy Visibility
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">
          {language === "hi" ? "दवा खोजें एवं लाइव स्टॉक जांचें" : "Live Veterinary Medicine Availability & Ordering"}
        </h1>
        <p className="text-xs text-blue-100 mt-1 max-w-xl">
          Real-time pharmacy stock lookup by medicine name, target disease, or prescription. Order for home delivery within 30km radius.
        </p>

        {/* Categories Bar */}
        <div className="mt-6 flex flex-wrap gap-2">
          {["", "Antibiotic", "Antiparasitic", "Anti-inflammatory", "Nutritional / Supplement"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                categoryFilter === cat
                  ? "bg-emerald-500 text-slate-950 shadow-sm"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {cat || "All Categories"}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Medicine Selector on Left, Nearby Pharmacies with Live Stock on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left 4 Cols: Medicine Catalog */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">
            Select Veterinary Medicine:
          </h3>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {medicines.map((med) => {
              const isSelected = selectedMedicineName === med.name;
              return (
                <div
                  key={med._id}
                  onClick={() => setSelectedMedicineName(med.name)}
                  className={`p-4 rounded-2xl border transition cursor-pointer ${
                    isSelected
                      ? "bg-blue-50 border-blue-600 shadow-sm"
                      : "bg-white border-slate-200 hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{med.name}</h4>
                      <p className="text-[11px] text-slate-500">{med.brandName} • {med.manufacturer}</p>
                    </div>
                    <span className="font-black text-slate-800 text-sm">₹{med.price}</span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      {med.category}
                    </span>
                    {med.prescriptionRequired && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900">
                        Rx Required
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-emerald-700 font-medium mt-2">
                    Used For: {med.usedFor?.join(", ")}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 8 Cols: Nearby Pharmacies with Live Stock & Map */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Selected Medicine Highlight Header */}
          {selectedMedObj && (
            <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Selected Drug</span>
                <h3 className="text-lg font-black text-slate-900">{selectedMedObj.name}</h3>
                <p className="text-xs text-slate-500">
                  Composition: {selectedMedObj.composition || "Standard veterinary formulation"} • Pack: {selectedMedObj.packSize}
                </p>
              </div>

              {selectedMedObj.prescriptionRequired && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Prescription Required for purchase</span>
                </div>
              )}
            </div>
          )}

          {/* Suppliers List with Live Quantities */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <Store className="w-4 h-4 text-emerald-600" />
                Pharmacies with Live Stock ({suppliersForMed.length} Available Nearby)
              </h3>
              <span className="text-xs text-slate-500 font-medium">Sorted by distance from your location</span>
            </div>

            {loadingSuppliers ? (
              <div className="p-12 text-center text-slate-400">Checking live stock levels...</div>
            ) : suppliersForMed.length === 0 ? (
              <div className="p-12 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-300 space-y-2">
                <p className="font-bold text-slate-700">Out of Stock at nearby locations</p>
                <p className="text-xs text-slate-500">No active suppliers currently have {selectedMedicineName} in live inventory.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {suppliersForMed.map((sup) => (
                  <div
                    key={sup.supplierId}
                    className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs hover:border-emerald-400 hover:shadow-md transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-base">{sup.pharmacyName}</h4>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          {sup.distanceKm} km away
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {sup.location?.address}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 pt-1">
                        <span className="px-2 py-0.5 rounded bg-slate-100 font-mono">
                          Batch: {sup.batchNumber}
                        </span>
                        {sup.homeDeliveryAvailable ? (
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            <Truck className="w-3 h-3" /> Home Delivery (Within {sup.deliveryRadiusKm}km • ₹{sup.deliveryFee})
                          </span>
                        ) : (
                          <span className="text-slate-500">Store Pickup Only</span>
                        )}
                      </div>
                    </div>

                    <div className="text-left sm:text-right shrink-0 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex sm:flex-col justify-between sm:justify-start items-center sm:items-end">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Price</span>
                        <span className="font-black text-slate-900 text-lg">₹{sup.unitPrice}</span>
                      </div>

                      <div className="mt-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 block mb-2 text-center">
                          {sup.stockQuantity} in Stock
                        </span>

                        <button
                          onClick={() => handleAddToCart(selectedMedicineName, sup)}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" /> Order Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Cart & Checkout Modal with Home Delivery */}
      {showCheckoutModal && cartItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 text-xs sm:text-sm">
            
            {!orderSuccess ? (
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Confirm Medicine Order</h3>
                    <p className="text-xs text-slate-500">{cartItem.supplier.pharmacyName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCheckoutModal(false)}
                    className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                  >
                    ×
                  </button>
                </div>

                {/* Item Details & Quantity */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900 block">{cartItem.medicine.name}</span>
                    <span className="text-xs text-slate-500">Unit MRP: ₹{cartItem.supplier.unitPrice}</span>
                  </div>

                  <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-xl border border-slate-300">
                    <button
                      type="button"
                      disabled={cartItem.quantity <= 1}
                      onClick={() => setCartItem({ ...cartItem, quantity: cartItem.quantity - 1 })}
                      className="text-slate-600 disabled:opacity-30 p-1"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-bold text-slate-900 text-xs px-1">{cartItem.quantity}</span>
                    <button
                      type="button"
                      disabled={cartItem.quantity >= cartItem.supplier.stockQuantity}
                      onClick={() => setCartItem({ ...cartItem, quantity: cartItem.quantity + 1 })}
                      className="text-slate-600 disabled:opacity-30 p-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Delivery Mode Choice */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Select Fulfillment Option</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryType("home_delivery")}
                      className={`p-3 rounded-2xl border text-left font-bold text-xs transition ${
                        deliveryType === "home_delivery" ? "bg-emerald-50 border-emerald-600 text-emerald-900" : "border-slate-200 text-slate-700"
                      }`}
                    >
                      <Truck className="w-4 h-4 text-emerald-600 mb-1" />
                      <div>Home Delivery</div>
                      <span className="text-[10px] text-slate-500 font-normal">₹40 delivery fee</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryType("pickup")}
                      className={`p-3 rounded-2xl border text-left font-bold text-xs transition ${
                        deliveryType === "pickup" ? "bg-emerald-50 border-emerald-600 text-emerald-900" : "border-slate-200 text-slate-700"
                      }`}
                    >
                      <Store className="w-4 h-4 text-emerald-600 mb-1" />
                      <div>Store Pickup</div>
                      <span className="text-[10px] text-slate-500 font-normal">Free pickup</span>
                    </button>
                  </div>
                </div>

                {/* Home Delivery Address Fields */}
                {deliveryType === "home_delivery" && (
                  <div className="space-y-2.5">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Village / Town Address</label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">District</label>
                        <input
                          type="text"
                          required
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">PIN Code</label>
                        <input
                          type="text"
                          required
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Price Breakdown */}
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Items Subtotal ({cartItem.quantity} units):</span>
                    <span>₹{cartItem.supplier.unitPrice * cartItem.quantity}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Charge:</span>
                    <span>₹{deliveryType === "home_delivery" ? 40 : 0}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200 text-sm">
                    <span>Total Amount:</span>
                    <span>₹{cartItem.supplier.unitPrice * cartItem.quantity + (deliveryType === "home_delivery" ? 40 : 0)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" /> Demo Instant Pay & Confirm Order
                </button>
              </form>
            ) : (
              <div className="p-4 text-center space-y-4 animate-in fade-in">
                <div className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-black text-emerald-900">Order Placed Successfully!</h3>
                <p className="text-xs text-slate-600">
                  Order <strong>#{orderSuccess.orderNumber}</strong> has been received by <strong>{cartItem.supplier.pharmacyName}</strong>. Live inventory updated in database.
                </p>

                {/* Delivery Tracking Stepper */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left space-y-2 mt-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">Live Order Status Stepper:</span>
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                    <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] flex items-center justify-center">✓</span>
                    <span>Order Placed & Paid (₹{orderSuccess.totalAmount})</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <span className="w-4 h-4 rounded-full bg-slate-300 text-white text-[10px] flex items-center justify-center">2</span>
                    <span>Pharmacy Packing</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <span className="w-4 h-4 rounded-full bg-slate-300 text-white text-[10px] flex items-center justify-center">3</span>
                    <span>Out for Delivery (Rider dispatched)</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setShowCheckoutModal(false);
                      setActiveTab("dashboard");
                    }}
                    className="w-full py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-xs"
                  >
                    View My Orders in Dashboard
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
