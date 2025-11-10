const express = require('express');
const stripe = require('stripe')('sk_test_51ABC123...YOUR_SECRET_KEY_HERE'); // Replace with your sk_test_ key
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors()); // For local dev; restrict in prod

app.post('/create-checkout-session', async (req, res) => {
  try {
    const { amount, currency = 'usd', customerDetails, variant } = req.body;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency,
          product_data: {
            name: 'Purina Kit & Kaboodle Original 16lb Cat Food',
            images: ['https://via.placeholder.com/500x600/6A1B9A/FFFFFF?text=Kit+%26+Kaboodle+16lb'],
          },
          unit_amount: amount,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${req.headers.origin}/success?session_id={CHECKOUT_SESSION_ID}`, // Create /success page
      cancel_url: `${req.headers.origin}/?canceled=true`,
      customer_email: customerDetails.email,
      metadata: { variant, name: customerDetails.name }, // Optional tracking
    });

    res.json({ sessionId: session.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));