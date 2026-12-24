import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import {
  Store,
  Package,
  AlertTriangle,
  Truck,
  Plus,
  Edit2,
  CheckCircle2,
  Clock,
  MapPin,
  Check,
  X
} from "lucide-react";

export default function SupplierDashboard({ setActiveTab }) {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  // Stock Edit Modal
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedStockItem, setSelectedStockItem] = useState(null);
  const [newStockQty, setNewStockQty] = useState(20);
  const [newStockPrice, setNewStockPrice] = useState(150);

  useEffect(() => {
    loadSupplierData();
  }, []);

  const loadSupplierData = async () => {
    try {
      const [invRes, ordRes, medRes] = await Promise.all([
        api.getMyInventory(),
        api.getOrders(),
        api.getMedicines()
      ]);

      if (invRes.success) setInventory(invRes.inventory);
      if (ordRes.success) setOrders(ordRes.orders);
      if (medRes.success) setMedicines(medRes.medicines);
    } catch (err) {
      console.warn("Supplier load err:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStock = async (e) => {
    e.preventDefault();
    try {
      const res = await api.updateStock({
        supplierId: selectedStockItem?.supplier || inventory[0]?.supplier,
        medicineId: selectedStockItem?.medicine?._id || medicines[0]?._id,
        quantity: Number(newStockQty),
        unitPrice: Number(newStockPrice)
      });

      if (res.success) {
        setShowStockModal(false);
        loadSupplierData();
      }
    } catch (err) {
      alert("Stock update error: " + err.message);
    }
  };

  const handleUpdateOrderStatus = async (orderId, status, note) => {
    try {
      const res = await api.updateOrderStatus(orderId, status, note);
      if (res.success) {
        setOrders(orders.map(o => o._id === orderId ? res.order : o));
      }
    } catch (err) {
      alert("Status update error: " + err.message);
    }
  };

  const lowStockItems = inventory.filter(i => i.quantity <= (i.medicine?.minStockThreshold || 15));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs sm:text-sm">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-700 via-orange-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Store className="w-4 h-4" /> {t("roleSupplier")}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            {user?.name || "Kisan AgroVet Medical Store"}
          </h1>
          <p className="text-xs text-amber-100 mt-1 max-w-xl">
            Live inventory management, low-stock alerts, and home delivery order fulfillment for local livestock owners.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedStockItem(inventory[0] || null);
            setNewStockQty(inventory[0]?.quantity || 30);
            setNewStockPrice(inventory[0]?.unitPrice || 120);
            setShowStockModal(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-white text-amber-950 font-bold text-xs shadow-md hover:bg-amber-50 transition flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-amber-600" />
          Update / Add Stock
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <span className="text-slate-400 text-xs font-bold uppercase">Medicines in Stock</span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{inventory.length}</p>
          <span className="text-[11px] text-emerald-600 font-semibold">Active catalog items</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <span className="text-slate-400 text-xs font-bold uppercase">Low Stock Alerts</span>
          <p className="text-2xl sm:text-3xl font-black text-rose-600 mt-1">{lowStockItems.length}</p>
          <span className="text-[11px] text-rose-500 font-semibold">Needs replenishment</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <span className="text-slate-400 text-xs font-bold uppercase">Pending Orders</span>
          <p className="text-2xl sm:text-3xl font-black text-amber-600 mt-1">{orders.length}</p>
          <span className="text-[11px] text-slate-500 font-semibold">Fulfillment required</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <span className="text-slate-400 text-xs font-bold uppercase">Delivery Radius</span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">30 km</p>
          <span className="text-[11px] text-blue-600 font-semibold">Rural coverage zone</span>
        </div>
      </div>

      {/* Low Stock Warning Banner */}
      {lowStockItems.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <span className="font-bold text-rose-900 block text-xs uppercase tracking-wider">
                Low Inventory Warning Triggered
              </span>
              <p className="text-xs text-rose-800">
                {lowStockItems.map(i => `${i.medicine?.name} (${i.quantity} left)`).join(" • ")}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedStockItem(lowStockItems[0]);
              setNewStockQty(50);
              setNewStockPrice(lowStockItems[0].unitPrice);
              setShowStockModal(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
          >
            Replenish
          </button>
        </div>
      )}

      {/* Live Inventory Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-amber-600" /> {t("liveInventory")}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live quantities directly visible to nearby animal owners and veterinarians on the medicine map.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                <th className="pb-3">Medicine Name</th>
                <th className="pb-3">Category</th>
                <th className="pb-3">Live Stock</th>
                <th className="pb-3">Unit MRP</th>
                <th className="pb-3">Batch Number</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inventory.map((inv) => {
                const isLow = inv.quantity <= (inv.medicine?.minStockThreshold || 15);
                return (
                  <tr key={inv._id} className="hover:bg-slate-50">
                    <td className="py-3 font-bold text-slate-800">
                      {inv.medicine?.name}
                      <span className="block text-[10px] text-slate-400 font-normal">{inv.medicine?.brandName}</span>
                    </td>
                    <td className="py-3 text-slate-600">{inv.medicine?.category}</td>
                    <td className="py-3">
                      <span className={`font-black text-sm ${isLow ? "text-rose-600" : "text-emerald-700"}`}>
                        {inv.quantity} units
                      </span>
                    </td>
                    <td className="py-3 font-bold text-slate-900">₹{inv.unitPrice}</td>
                    <td className="py-3 font-mono text-[11px] text-slate-500">{inv.batchNumber}</td>
                    <td className="py-3">
                      {inv.quantity === 0 ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                          Out of Stock
                        </span>
                      ) : isLow ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                          Low Stock
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Available
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedStockItem(inv);
                          setNewStockQty(inv.quantity);
                          setNewStockPrice(inv.unitPrice);
                          setShowStockModal(true);
                        }}
                        className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center gap-1"
                      >
                        <Edit2 className="w-3 h-3" /> Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Incoming Orders Fulfillment */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
          <Truck className="w-5 h-5 text-purple-600" /> Incoming Customer Orders
        </h2>
        <p className="text-xs text-slate-500 mb-6">
          Update fulfillment stages to push live status updates to the customer's dashboard.
        </p>

        {orders.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">No incoming orders at this time.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div
                key={ord._id}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-base">Order #{ord.orderNumber}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-100 text-purple-800">
                      {ord.orderStatus}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-1">
                    Customer: {ord.customerName} ({ord.customerPhone}) • Mode: {ord.deliveryType === "home_delivery" ? "Home Delivery" : "Pickup"}
                  </p>
                  <p className="text-xs text-slate-600 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {ord.deliveryAddress?.address || "Daurala, Meerut"} (PIN: {ord.deliveryAddress?.pincode || "250221"})
                  </p>

                  <div className="mt-2 text-xs text-slate-700">
                    Items: {ord.items?.map(it => `${it.medicineName} x${it.quantity}`).join(", ")}
                  </div>
                </div>

                <div className="text-left md:text-right shrink-0">
                  <span className="text-xs text-slate-500 block">Total: ₹{ord.totalAmount} (Paid)</span>

                  {/* Status Progress Buttons */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {ord.orderStatus === "placed" && (
                      <button
                        onClick={() => handleUpdateOrderStatus(ord._id, "accepted", "Order accepted by pharmacy")}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs"
                      >
                        Accept Order
                      </button>
                    )}

                    {ord.orderStatus === "accepted" && (
                      <button
                        onClick={() => handleUpdateOrderStatus(ord._id, "packed", "Order packed in medicine pouch")}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs"
                      >
                        Mark Packed
                      </button>
                    )}

                    {ord.orderStatus === "packed" && (
                      <button
                        onClick={() => handleUpdateOrderStatus(ord._id, "out_for_delivery", "Rider dispatched on route")}
                        className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg text-xs"
                      >
                        Dispatch for Delivery
                      </button>
                    )}

                    {ord.orderStatus === "out_for_delivery" && (
                      <button
                        onClick={() => handleUpdateOrderStatus(ord._id, "delivered", "Successfully delivered to customer")}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs"
                      >
                        Mark Delivered
                      </button>
                    )}

                    {ord.orderStatus === "delivered" && (
                      <span className="text-emerald-700 font-bold text-xs flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Completed
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Update Stock Modal */}
      {showStockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 text-xs sm:text-sm">
            <h3 className="text-base font-bold text-slate-900 mb-1">📦 Update Medicine Inventory</h3>
            <p className="text-xs text-slate-500 mb-4">
              Medicine: <strong>{selectedStockItem?.medicine?.name || "Selected Drug"}</strong>
            </p>

            <form onSubmit={handleUpdateStock} className="space-y-3.5">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Available Quantity (Units) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newStockQty}
                  onChange={(e) => setNewStockQty(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-base"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Unit Price (₹ MRP) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={newStockPrice}
                  onChange={(e) => setNewStockPrice(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-base"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowStockModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-500 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
                >
                  Save Stock Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
