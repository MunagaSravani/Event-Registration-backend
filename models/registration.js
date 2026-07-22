import { getPgPool } from '../config/db.js';

export class RegistrationModel {
  static async create(regData) {
    const { id, event_id, full_name, email, phone, college_company = '', num_tickets = 1, special_requests = '', created_at } = regData;
    const pool = getPgPool();
    const queryText = `
      INSERT INTO registrations (id, event_id, full_name, email, phone, college_company, num_tickets, special_requests, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const params = [id, event_id, full_name, email, phone, college_company, num_tickets, special_requests, created_at];
    const res = await pool.query(queryText, params);
    return res.rows[0];
  }

  static async getByEventId(eventId) {
    const pool = getPgPool();
    const res = await pool.query(
      'SELECT * FROM registrations WHERE event_id = $1 ORDER BY created_at DESC',
      [eventId]
    );
    return res.rows;
  }

  static async getByEmail(email) {
    const pool = getPgPool();
    const queryText = `
      SELECT r.*, e.title as event_title, e.date as event_date, e.time as event_time, e.location as event_location, e.image as event_image
      FROM registrations r
      JOIN events e ON r.event_id = e.id
      WHERE LOWER(r.email) = $1
      ORDER BY r.created_at DESC
    `;
    const res = await pool.query(queryText, [email.toLowerCase()]);
    // Format to resemble populate
    return res.rows.map(row => ({
      ...row,
      event: {
        id: row.event_id,
        title: row.event_title,
        date: row.event_date,
        time: row.event_time,
        location: row.event_location,
        image: row.event_image
      }
    }));
  }

  static async getAll() {
    const pool = getPgPool();
    const res = await pool.query('SELECT * FROM registrations ORDER BY created_at DESC');
    return res.rows;
  }

  static async getById(id) {
    const pool = getPgPool();
    const res = await pool.query('SELECT * FROM registrations WHERE id = $1', [id]);
    return res.rows[0] || null;
  }

  static async delete(id) {
    const pool = getPgPool();
    const res = await pool.query('DELETE FROM registrations WHERE id = $1 RETURNING *', [id]);
    return res.rows[0];
  }

  static async clearAll() {
    const pool = getPgPool();
    await pool.query('DELETE FROM registrations');
  }
}
