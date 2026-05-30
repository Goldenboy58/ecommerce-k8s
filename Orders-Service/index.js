const express = require('express');
const mongoose = require('mongoose');
const axios = require('axios');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || 'http://ecommerce.local' }));
app.use(express.json());

const mongoUrl = process.env.MONGO_URL || 'mongodb://mongo-service:27017/orders';
mongoose.connect(mongoUrl)
  .then(() => console.log('Orders DB connected'))
  .catch(err => console.error('Orders DB connection error:', err));

const PRODUCTS_SERVICE_URL = process.env.PRODUCTS_SERVICE_URL || 'http://products-service';

const orderSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  productName: { type: String },
  quantity: { type: Number, required: true },
  totalPrice: { type: Number },
  status: { type: String, default: 'pending' },
}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);

app.get('/orders', async (req, res) => {
  const orders = await Order.find();
  res.json(orders);
});

app.get('/orders/:id', async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.post('/orders', async (req, res) => {
  const { productId, quantity } = req.body;

  // Inter-service communication: validate product exists in Products service
  let product;
  try {
    const response = await axios.get(`${PRODUCTS_SERVICE_URL}/products/${productId}`);
    product = response.data;
  } catch (err) {
    return res.status(404).json({ error: 'Product not found in products service' });
  }

  if (product.stock < quantity) {
    return res.status(400).json({ error: 'Insufficient stock' });
  }

  const order = await Order.create({
    productId,
    productName: product.name,
    quantity,
    totalPrice: product.price * quantity,
    status: 'pending',
  });

  res.status(201).json(order);
});

app.put('/orders/:id', async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.delete('/orders/:id', async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json({ message: 'Order deleted' });
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`Orders service listening on port ${port}`));
