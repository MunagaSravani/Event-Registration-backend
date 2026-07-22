import express from 'express';
import { EventModel } from '../models/event.js';
import { RegistrationModel } from '../models/registration.js';

const router = express.Router();

// GET all events with optional filters (category, search)
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    const events = await EventModel.getAll({ category, search });
    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to retrieve events' });
  }
});

// GET single event details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const event = await EventModel.getById(id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    console.error('Error fetching event details:', error);
    res.status(500).json({ error: 'Failed to retrieve event details' });
  }
});

// GET participants for a specific event (Admin view / Participant Matrix)
router.get('/:id/participants', async (req, res) => {
  try {
    const { id } = req.params;
    const event = await EventModel.getById(id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    const participants = await RegistrationModel.getByEventId(id);
    res.json(participants);
  } catch (error) {
    console.error('Error fetching event participants:', error);
    res.status(500).json({ error: 'Failed to retrieve event participants' });
  }
});

// POST create a new event
router.post('/', async (req, res) => {
  try {
    const eventData = req.body;
    
    // Auto-generate ID if not provided
    if (!eventData.id) {
      const sanitizedTitle = (eventData.title || 'event')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/(^_+|_+$)/g, '');
      eventData.id = `evt_${sanitizedTitle}_${Date.now()}`;
    }

    // Force numbers to be correct types
    if (eventData.price !== undefined) {
      eventData.price = parseFloat(eventData.price) || 0.00;
    }
    if (eventData.capacity !== undefined) {
      eventData.capacity = parseInt(eventData.capacity, 10) || 0;
    }
    
    const newEvent = await EventModel.create(eventData);
    res.status(201).json(newEvent);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// PUT update an event
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const eventData = req.body;

    // Force numbers to be correct types
    if (eventData.price !== undefined) {
      eventData.price = parseFloat(eventData.price) || 0.00;
    }
    if (eventData.capacity !== undefined) {
      eventData.capacity = parseInt(eventData.capacity, 10) || 0;
    }

    const updatedEvent = await EventModel.update(id, eventData);
    if (!updatedEvent) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(updatedEvent);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// DELETE an event
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const event = await EventModel.getById(id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    await EventModel.delete(id);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

export default router;
