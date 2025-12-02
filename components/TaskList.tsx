import React from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '@/context/TaskContext';
import { Task } from '@/services/database';

export default function TaskList() {
    const { tasks, toggleTask, deleteTask, isLoading } = useTasks();

    const renderItem = ({ item }: { item: Task }) => {
        const isOverdue = item.dueDate && new Date(item.dueDate) < new Date() && !item.isCompleted;

        return (
            <View style={styles.taskContainer}>
                <TouchableOpacity
                    style={styles.checkbox}
                    onPress={() => toggleTask(item.id, item.isCompleted)}
                >
                    {item.isCompleted && <Ionicons name="checkmark" size={18} color="#000" />}
                </TouchableOpacity>

                <View style={styles.taskContent}>
                    <Text style={[styles.taskTitle, item.isCompleted && styles.completedText]}>
                        {item.title}
                    </Text>
                    {item.description ? (
                        <Text style={styles.taskDesc} numberOfLines={1}>
                            {item.description}
                        </Text>
                    ) : null}
                    {item.dueDate && (
                        <Text style={[styles.taskDate, isOverdue && styles.overdueText]}>
                            {new Date(item.dueDate).toLocaleString()}
                        </Text>
                    )}
                </View>

                <View style={styles.actions}>
                    <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(item.priority) }]} />
                    <TouchableOpacity onPress={() => deleteTask(item.id)} style={styles.deleteBtn}>
                        <Ionicons name="trash-outline" size={20} color="#666" />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    if (isLoading) {
        return (
            <View style={styles.center}>
                <Text style={styles.loadingText}>Loading Missions...</Text>
            </View>
        );
    }

    if (tasks.length === 0) {
        return (
            <View style={styles.center}>
                <Ionicons name="checkmark-done-circle-outline" size={64} color="#333" />
                <Text style={styles.emptyText}>No active missions.</Text>
                <Text style={styles.subText}>Enjoy your downtime, Sir.</Text>
            </View>
        );
    }

    return (
        <FlatList
            data={tasks}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
        />
    );
}

const getPriorityColor = (priority: string) => {
    switch (priority) {
        case 'high': return '#FF4444';
        case 'medium': return '#FFD700';
        case 'low': return '#00D4FF';
        default: return '#FFF';
    }
};

const styles = StyleSheet.create({
    list: {
        padding: 20,
        paddingBottom: 100,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    loadingText: {
        color: '#00D4FF',
        fontSize: 16,
    },
    emptyText: {
        color: '#FFF',
        fontSize: 18,
        marginTop: 20,
        fontWeight: 'bold',
    },
    subText: {
        color: '#666',
        marginTop: 5,
    },
    taskContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
        marginBottom: 10,
        padding: 15,
        borderRadius: 12,
        borderLeftWidth: 3,
        borderLeftColor: '#00D4FF',
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#00D4FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
        backgroundColor: 'rgba(0, 212, 255, 0.1)',
    },
    taskContent: {
        flex: 1,
    },
    taskTitle: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
    completedText: {
        color: '#666',
        textDecorationLine: 'line-through',
    },
    taskDesc: {
        color: '#999',
        fontSize: 12,
        marginTop: 2,
    },
    taskDate: {
        color: '#666',
        fontSize: 10,
        marginTop: 4,
    },
    overdueText: {
        color: '#FF4444',
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    priorityDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    deleteBtn: {
        padding: 5,
    },
});
