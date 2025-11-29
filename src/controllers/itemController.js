import { readData, writeData } from "../database/db.js";

export const createItem = (req, res) => {
  const { name, price, category, vendor_id, stock, description } = req.body;

  // Basic validation (more advanced validation can be done in middleware)
  if (!name || !price || !category || !vendor_id || stock === undefined) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const db = readData();

  // Check if vendor exists
  const vendorExists = db.vendors.find(v => v.id === Number(vendor_id));
  if (!vendorExists) {
    return res.status(400).json({ message: "Invalid vendor_id" });
  }

  const newItem = {
    id: db.items.length + 1,
    name,
    price: Number(price),
    category,
    vendor_id: Number(vendor_id),
    stock: Number(stock),
    description: description || "",
    createdAt: new Date().toISOString()
  };

  db.items.push(newItem);
  writeData(db);
  res.status(201).json({ message: "Item added", item: newItem });
};

export const getItems = (req, res) => {
  const db = readData();
  let result = [...db.items];

  // Filtering
  if (req.query.category) {
    result = result.filter(p => p.category === req.query.category);
  }
  if (req.query.vendor_id) {
    result = result.filter(p => p.vendor_id === Number(req.query.vendor_id));
  }
  if (req.query.min_price) {
    result = result.filter(p => p.price >= Number(req.query.min_price));
  }
  if (req.query.max_price) {
    result = result.filter(p => p.price <= Number(req.query.max_price));
  }
  if (req.query.min_stock) {
    result = result.filter(p => p.stock >= Number(req.query.min_stock));
  }
  if (req.query.max_stock) {
    result = result.filter(p => p.stock <= Number(req.query.max_stock));
  }

  // Sorting
  if (req.query.sort) {
    const sortField = req.query.sort;
    const sortOrder = req.query.order === 'desc' ? -1 : 1;
    result.sort((a, b) => {
      if (a[sortField] < b[sortField]) return -1 * sortOrder;
      if (a[sortField] > b[sortField]) return 1 * sortOrder;
      return 0;
    });
  }

  // Pagination
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const start = (page - 1) * limit;
  const end = page * limit;

  res.json({
    page,
    limit,
    total: result.length,
    items: result.slice(start, end),
  });
};

export const getItemById = (req, res) => {
  const id = Number(req.params.id);
  const db = readData();
  const item = db.items.find(p => p.id === id);
  if (!item) return res.status(404).json({ message: "Item not found" });
  res.json({ item });
};

export const updateItem = (req, res) => {
  const id = Number(req.params.id);
  const db = readData();
  const item = db.items.find(p => p.id === id);

  if (!item)
    return res.status(404).json({ message: "Item not found" });

  //If updating vendor_id, check if it exists
  if (req.body.vendor_id) {
    const vendorExists = db.vendors.find(v => v.id === Number(req.body.vendor_id));
    if (!vendorExists) {
      return res.status(400).json({ message: "Invalid vendor_id" });
    }
  }

  Object.assign(item, req.body);
  //Ensure numeric types
  if (req.body.price) item.price = Number(req.body.price);
  if (req.body.stock) item.stock = Number(req.body.stock);
  if (req.body.vendor_id) item.vendor_id = Number(req.body.vendor_id);

  writeData(db);

  res.json({ message: "Updated", item });
};

export const deleteItem = (req, res) => {
  const id = Number(req.params.id);
  const db = readData();

  const index = db.items.findIndex(p => p.id === id);
  if (index === -1)
    return res.status(404).json({ message: "Item not found" });

  db.items.splice(index, 1);
  writeData(db);

  res.json({ message: "Item deleted" });
};

//Stock Management
export const updateStock = (req, res) => {
  const id = Number(req.params.id);
  const { quantity, reason } = req.body; // quantity can be positive (add) or negative (remove)

  if (quantity === undefined || quantity === 0) {
    return res.status(400).json({ message: "Quantity is required and must be non-zero" });
  }

  const db = readData();
  const item = db.items.find(p => p.id === id);

  if (!item) {
    return res.status(404).json({ message: "Item not found" });
  }

  const newStock = item.stock + Number(quantity);
  if (newStock < 0) {
    return res.status(400).json({ message: "Insufficient stock" });
  }

  item.stock = newStock;

  //Create Stock Log
  const log = {
    id: db.stockLogs.length + 1,
    item_id: id,
    quantity: Number(quantity),
    reason: reason || "Manual update",
    timestamp: new Date().toISOString(),
    user_id: req.user ? req.user.id : null //user req
  };
  db.stockLogs.push(log);

  writeData(db);

  res.json({ message: "Stock updated", item, log });
};

export const getStock = (req, res) => {
  const id = Number(req.params.id);
  const db = readData();
  const item = db.items.find(p => p.id === id);

  if (!item) {
    return res.status(404).json({ message: "Item not found" });
  }

  res.json({ item_id: item.id, stock: item.stock });
};


