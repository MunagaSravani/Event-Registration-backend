import express from 'express';
import Joi from 'joi';
import { EventModel } from '../models/event.js';
import { RegistrationModel } from '../models/registration.js';

const router = express.Router();

// Joi validation schema for event registration
const registrationSchema = Joi.object({
  event_id: Joi.string().required().messages({
    'any.required': 'Event ID is required.'
  }),
  full_name: Joi.string().trim().min(3).max(100).required().messages({
    'string.empty': 'Full Name is required.',
    'string.min': 'Full Name must be at least 3 characters.',
    'any.required': 'Full Name is required.'
  }),
  email: Joi.string().trim().email().required().messages({
    'string.empty': 'Email address is required.',
    'string.email': 'Please enter a valid email address.',
    'any.required': 'Email address is required.'
  }),
  phone: Joi.string().trim().pattern(/^\+?[0-9\s-]{10,20}$/).required().messages({
    'string.empty': 'Phone number is required.',
    'string.pattern.base': 'Phone number must be between 10 and 20 digits (spaces, hyphens and + allowed).',
    'any.required': 'Phone number is required.'
  }),
  college_company: Joi.string().trim().min(2).max(255).required().messages({
    'string.empty': 'College/Company is required.',
    'string.min': 'College/Company name must be at least 2 characters.',
    'any.required': 'College/Company is required.'
  }),
  num_tickets: Joi.number().integer().min(1).max(5).required().messages({
    'number.base': 'Number of tickets must be a number.',
    'number.min': 'You must book at least 1 ticket.',
    'number.max': 'You can book a maximum of 5 tickets per registration.',
    'any.required': 'Number of tickets is required.'
  }),
  special_requests: Joi.string().trim().allow('').max(500).messages({
    'string.max': 'Special requests cannot exceed 500 characters.'
  })
});

// POST register for an event
router.post('/', async (req, res) => {
  try {
    // 1. Data Validation
    const { error, value } = registrationSchema.validate(req.body, { abortEarly: false });
    if (error) {
      const errorDetails = error.details.reduce((acc, current) => {
        acc[current.path[0]] = current.message;
        return acc;
      }, {});
      return res.status(400).json({ error: 'Validation failed', details: errorDetails });
    }

    const { event_id, full_name, email, phone, college_company, num_tickets, special_requests } = value;

    // 2. Check if event exists
    const event = await EventModel.getById(event_id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // 3. Check event capacity
    if (event.registered_count + num_tickets > event.capacity) {
      const slotsLeft = event.capacity - event.registered_count;
      return res.status(400).json({ 
        error: slotsLeft > 0 
          ? `Only ${slotsLeft} tickets are available. You requested ${num_tickets}.` 
          : 'This event is fully booked' 
      });
    }

    // 4. Prevent duplicate registration for the same event by same email
    const existing = await RegistrationModel.getByEventId(event_id);
    const hasRegistered = existing.some(reg => reg.email.toLowerCase() === email.toLowerCase());
    if (hasRegistered) {
      return res.status(400).json({ error: 'You have already registered for this event with this email address' });
    }

    // 5. Save registration
    const registrationId = `reg_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    const createdDate = new Date().toISOString();
    
    const registration = await RegistrationModel.create({
      id: registrationId,
      event_id,
      full_name,
      email: email.toLowerCase(),
      phone,
      college_company,
      num_tickets,
      special_requests,
      created_at: createdDate
    });

    // 6. Update event capacity
    await EventModel.incrementRegistrationCount(event_id, num_tickets);

    res.status(201).json({
      message: 'Registration completed successfully!',
      registration
    });

  } catch (error) {
    console.error('Error during registration process:', error);
    res.status(500).json({ error: 'Failed to process registration' });
  }
});

// GET registrations by email (User Lookup module)
router.get('/lookup', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ error: 'Email parameter is required' });
    }

    const registrations = await RegistrationModel.getByEmail(email);
    res.json(registrations);
  } catch (error) {
    console.error('Error looking up registrations:', error);
    res.status(500).json({ error: 'Failed to retrieve registrations' });
  }
});

// DELETE cancel registration
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Check if registration exists
    const registration = await RegistrationModel.getById(id);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    // 2. Delete registration
    await RegistrationModel.delete(id);

    // 3. Decrement the event registered_count
    const ticketsToRelease = registration.num_tickets || 1;
    await EventModel.incrementRegistrationCount(registration.event_id, -ticketsToRelease);

    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling registration:', error);
    res.status(500).json({ error: 'Failed to cancel registration' });
  }
});

export default router;
