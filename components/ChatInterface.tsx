import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    Animated,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { speak } from '@/services/voice';
import { generateResponse } from '@/services/ai';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'raavan';
    timestamp: Date;
}

export default function ChatInterface() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            text: 'Hello Sir. All systems are online. How may I assist you today?',
            sender: 'raavan',
            timestamp: new Date(),
        },
    ]);
    const [inputText, setInputText] = useState('');
    const [isListening, setIsListening] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    const sendMessage = () => {
        if (!inputText.trim()) return;

        const newMessage: Message = {
            id: Date.now().toString(),
            text: inputText,
            sender: 'user',
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, newMessage]);
        setInputText('');

        // Simulate Raavan response
        setTimeout(async () => {
            const aiText = await generateResponse(inputText);
            const response: Message = {
                id: (Date.now() + 1).toString(),
                text: aiText,
                sender: 'raavan',
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, response]);
            speak(response.text);
        }, 1000);
    };

    useEffect(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
    }, [messages]);

    const renderMessage = ({ item }: { item: Message }) => {
        const isRaavan = item.sender === 'raavan';
        return (
            <View
                style={[
                    styles.messageContainer,
                    isRaavan ? styles.raavanMessage : styles.userMessage,
                ]}
            >
                <Text style={[styles.messageText, isRaavan ? styles.raavanText : styles.userText]}>
                    {item.text}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>R.A.A.V.A.N.</Text>
                <View style={styles.statusIndicator} />
            </View>

            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.messageList}
                showsVerticalScrollIndicator={false}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
                style={styles.inputContainer}
            >
                <BlurView intensity={80} tint="dark" style={styles.inputBlur}>
                    <TextInput
                        style={styles.input}
                        value={inputText}
                        onChangeText={setInputText}
                        placeholder="Type a command..."
                        placeholderTextColor="#666"
                        returnKeyType="send"
                        onSubmitEditing={sendMessage}
                    />
                    <TouchableOpacity
                        style={styles.micButton}
                        onPress={() => setIsListening(!isListening)}
                    >
                        <Ionicons
                            name={isListening ? 'mic' : 'mic-outline'}
                            size={24}
                            color={isListening ? '#FF4444' : '#00D4FF'}
                        />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
                        <Ionicons name="arrow-up" size={24} color="#000" />
                    </TouchableOpacity>
                </BlurView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#050505',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#1A1A1A',
    },
    headerTitle: {
        color: '#00D4FF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    statusIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#00D4FF',
        marginLeft: 10,
        shadowColor: '#00D4FF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 5,
    },
    messageList: {
        paddingHorizontal: 20,
        paddingBottom: 100,
        paddingTop: 20,
    },
    messageContainer: {
        maxWidth: '80%',
        marginVertical: 5,
        padding: 15,
        borderRadius: 20,
    },
    raavanMessage: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(0, 212, 255, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(0, 212, 255, 0.3)',
        borderTopLeftRadius: 4,
    },
    userMessage: {
        alignSelf: 'flex-end',
        backgroundColor: '#00D4FF',
        borderTopRightRadius: 4,
    },
    messageText: {
        fontSize: 16,
        lineHeight: 24,
    },
    raavanText: {
        color: '#E0E0E0',
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    },
    userText: {
        color: '#000',
        fontWeight: '500',
    },
    inputContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    inputBlur: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
    },
    input: {
        flex: 1,
        height: 45,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 25,
        paddingHorizontal: 20,
        color: '#FFF',
        marginRight: 10,
    },
    micButton: {
        width: 45,
        height: 45,
        borderRadius: 25,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    sendButton: {
        width: 45,
        height: 45,
        borderRadius: 25,
        backgroundColor: '#00D4FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
