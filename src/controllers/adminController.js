import { resetData, readData, writeData } from "../database/db.js";
import bcrypt from "bcryptjs";

export const resetDatabase = (req, res) => {
    const success = resetData();
    if (success) {
        res.json({ message: "Database reset successfully. All users, items, vendors, and logs have been cleared." });
    } else {
        res.status(500).json({ message: "Failed to reset database" });
    }
};

export const seedDatabase = async (req, res) => {
    try {
        const db = readData();
        
        // Create admin and staff users if they don't exist
        const hashedPassword = await bcrypt.hash("admin123", 10);
        
        if (db.users.length === 0) {
            db.users.push(
                {
                    id: 1,
                    name: "Admin User",
                    email: "admin@warehouse.com",
                    password: hashedPassword,
                    role: "admin"
                },
                {
                    id: 2,
                    name: "Staff User",
                    email: "staff@warehouse.com",
                    password: hashedPassword,
                    role: "staff"
                }
            );
        }
        
        // Add template vendors
        const vendorStartId = db.vendors.length > 0 ? Math.max(...db.vendors.map(v => v.id)) + 1 : 1;
        const newVendors = [
            {
                id: vendorStartId,
                name: "Tech Supplies Co",
                contact_email: "contact@techsupplies.com",
                contact_phone: "555-1001",
                address: "100 Tech Avenue, Silicon Valley, CA 94000"
            },
            {
                id: vendorStartId + 1,
                name: "Office Furniture Plus",
                contact_email: "sales@officefurniture.com",
                contact_phone: "555-2002",
                address: "200 Business Park, New York, NY 10001"
            },
            {
                id: vendorStartId + 2,
                name: "Industrial Equipment Ltd",
                contact_email: "info@industrial.com",
                contact_phone: "555-3003",
                address: "300 Factory Road, Chicago, IL 60601"
            }
        ];
        
        db.vendors.push(...newVendors);
        
        // Add template items
        const itemStartId = db.items.length > 0 ? Math.max(...db.items.map(i => i.id)) + 1 : 1;
        const newItems = [
            {
                id: itemStartId,
                name: "Gaming Laptop RTX 4090",
                price: 2499.99,
                category: "Electronics",
                vendor_id: vendorStartId,
                stock: 25,
                description: "High-end gaming laptop with RTX 4090 GPU",
                createdAt: new Date().toISOString()
            },
            {
                id: itemStartId + 1,
                name: "Wireless Mouse",
                price: 29.99,
                category: "Electronics",
                vendor_id: vendorStartId,
                stock: 150,
                description: "Ergonomic wireless mouse with USB receiver",
                createdAt: new Date().toISOString()
            },
            {
                id: itemStartId + 2,
                name: "Mechanical Keyboard",
                price: 119.99,
                category: "Electronics",
                vendor_id: vendorStartId,
                stock: 80,
                description: "RGB mechanical keyboard with Cherry MX switches",
                createdAt: new Date().toISOString()
            },
            {
                id: itemStartId + 3,
                name: "Executive Office Chair",
                price: 349.99,
                category: "Furniture",
                vendor_id: vendorStartId + 1,
                stock: 45,
                description: "Premium leather executive chair with lumbar support",
                createdAt: new Date().toISOString()
            },
            {
                id: itemStartId + 4,
                name: "Standing Desk",
                price: 599.99,
                category: "Furniture",
                vendor_id: vendorStartId + 1,
                stock: 30,
                description: "Electric height-adjustable standing desk",
                createdAt: new Date().toISOString()
            },
            {
                id: itemStartId + 5,
                name: "Filing Cabinet",
                price: 189.99,
                category: "Furniture",
                vendor_id: vendorStartId + 1,
                stock: 60,
                description: "4-drawer steel filing cabinet with lock",
                createdAt: new Date().toISOString()
            },
            {
                id: itemStartId + 6,
                name: "Industrial Drill",
                price: 449.99,
                category: "Tools",
                vendor_id: vendorStartId + 2,
                stock: 40,
                description: "Heavy-duty cordless industrial drill",
                createdAt: new Date().toISOString()
            },
            {
                id: itemStartId + 7,
                name: "Safety Goggles",
                price: 15.99,
                category: "Safety",
                vendor_id: vendorStartId + 2,
                stock: 200,
                description: "Impact-resistant safety goggles",
                createdAt: new Date().toISOString()
            },
            {
                id: itemStartId + 8,
                name: "Tool Belt",
                price: 39.99,
                category: "Tools",
                vendor_id: vendorStartId + 2,
                stock: 75,
                description: "Professional leather tool belt with multiple pockets",
                createdAt: new Date().toISOString()
            }
        ];
        
        db.items.push(...newItems);
        
        writeData(db);
        
        res.json({ 
            message: "Database seeded successfully",
            added: {
                users: db.users.length === 2 ? 2 : 0,
                vendors: newVendors.length,
                items: newItems.length
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to seed database", error: error.message });
    }
};
