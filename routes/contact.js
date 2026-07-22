import express from 'express';

const router = express.Router();

// POST contact form submission
router.post('/', (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate fields
    if (!name || !name.trim() || name.trim().length < 3) {
      return res.status(400).json({ error: 'Name must be at least 3 characters long.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !email.trim() || !emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (!subject || !subject.trim() || subject.trim().length < 5) {
      return res.status(400).json({ error: 'Subject must be at least 5 characters long.' });
    }

    if (!message || !message.trim() || message.trim().length < 10) {
      return res.status(400).json({ error: 'Message must be at least 10 characters long.' });
    }

    // Log the message to the console (simulating notification/storage)
    console.log(`=========================================`);
    console.log(`✉️  NEW CONTACT MESSAGE RECEIVED:`);
    console.log(`From: ${name} <${email}>`);
    console.log(`Subject: ${subject}`);
    console.log(`Date: ${new Date().toISOString()}`);
    console.log(`Message:`);
    console.log(`-----------------------------------------`);
    console.log(message);
    console.log(`=========================================`);

    // Return success response
    res.status(200).json({ 
      success: true, 
      message: "Thank you for contacting us! We have received your message and will get back to you shortly." 
    });
  } catch (error) {
    console.error('Error handling contact message:', error);
    res.status(500).json({ error: 'Internal server error while processing message.' });
  }
});

export default router;
