// PostgreSQL database operations
// Replaces the in-memory database

import { query } from './db-connection';
import { User, Event, Judge } from './types';
import bcrypt from 'bcryptjs';

// User operations
export const userDb = {
  findByUsername: async (username: string): Promise<User | null> => {
    try {
      const result = await query(
        'SELECT id, username, email, password, role, created_at FROM users WHERE username = $1',
        [username]
      );
      
      if (result.rows.length === 0) return null;
      
      const row = result.rows[0];
      return {
        id: row.id.toString(),
        username: row.username,
        email: row.email,
        password: row.password,
        role: row.role,
        createdAt: row.created_at,
      };
    } catch (error) {
      console.error('Error finding user by username:', error);
      return null;
    }
  },
  
  findById: async (id: string): Promise<User | null> => {
    try {
      const result = await query(
        'SELECT id, username, email, password, role, created_at FROM users WHERE id = $1',
        [id]
      );
      
      if (result.rows.length === 0) return null;
      
      const row = result.rows[0];
      return {
        id: row.id.toString(),
        username: row.username,
        email: row.email,
        password: row.password,
        role: row.role,
        createdAt: row.created_at,
      };
    } catch (error) {
      console.error('Error finding user by id:', error);
      return null;
    }
  },
  
  create: async (user: Omit<User, 'id' | 'createdAt'>): Promise<User> => {
    try {
      const hashedPassword = user.password 
        ? await bcrypt.hash(user.password, 10)
        : '';
      
      const result = await query(
        'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, username, email, role, created_at',
        [user.username, user.email || null, hashedPassword, user.role || 'user']
      );
      
      const row = result.rows[0];
      return {
        id: row.id.toString(),
        username: row.username,
        email: row.email,
        role: row.role,
        createdAt: row.created_at,
      };
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  },
};

// Event operations
export const eventDb = {
  findAll: async (): Promise<Event[]> => {
    try {
      const result = await query(
        'SELECT id, title, description, pdf_url, file_key, created_by, created_at, updated_at FROM events ORDER BY created_at DESC'
      );
      
      return result.rows.map(row => ({
        id: row.id.toString(),
        title: row.title,
        description: row.description || '',
        pdfUrl: row.pdf_url || undefined,
        fileKey: row.file_key || undefined,
        createdBy: row.created_by?.toString(),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));
    } catch (error) {
      console.error('Error finding all events:', error);
      return [];
    }
  },
  
  findById: async (id: string): Promise<Event | null> => {
    try {
      const result = await query(
        'SELECT id, title, description, pdf_url, file_key, created_by, created_at, updated_at FROM events WHERE id = $1',
        [id]
      );
      
      if (result.rows.length === 0) return null;
      
      const row = result.rows[0];
      return {
        id: row.id.toString(),
        title: row.title,
        description: row.description || '',
        pdfUrl: row.pdf_url || undefined,
        fileKey: row.file_key || undefined,
        createdBy: row.created_by?.toString(),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    } catch (error) {
      console.error('Error finding event by id:', error);
      return null;
    }
  },
  
  create: async (event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<Event> => {
    try {
      const result = await query(
        'INSERT INTO events (title, description, pdf_url, file_key, created_by) VALUES ($1, $2, $3, $4, $5) RETURNING id, title, description, pdf_url, file_key, created_by, created_at, updated_at',
        [
          event.title,
          event.description,
          event.pdfUrl || null,
          event.fileKey || null,
          event.createdBy ? parseInt(event.createdBy) : null,
        ]
      );
      
      const row = result.rows[0];
      return {
        id: row.id.toString(),
        title: row.title,
        description: row.description || '',
        pdfUrl: row.pdf_url || undefined,
        fileKey: row.file_key || undefined,
        createdBy: row.created_by?.toString(),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  },
  
  update: async (id: string, updates: Partial<Event>): Promise<Event | null> => {
    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramCount = 1;
      
      if (updates.title !== undefined) {
        updateFields.push(`title = $${paramCount++}`);
        values.push(updates.title);
      }
      if (updates.description !== undefined) {
        updateFields.push(`description = $${paramCount++}`);
        values.push(updates.description);
      }
      if (updates.pdfUrl !== undefined) {
        updateFields.push(`pdf_url = $${paramCount++}`);
        values.push(updates.pdfUrl);
      }
      if (updates.fileKey !== undefined) {
        updateFields.push(`file_key = $${paramCount++}`);
        values.push(updates.fileKey);
      }
      
      updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);
      
      const result = await query(
        `UPDATE events SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING id, title, description, pdf_url, file_key, created_by, created_at, updated_at`,
        values
      );
      
      if (result.rows.length === 0) return null;
      
      const row = result.rows[0];
      return {
        id: row.id.toString(),
        title: row.title,
        description: row.description || '',
        pdfUrl: row.pdf_url || undefined,
        fileKey: row.file_key || undefined,
        createdBy: row.created_by?.toString(),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    } catch (error) {
      console.error('Error updating event:', error);
      return null;
    }
  },
  
  delete: async (id: string): Promise<boolean> => {
    try {
      const result = await query('DELETE FROM events WHERE id = $1', [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      console.error('Error deleting event:', error);
      return false;
    }
  },
};

// Judge operations
export const judgeDb = {
  findByEventId: async (eventId: string): Promise<Judge[]> => {
    try {
      const result = await query(
        'SELECT j.id, j.name, j.email, j.event_id, j.created_at, e.description as event_description FROM judges j LEFT JOIN events e ON j.event_id = e.id WHERE j.event_id = $1',
        [eventId]
      );
      
      return result.rows.map(row => ({
        id: row.id.toString(),
        name: row.name,
        email: row.email,
        eventId: row.event_id.toString(),
        eventDescription: row.event_description || undefined,
        createdAt: row.created_at,
      }));
    } catch (error) {
      console.error('Error finding judges by event id:', error);
      return [];
    }
  },
  
  findAll: async (): Promise<Judge[]> => {
    try {
      const result = await query(
        'SELECT j.id, j.name, j.email, j.event_id, j.created_at, e.description as event_description FROM judges j LEFT JOIN events e ON j.event_id = e.id'
      );
      
      return result.rows.map(row => ({
        id: row.id.toString(),
        name: row.name,
        email: row.email,
        eventId: row.event_id.toString(),
        eventDescription: row.event_description || undefined,
        createdAt: row.created_at,
      }));
    } catch (error) {
      console.error('Error finding all judges:', error);
      return [];
    }
  },
  
  create: async (judge: Omit<Judge, 'id' | 'createdAt'>): Promise<Judge> => {
    try {
      // Get event description
      const eventResult = await query(
        'SELECT description FROM events WHERE id = $1',
        [judge.eventId]
      );
      
      const eventDescription = eventResult.rows[0]?.description || undefined;
      
      const result = await query(
        'INSERT INTO judges (name, email, event_id) VALUES ($1, $2, $3) RETURNING id, name, email, event_id, created_at',
        [judge.name, judge.email, parseInt(judge.eventId)]
      );
      
      const row = result.rows[0];
      return {
        id: row.id.toString(),
        name: row.name,
        email: row.email,
        eventId: row.event_id.toString(),
        eventDescription,
        createdAt: row.created_at,
      };
    } catch (error) {
      console.error('Error creating judge:', error);
      throw error;
    }
  },
  
  delete: async (id: string): Promise<boolean> => {
    try {
      const result = await query('DELETE FROM judges WHERE id = $1', [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      console.error('Error deleting judge:', error);
      return false;
    }
  },
};
