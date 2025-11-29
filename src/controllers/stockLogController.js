import { readData } from "../database/db.js";

export const getStockLogs = (req, res) => {
    const db = readData();
    let logs = [...db.stockLogs];

    //filtering
    if (req.query.item_id) {
        logs = logs.filter(log => log.item_id === Number(req.query.item_id));
    }
    if (req.query.user_id) {
        logs = logs.filter(log => log.user_id === Number(req.query.user_id));
    }
    if (req.query.start_date) {
        logs = logs.filter(log => new Date(log.timestamp) >= new Date(req.query.start_date));
    }
    if (req.query.end_date) {
        logs = logs.filter(log => new Date(log.timestamp) <= new Date(req.query.end_date));
    }

    //sorting
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    //page
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const start = (page - 1) * limit;
    const end = page * limit;

    res.json({
        page,
        limit,
        total: logs.length,
        logs: logs.slice(start, end)
    });
};
