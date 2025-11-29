import { readData, writeData } from "../database/db.js";

export const createVendor = (req, res) => {
    const { name, contact_email, phone, address } = req.body;

    if (!name || !contact_email) {
        return res.status(400).json({ message: "Name and contact email are required" });
    }

    const db = readData();

    const newVendor = {
        id: db.vendors.length + 1,
        name,
        contact_email,
        phone: phone || "",
        address: address || "",
        createdAt: new Date().toISOString()
    };

    db.vendors.push(newVendor);
    writeData(db);

    res.status(201).json({ message: "Vendor created", vendor: newVendor });
};

export const getVendors = (req, res) => {
    const db = readData();
    res.json(db.vendors);
};

export const getVendorById = (req, res) => {
    const id = Number(req.params.id);
    const db = readData();
    const vendor = db.vendors.find(v => v.id === id);

    if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
    }

    res.json({ vendor });
};

export const updateVendor = (req, res) => {
    const id = Number(req.params.id);
    const db = readData();
    const vendor = db.vendors.find(v => v.id === id);

    if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
    }

    Object.assign(vendor, req.body);
    writeData(db);

    res.json({ message: "Vendor updated", vendor });
};

export const deleteVendor = (req, res) => {
    const id = Number(req.params.id);
    const db = readData();

    const index = db.vendors.findIndex(v => v.id === id);
    if (index === -1) {
        return res.status(404).json({ message: "Vendor not found" });
    }

    // Check if vendor has items
    const hasItems = db.items.some(item => item.vendor_id === id);
    if (hasItems) {
        return res.status(400).json({ message: "Cannot delete vendor with associated items" });
    }

    db.vendors.splice(index, 1);
    writeData(db);

    res.json({ message: "Vendor deleted" });
};
