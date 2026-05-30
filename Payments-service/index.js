const express = require('express');
const mongoose = require('mongoose');
const axios = require('axios');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || 'http://ecommerce.local' }));
app.use(express.json());

const mongoUrl = process.env.MONGO_URL || 'mongodb://mongo-service:27017/payments';
mongoose.connect(mongoUrl)
  .then(() => console.log('Payments DB connected'))
  .catch(err => console.error('Payments DB connection error:', err));

const ORDERS_SERVICE_URL = process.env.ORDERS_SERVICE_URL || 'http://orders-service';

const paymentSchema = new mongoose.Schema({
  orderId: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, default: 'pending' },
  method: { type: String, default: 'card' },
}, { timestamps: true });

const Payment = mongoose.model('Payment', paymentSchema);

app.get('/payments', async (req, res) => {
  const payments = await Payment.find();
  res.json(payments);
});

app.get('/payments/:id', async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) return res.status(404).json({ error: 'Payment not found' });
  res.json(payment);
});

app.post('/payments', async (req, res) => {
  const { orderId, amount, method } = req.body;

  // Inter-service communication: validate order exists in Orders service
  try {
    await axios.get(`${ORDERS_SERVICE_URL}/orders/${orderId}`);
  } catch (err) {
    return res.status(404).json({ error: 'Order not found in orders service' });
  }

  const payment = await Payment.create({ orderId, amount, method, status: 'completed' });

  // Update order status to 'paid' after successful payment
  try {
    await axios.put(`${ORDERS_SERVICE_URL}/orders/${orderId}`, { status: 'paid' });
  } catch (err) {
    console.error('Failed to update order status:', err.message);
  }

  res.status(201).json(payment);
});

app.put('/payments/:id', async (req, res) => {
  const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!payment) return res.status(404).json({ error: 'Payment not found' });
  res.json(payment);
});

app.delete('/payments/:id', async (req, res) => {
  const payment = await Payment.findByIdAndDelete(req.params.id);
  if (!payment) return res.status(404).json({ error: 'Payment not found' });
  res.json({ message: 'Payment deleted' });
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`Payments service listening on port ${port}`));
