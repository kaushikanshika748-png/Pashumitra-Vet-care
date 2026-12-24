const getToken = () => localStorage.getItem("pashumitra_token");

const request = async (url, options = {}) => {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(url, { ...options, headers });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP error ${res.status}`);
  }
  return data;
};

export const api = {
  // Stats & Analytics
  getStats: () => request("/api/analytics/stats"),
  getManufacturerIntel: () => request("/api/analytics/manufacturer"),
  getDemandForecast: () => request("/api/analytics/forecast"),

  // Animals
  getMyAnimals: (phone) => request(`/api/animals${phone ? `?ownerPhone=${phone}` : ""}`),
  getAnimalById: (id) => request(`/api/animals/${id}`),
  createAnimal: (data) => request("/api/animals", { method: "POST", body: JSON.stringify(data) }),

  // Cases & OCR
  getCases: () => request("/api/cases"),
  createCaseSheet: (data) => request("/api/cases", { method: "POST", body: JSON.stringify(data) }),
  processOcrText: (text) => request("/api/cases/ocr-process", { method: "POST", body: JSON.stringify({ text }) }),

  // Vets & Bookings
  getVets: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/vets${qs ? `?${qs}` : ""}`);
  },
  createBooking: (data) => request("/api/bookings", { method: "POST", body: JSON.stringify(data) }),
  getMyBookings: () => request("/api/bookings"),
  updateBookingStatus: (id, status) => request(`/api/bookings/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),

  // Tele-Consultation
  getConsultation: (id) => request(`/api/consultations/${id}`),
  updateConsultation: (id, data) => request(`/api/consultations/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  createPrescription: (data) => request("/api/consultations/prescription", { method: "POST", body: JSON.stringify(data) }),

  // Medicines & Live Pharmacy Search
  getMedicines: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/medicines${qs ? `?${qs}` : ""}`);
  },
  searchSuppliersForMedicine: (medicineName, lat, lng) => {
    const qs = new URLSearchParams({
      medicineName,
      ...(lat ? { lat } : {}),
      ...(lng ? { lng } : {})
    }).toString();
    return request(`/api/suppliers/search?${qs}`);
  },

  // Supplier & Inventory
  getMyInventory: (supplierId) => request(`/api/inventory${supplierId ? `?supplierId=${supplierId}` : ""}`),
  updateStock: (data) => request("/api/inventory/update", { method: "POST", body: JSON.stringify(data) }),

  // Orders & Delivery
  createOrder: (data) => request("/api/orders", { method: "POST", body: JSON.stringify(data) }),
  getOrders: () => request("/api/orders"),
  getOrderById: (id) => request(`/api/orders/${id}`),
  updateOrderStatus: (id, status, note) => request(`/api/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status, note }) }),

  // Payments
  processPayment: (data) => request("/api/payments/process", { method: "POST", body: JSON.stringify(data) }),

  // Disease Surveillance & Alerts
  getDiseaseSurveillance: () => request("/api/diseases/surveillance"),
  getOutbreakAlerts: () => request("/api/diseases/alerts"),

  // Chat
  sendChatMessage: (message, language) => request("/api/chat", { method: "POST", body: JSON.stringify({ message, language }) }),

  // Notifications
  getNotifications: () => request("/api/notifications"),
  markNotificationRead: (id) => request(`/api/notifications/${id}/read`, { method: "PATCH" }),

  // Admin
  getAdminUsers: (role) => request(`/api/admin/users${role ? `?role=${role}` : ""}`),
  verifyUser: (id, isVerified) => request(`/api/admin/users/${id}/verify`, { method: "PATCH", body: JSON.stringify({ isVerified }) }),
  getAuditLogs: () => request("/api/admin/audit-logs"),
  toggleAlert: (id) => request(`/api/admin/alerts/${id}/toggle`, { method: "PATCH" })
};
