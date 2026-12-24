const Veterinarian = require("../models/Veterinarian");

// Get All Vets (with filter & distance)
exports.getVets = async (req, res) => {
  try {
    const { specialization, consultationType, search, lat, lng } = req.query;
    const filter = { isVerified: true };

    if (specialization) {
      filter.specialization = specialization;
    }
    if (consultationType) {
      filter.consultationTypes = consultationType;
    }
    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { clinicName: new RegExp(search, "i") },
        { "location.district": new RegExp(search, "i") }
      ];
    }

    let vets = await Veterinarian.find(filter);

    if (lat && lng) {
      const userLat = parseFloat(lat);
      const userLng = parseFloat(lng);
      vets = vets.map(v => {
        const dLat = (v.location.lat - userLat) * 111; // ~km
        const dLng = (v.location.lng - userLng) * 111 * Math.cos(userLat * Math.PI / 180);
        const distanceKm = Math.round(Math.sqrt(dLat * dLat + dLng * dLng) * 10) / 10;
        return { ...v.toObject(), distanceKm };
      });
      vets.sort((a, b) => a.distanceKm - b.distanceKm);
    }

    res.json({ success: true, count: vets.length, vets });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Get Vet by ID
exports.getVetById = async (req, res) => {
  try {
    const vet = await Veterinarian.findById(req.params.id);
    if (!vet) return res.status(404).json({ success: false, error: "Veterinarian not found" });
    res.json({ success: true, vet });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
