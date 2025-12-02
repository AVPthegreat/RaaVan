import * as SQLite from 'expo-sqlite';

export interface Task {
  id: number;
  title: string;
  description: string;
  dueDate: string | null;
  isCompleted: boolean;
  priority: 'low' | 'medium' | 'high';
}

let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async () => {
  try {
    db = await SQLite.openDatabaseAsync('raavan.db');
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        dueDate TEXT,
        isCompleted INTEGER DEFAULT 0,
        priority TEXT DEFAULT 'medium'
      );
    `);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

export const getTasks = async (): Promise<Task[]> => {
  if (!db) await initDatabase();
  try {
    const result = await db!.getAllAsync<any>('SELECT * FROM tasks ORDER BY isCompleted ASC, dueDate ASC');
    return result.map(row => ({
      ...row,
      isCompleted: !!row.isCompleted, // Convert 0/1 to boolean
    }));
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return [];
  }
};

export const addTask = async (title: string, description: string, dueDate: Date | null, priority: 'low' | 'medium' | 'high') => {
  if (!db) await initDatabase();
  try {
    const result = await db!.runAsync(
      'INSERT INTO tasks (title, description, dueDate, isCompleted, priority) VALUES (?, ?, ?, ?, ?)',
      title,
      description,
      dueDate ? dueDate.toISOString() : null,
      0,
      priority
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error adding task:', error);
    return null;
  }
};

export const updateTaskStatus = async (id: number, isCompleted: boolean) => {
  if (!db) await initDatabase();
  try {
    await db!.runAsync('UPDATE tasks SET isCompleted = ? WHERE id = ?', isCompleted ? 1 : 0, id);
  } catch (error) {
    console.error('Error updating task status:', error);
  }
};

export const deleteTask = async (id: number) => {
  if (!db) await initDatabase();
  try {
    await db!.runAsync('DELETE FROM tasks WHERE id = ?', id);
  } catch (error) {
    console.error('Error deleting task:', error);
  }
};
