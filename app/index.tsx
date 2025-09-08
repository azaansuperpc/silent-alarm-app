import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import DatePicker from 'react-native-date-picker';
import * as Haptics from 'expo-haptics';
import {
  Alarm,
  loadAlarms,
  saveAlarms,
  scheduleAlarmNotification,
  cancelAlarmNotification,
  playAlarmSound,
} from '../services/alarmService';

const { width, height } = Dimensions.get('window');

export default function AlarmApp() {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [alarmLabel, setAlarmLabel] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    loadAlarmsFromStorage();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadAlarmsFromStorage = async () => {
    const savedAlarms = await loadAlarms();
    setAlarms(savedAlarms);
  };

  const addAlarm = async () => {
    if (!alarmLabel.trim()) {
      setAlarmLabel('Alarm');
    }

    const timeString = `${selectedTime.getHours().toString().padStart(2, '0')}:${selectedTime.getMinutes().toString().padStart(2, '0')}`;
    
    const newAlarm: Alarm = {
      id: Date.now().toString(),
      time: timeString,
      label: alarmLabel || 'Alarm',
      isActive: true,
      days: [],
    };

    try {
      const notificationId = await scheduleAlarmNotification(newAlarm);
      newAlarm.notificationId = notificationId;
      
      const updatedAlarms = [...alarms, newAlarm];
      setAlarms(updatedAlarms);
      await saveAlarms(updatedAlarms);
      
      setShowAddModal(false);
      setAlarmLabel('');
      setSelectedTime(new Date());
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Error', 'Failed to set alarm');
    }
  };

  const toggleAlarm = async (id: string) => {
    const updatedAlarms = alarms.map(alarm => {
      if (alarm.id === id) {
        return { ...alarm, isActive: !alarm.isActive };
      }
      return alarm;
    });

    setAlarms(updatedAlarms);
    await saveAlarms(updatedAlarms);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const deleteAlarm = async (id: string) => {
    const alarmToDelete = alarms.find(alarm => alarm.id === id);
    if (alarmToDelete?.notificationId) {
      await cancelAlarmNotification(alarmToDelete.notificationId);
    }
    
    const updatedAlarms = alarms.filter(alarm => alarm.id !== id);
    setAlarms(updatedAlarms);
    await saveAlarms(updatedAlarms);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  };

  const formatTime = (time: Date) => {
    return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderAlarm = ({ item }: { item: Alarm }) => (
    <BlurView intensity={20} tint="light" style={styles.alarmCard}>
      <View style={styles.alarmContent}>
        <View style={styles.alarmInfo}>
          <Text style={[styles.alarmTime, !item.isActive && styles.inactiveText]}>
            {item.time}
          </Text>
          <Text style={[styles.alarmLabel, !item.isActive && styles.inactiveText]}>
            {item.label}
          </Text>
        </View>
        
        <View style={styles.alarmControls}>
          <TouchableOpacity
            style={[styles.toggleButton, item.isActive && styles.activeToggle]}
            onPress={() => toggleAlarm(item.id)}
          >
            <Ionicons 
              name={item.isActive ? 'alarm' : 'alarm-outline'} 
              size={24} 
              color={item.isActive ? '#fff' : '#666'} 
            />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => deleteAlarm(item.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#ff4444" />
          </TouchableOpacity>
        </View>
      </View>
    </BlurView>
  );

  return (
    <LinearGradient colors={['#667eea', '#764ba2']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Silent Alarm</Text>
          <Text style={styles.currentTime}>{formatTime(currentTime)}</Text>
        </View>

        <FlatList
          data={alarms}
          renderItem={renderAlarm}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.alarmsList}
          showsVerticalScrollIndicator={false}
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <LinearGradient colors={['#ff6b6b', '#ee5a24']} style={styles.addButtonGradient}>
            <Ionicons name="add" size={32} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>

        <Modal
          visible={showAddModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowAddModal(false)}
        >
          <BlurView intensity={100} tint="dark" style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Add New Alarm</Text>
              
              <TouchableOpacity
                style={styles.timeSelector}
                onPress={() => setShowTimePicker(true)}
              >
                <Ionicons name="time-outline" size={24} color="#667eea" />
                <Text style={styles.timeSelectorText}>
                  {formatTime(selectedTime)}
                </Text>
              </TouchableOpacity>

              <TextInput
                style={styles.labelInput}
                placeholder="Alarm label (optional)"
                value={alarmLabel}
                onChangeText={setAlarmLabel}
                placeholderTextColor="#999"
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setShowAddModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={addAlarm}
                >
                  <Text style={styles.confirmButtonText}>Add Alarm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </BlurView>

          <Modal
            visible={showTimePicker}
            transparent
            animationType="fade"
            onRequestClose={() => setShowTimePicker(false)}
          >
            <BlurView intensity={100} tint="dark" style={styles.modalContainer}>
              <View style={styles.timePickerModal}>
                <Text style={styles.timePickerTitle}>Select Time</Text>
                <DatePicker
                  date={selectedTime}
                  onDateChange={setSelectedTime}
                  mode="time"
                  textColor="#333"
                />
                <TouchableOpacity
                  style={styles.timePickerConfirm}
                  onPress={() => setShowTimePicker(false)}
                >
                  <Text style={styles.timePickerConfirmText}>Done</Text>
                </TouchableOpacity>
              </View>
            </BlurView>
          </Modal>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    textAlign: 'center',
  },
  currentTime: {
    fontSize: 18,
    fontFamily: 'Inter_400Regular',
    color: '#fff',
    opacity: 0.8,
    marginTop: 8,
  },
  alarmsList: {
    paddingVertical: 20,
  },
  alarmCard: {
    marginBottom: 15,
    borderRadius: 16,
    overflow: 'hidden',
  },
  alarmContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  alarmInfo: {
    flex: 1,
  },
  alarmTime: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },
  alarmLabel: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: '#fff',
    opacity: 0.8,
    marginTop: 4,
  },
  inactiveText: {
    opacity: 0.5,
  },
  alarmControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeToggle: {
    backgroundColor: '#4CAF50',
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    borderRadius: 28,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  addButtonGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 24,
  },
  timeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  timeSelectorText: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    color: '#333',
  },
  labelInput: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: '#333',
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f1f3f4',
  },
  confirmButton: {
    backgroundColor: '#667eea',
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#666',
  },
  confirmButtonText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
  },
  timePickerModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  timePickerTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: '#333',
    marginBottom: 20,
  },
  timePickerConfirm: {
    backgroundColor: '#667eea',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },
  timePickerConfirmText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
  },
});
