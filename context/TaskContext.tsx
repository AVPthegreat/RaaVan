import React, { createContext, useContext, useState, useEffect } from 'react';
import { Task, getTasks, addTask as addTaskToDb, updateTaskStatus, deleteTask as deleteTaskFromDb, initDatabase } from '@/services/database';
import { scheduleReminder } from '@/services/notifications';

interface TaskContextType {
    tasks: Task[];
    addTask: (title: string, description: string, dueDate: Date | null, priority: 'low' | 'medium' | 'high') => Promise<void>;
    toggleTask: (id: number, currentStatus: boolean) => Promise<void>;
    deleteTask: (id: number) => Promise<void>;
    isLoading: boolean;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadTasks = async () => {
            await initDatabase();
            const loadedTasks = await getTasks();
            setTasks(loadedTasks);
            setIsLoading(false);
        };
        loadTasks();
    }, []);

    const addTask = async (title: string, description: string, dueDate: Date | null, priority: 'low' | 'medium' | 'high') => {
        const id = await addTaskToDb(title, description, dueDate, priority);
        if (id) {
            const newTask: Task = {
                id,
                title,
                description,
                dueDate: dueDate ? dueDate.toISOString() : null,
                isCompleted: false,
                priority,
            };
            setTasks(prev => [...prev, newTask]);

            if (dueDate && dueDate > new Date()) {
                await scheduleReminder(`Reminder: ${title}`, description || 'Time to get this done!', dueDate);
            }
        }
    };

    const toggleTask = async (id: number, currentStatus: boolean) => {
        await updateTaskStatus(id, !currentStatus);
        setTasks(prev => prev.map(t => t.id === id ? { ...t, isCompleted: !currentStatus } : t));
    };

    const deleteTask = async (id: number) => {
        await deleteTaskFromDb(id);
        setTasks(prev => prev.filter(t => t.id !== id));
    };

    return (
        <TaskContext.Provider value={{ tasks, addTask, toggleTask, deleteTask, isLoading }}>
            {children}
        </TaskContext.Provider>
    );
};

export const useTasks = () => {
    const context = useContext(TaskContext);
    if (context === undefined) {
        throw new Error('useTasks must be used within a TaskProvider');
    }
    return context;
};
