// In-memory database simulation
// In production, replace this with actual database (MongoDB, PostgreSQL, etc.)

import { User, Event, Judge } from './types';
import bcrypt from 'bcryptjs';

// In-memory storage (replace with actual database in production)
let users: User[] = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@cmis.tamu.edu',
    password: bcrypt.hashSync('admin123', 10), // Default password: admin123
    role: 'admin',
    createdAt: new Date(),
  },
];

let events: Event[] = [];
let judges: Judge[] = [];

// User operations
export const userDb = {
  findByUsername: async (username: string): Promise<User | null> => {
    return users.find(u => u.username === username) || null;
  },
  
  findById: async (id: string): Promise<User | null> => {
    return users.find(u => u.id === id) || null;
  },
  
  create: async (user: Omit<User, 'id' | 'createdAt'>): Promise<User> => {
    const newUser: User = {
      ...user,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    users.push(newUser);
    return newUser;
  },
};

// Event operations
export const eventDb = {
  findAll: async (): Promise<Event[]> => {
    return [...events];
  },
  
  findById: async (id: string): Promise<Event | null> => {
    return events.find(e => e.id === id) || null;
  },
  
  create: async (event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<Event> => {
    const newEvent: Event = {
      ...event,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    events.push(newEvent);
    return newEvent;
  },
  
  update: async (id: string, updates: Partial<Event>): Promise<Event | null> => {
    const index = events.findIndex(e => e.id === id);
    if (index === -1) return null;
    
    events[index] = {
      ...events[index],
      ...updates,
      updatedAt: new Date(),
    };
    return events[index];
  },
  
  delete: async (id: string): Promise<boolean> => {
    const index = events.findIndex(e => e.id === id);
    if (index === -1) return false;
    events.splice(index, 1);
    return true;
  },
};

// Judge operations
export const judgeDb = {
  findByEventId: async (eventId: string): Promise<Judge[]> => {
    return judges.filter(j => j.eventId === eventId);
  },
  
  findAll: async (): Promise<Judge[]> => {
    return [...judges];
  },
  
  create: async (judge: Omit<Judge, 'id' | 'createdAt'>): Promise<Judge> => {
    const newJudge: Judge = {
      ...judge,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    judges.push(newJudge);
    return newJudge;
  },
  
  delete: async (id: string): Promise<boolean> => {
    const index = judges.findIndex(j => j.id === id);
    if (index === -1) return false;
    judges.splice(index, 1);
    return true;
  },
};

