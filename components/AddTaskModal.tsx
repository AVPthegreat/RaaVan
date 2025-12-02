import React, { useState } from 'react';
import {
    Modal,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Platform,
    KeyboardAvoidingView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '@/context/TaskContext';

interface AddTaskModalProps {
    visible: boolean;
    onClose: () => void;
}

export default function AddTaskModal({ visible, onClose }: AddTaskModalProps) {
    const { addTask } = useTasks();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState<Date | null>(new Date());
    const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
    const [showDatePicker, setShowDatePicker] = useState(false);

    const handleSave = async () => {
        if (!title.trim()) return;
        await addTask(title, description, dueDate, priority);
        resetForm();
        onClose();
    };

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setDueDate(new Date());
        setPriority('medium');
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                <BlurView intensity={90} tint="dark" style={styles.content}>
                    <View style={styles.header}>
                        <Text style={styles.title}>New Mission</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color="#FFF" />
                        </TouchableOpacity>
                    </View>

                    <TextInput
                        style={styles.inputTitle}
                        placeholder="Mission Title"
                        placeholderTextColor="#666"
                        value={title}
                        onChangeText={setTitle}
                        autoFocus
                    />

                    <TextInput
                        style={styles.inputDesc}
                        placeholder="Description / Notes"
                        placeholderTextColor="#666"
                        value={description}
                        onChangeText={setDescription}
                        multiline
                    />

                    <View style={styles.row}>
                        <Text style={styles.label}>Priority</Text>
                        <View style={styles.priorityContainer}>
                            {(['low', 'medium', 'high'] as const).map((p) => (
                                <TouchableOpacity
                                    key={p}
                                    style={[
                                        styles.priorityButton,
                                        priority === p && styles.priorityActive,
                                        { borderColor: getPriorityColor(p) },
                                    ]}
                                    onPress={() => setPriority(p)}
                                >
                                    <Text
                                        style={[
                                            styles.priorityText,
                                            priority === p && { color: '#000' },
                                        ]}
                                    >
                                        {p.toUpperCase()}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.row}>
                        <Text style={styles.label}>Deadline</Text>
                        <TouchableOpacity
                            style={styles.dateButton}
                            onPress={() => setShowDatePicker(true)}
                        >
                            <Text style={styles.dateText}>
                                {dueDate ? dueDate.toLocaleString() : 'No Deadline'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {showDatePicker && (
                        <DateTimePicker
                            value={dueDate || new Date()}
                            mode="datetime"
                            display="default"
                            onChange={(event, selectedDate) => {
                                setShowDatePicker(false);
                                if (selectedDate) setDueDate(selectedDate);
                            }}
                        />
                    )}

                    <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                        <Text style={styles.saveButtonText}>INITIALIZE MISSION</Text>
                    </TouchableOpacity>
                </BlurView>
            </KeyboardAvoidingView>
        </Modal>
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
    container: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    content: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        paddingBottom: 40,
        backgroundColor: 'rgba(10,10,10,0.95)',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#00D4FF',
        letterSpacing: 1,
    },
    inputTitle: {
        fontSize: 24,
        color: '#FFF',
        marginBottom: 15,
        fontWeight: '600',
    },
    inputDesc: {
        fontSize: 16,
        color: '#CCC',
        marginBottom: 20,
        minHeight: 60,
    },
    row: {
        marginBottom: 20,
    },
    label: {
        color: '#666',
        fontSize: 12,
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    priorityContainer: {
        flexDirection: 'row',
        gap: 10,
    },
    priorityButton: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 15,
        borderWidth: 1,
    },
    priorityActive: {
        backgroundColor: '#FFF',
    },
    priorityText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    dateButton: {
        padding: 12,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 8,
    },
    dateText: {
        color: '#FFF',
    },
    saveButton: {
        backgroundColor: '#00D4FF',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
    },
    saveButtonText: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 16,
        letterSpacing: 1,
    },
});
