import { readData, writeData } from "../database/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            const error = new Error("Name, email and password are required");
            error.status = 400;
            throw error;
        }

        const db = readData();
        const existingUser = db.users.find(u => u.email === email);
        if (existingUser) {
            const error = new Error("User already exists");
            error.status = 400;
            throw error;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        // Roles: 'admin', 'staff' (WarehouseStaff)
        // Default to 'staff' if not specified or invalid, unless 'admin' is requested (maybe restrict admin creation?)
        // For hackathon, allowing admin creation freely is fine.
        const validRoles = ["admin", "staff"];
        const assignedRole = validRoles.includes(role) ? role : "staff";

        const newUser = {
            id: db.users.length + 1,
            name,
            email,
            password: hashedPassword,
            role: assignedRole
        };

        db.users.push(newUser);
        writeData(db);

        const { password: _pw, ...safeUser } = newUser;
        res.status(201).json({ message: "User registered successfully", user: safeUser });
    } catch (err) {
        next(err);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            const error = new Error("Email and password are required");
            error.status = 400;
            throw error;
        }

        const db = readData();
        const user = db.users.find(u => u.email === email);
        if (!user) {
            const error = new Error("Invalid credentials");
            error.status = 400;
            throw error;
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            const error = new Error("Invalid credentials");
            error.status = 400;
            throw error;
        }

        const token = jwt.sign(
            { user: { id: user.id, role: user.role } },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
        res.json({ message: "Login successful", token });
    } catch (err) {
        next(err);
    }
};