import { connectDb } from '../config/db.js';
import { EventModel } from '../models/event.js';
import { RegistrationModel } from '../models/registration.js';

const sampleEvents = [
  {
    id: "evt_nextgen_ai_2026",
    title: "NextGen AI Summit 2026",
    description: "Join the world's leading AI experts, researchers, and innovators for a two-day deep dive into generative models, neural architectures, and the future of human-machine intelligence. Topics include LLMs, computer vision, AI ethics, and next-generation agents.",
    date: "2026-10-15",
    time: "09:00 AM",
    location: "Metropolitan Convention Center, New York / Hybrid",
    category: "Technology",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop",
    price: 299.00,
    capacity: 150,
    registered_count: 0
  },
  {
    id: "evt_symphony_lights_2026",
    title: "Symphony of Lights Music Fest",
    description: "An immersive outdoor electronic and classical fusion concert. Experience world-class symphonic orchestras collaborating with leading electronic music visual artists under a high-tech laser and light dome.",
    date: "2026-11-20",
    time: "06:30 PM",
    location: "Lakefront Amphitheatre, Chicago",
    category: "Music & Art",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop",
    price: 75.00,
    capacity: 300,
    registered_count: 0
  },
  {
    id: "evt_mindful_yoga_2026",
    title: "Mindfulness & Yoga Retreat",
    description: "Restore balance to your body, mind, and spirit at our annual autumn wellness workshop. Led by seasoned yogis and meditation guides, this day-long retreat offers breathing workshops, outdoor Vinyasa flows, and sound bath relaxation.",
    date: "2026-09-05",
    time: "07:00 AM",
    location: "Serenity Springs Sanctuary, Colorado / Virtual",
    category: "Wellness",
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop",
    price: 0.00,
    capacity: 75,
    registered_count: 0
  },
  {
    id: "evt_global_taste_2026",
    title: "Global Taste Culinary Expo",
    description: "Savor the flavors of the world! Gather for cooking masterclasses, live demonstrations by Michelin-starred chefs, and tastings of global cuisines, artisanal desserts, and fine vintage wines.",
    date: "2026-12-05",
    time: "11:00 AM",
    location: "Grand Exhibition Hall, San Francisco",
    category: "Food & Drink",
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&auto=format&fit=crop",
    price: 120.00,
    capacity: 200,
    registered_count: 0
  },
  {
    id: "evt_ux_design_masterclass",
    title: "Creative Coding & Interaction Design",
    description: "A highly collaborative workshop for designers and web developers wanting to build stunning micro-interactions, three-dimensional interfaces, and interactive web installations using HTML5, CSS3, WebGL, and modern animation frameworks.",
    date: "2026-08-12",
    time: "01:00 PM",
    location: "DesignLab Headquarters, Seattle / Virtual",
    category: "Technology",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop",
    price: 45.00,
    capacity: 50,
    registered_count: 0
  }
];

async function seed() {
  try {
    await connectDb();
    
    console.log('Clearing old registrations...');
    await RegistrationModel.clearAll();
    
    console.log('Clearing old events...');
    await EventModel.clearAll();
    
    console.log('Seeding new events...');
    for (const evt of sampleEvents) {
      await EventModel.create(evt);
      console.log(`Seeded event: ${evt.title}`);
    }

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed database:', err);
    process.exit(1);
  }
}

seed();
