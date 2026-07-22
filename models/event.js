import { getPgPool } from '../config/db.js';

export class EventModel {
  static async getAll({ search, category } = {}) {
    const pool = getPgPool();
    let queryText = 'SELECT * FROM events WHERE 1=1';
    const params = [];
    
    if (category && category !== 'All') {
      params.push(category);
      queryText += ` AND category = $${params.length}`;
    }
    if (search) {
      params.push(`%${search}%`);
      queryText += ` AND (title ILIKE $${params.length} OR description ILIKE $${params.length})`;
    }
    
    queryText += ' ORDER BY date ASC';
    const res = await pool.query(queryText, params);
    
    return res.rows.map(row => ({
      ...row,
      price: parseFloat(row.price),
      capacity: parseInt(row.capacity, 10),
      registered_count: parseInt(row.registered_count, 10)
    }));
  }

  static async getById(id) {
    const pool = getPgPool();
    const res = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
    const row = res.rows[0];
    if (!row) return null;
    return {
      ...row,
      price: parseFloat(row.price),
      capacity: parseInt(row.capacity, 10),
      registered_count: parseInt(row.registered_count, 10)
    };
  }

  static async create(eventData) {
    const { id, title, description, date, time, location, category, image, price, capacity, registered_count = 0 } = eventData;
    const pool = getPgPool();
    const queryText = `
      INSERT INTO events (id, title, description, date, time, location, category, image, price, capacity, registered_count)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;
    const params = [id, title, description, date, time, location, category, image, price, capacity, registered_count];
    const res = await pool.query(queryText, params);
    const row = res.rows[0];
    return {
      ...row,
      price: parseFloat(row.price),
      capacity: parseInt(row.capacity, 10),
      registered_count: parseInt(row.registered_count, 10)
    };
  }

  static async incrementRegistrationCount(id, amount) {
    const pool = getPgPool();
    const res = await pool.query(
      'UPDATE events SET registered_count = registered_count + $1 WHERE id = $2 RETURNING *',
      [amount, id]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      ...row,
      price: parseFloat(row.price),
      capacity: parseInt(row.capacity, 10),
      registered_count: parseInt(row.registered_count, 10)
    };
  }

  static async update(id, eventData) {
    const { title, description, date, time, location, category, image, price, capacity } = eventData;
    const pool = getPgPool();
    const queryText = `
      UPDATE events 
      SET title = $1, description = $2, date = $3, time = $4, location = $5, category = $6, image = $7, price = $8, capacity = $9
      WHERE id = $10
      RETURNING *
    `;
    const params = [title, description, date, time, location, category, image, price, capacity, id];
    const res = await pool.query(queryText, params);
    const row = res.rows[0];
    if (!row) return null;
    return {
      ...row,
      price: parseFloat(row.price),
      capacity: parseInt(row.capacity, 10),
      registered_count: parseInt(row.registered_count, 10)
    };
  }

  static async delete(id) {
    const pool = getPgPool();
    await pool.query('DELETE FROM events WHERE id = $1', [id]);
    return { success: true };
  }

  static async clearAll() {
    const pool = getPgPool();
    await pool.query('DELETE FROM events');
  }
}
