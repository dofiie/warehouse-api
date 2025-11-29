import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

// Initialize DB if not exists
if (!fs.existsSync(DATA_FILE)) {
    const initialData = {
        users: [],
        items: [],
        vendors: [],
        stockLogs: []
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
}

export const readData = () => {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error("Error reading database:", error);
        return { users: [], items: [], vendors: [], stockLogs: [] };
    }
};

export const writeData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
        console.error("Error writing database:", error);
    }
};

export const resetData = () => {
    try {
        const emptyData = {
            users: [],
            items: [],
            vendors: [],
            stockLogs: []
        };
        fs.writeFileSync(DATA_FILE, JSON.stringify(emptyData, null, 2), 'utf-8');
        return true;
    } catch (error) {
        console.error("Error resetting database:", error);
        return false;
    }
};



