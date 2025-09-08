import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export interface Alarm {
  id: string;
  time: string;
  label: string;
  isActive: boolean;
  days: string[];
  notificationId?: string;
}

const STORAGE_KEY = 'alarms';

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const initializeAlarmService = async () => {
  // Configure audio to play even in silent mode
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: false,
    interruptionModeIOS: Audio.INTERRUPTION_MODE_IOS_DO_NOT_MIX,
    playsInSilentModeIOS: true, // This is key for silent mode
    shouldDuckAndroid: true,
    interruptionModeAndroid: Audio.INTERRUPTION_MODE_ANDROID_DO_NOT_MIX,
    playThroughEarpieceAndroid: false,
    staysActiveInBackground: true,
  });

  // Request notification permissions
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('alarm', {
      name: 'Alarm notifications',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF0000',
      sound: 'default',
      enableVibrate: true,
    });
  }

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    alert('Notification permissions are required for alarms to work!');
  }
};

export const saveAlarms = async (alarms: Alarm[]) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(alarms));
  } catch (error) {
    console.error('Error saving alarms:', error);
  }
};

export const loadAlarms = async (): Promise<Alarm[]> => {
  try {
    const alarmsJson = await AsyncStorage.getItem(STORAGE_KEY);
    return alarmsJson ? JSON.parse(alarmsJson) : [];
  } catch (error) {
    console.error('Error loading alarms:', error);
    return [];
  }
};

export const scheduleAlarmNotification = async (alarm: Alarm): Promise<string> => {
  const [hours, minutes] = alarm.time.split(':').map(Number);
  
  const trigger = {
    hour: hours,
    minute: minutes,
    repeats: true,
  };

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Alarm',
      body: alarm.label || 'Wake up!',
      sound: 'default',
      priority: Notifications.AndroidNotificationPriority.MAX,
      vibrate: [0, 250, 250, 250],
    },
    trigger,
  });

  return notificationId;
};

export const cancelAlarmNotification = async (notificationId: string) => {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
};

export const playAlarmSound = async () => {
  try {
    const { sound } = await Audio.Sound.createAsync(
      { uri: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
      { 
        shouldPlay: true, 
        isLooping: true,
        volume: 1.0,
      }
    );
    
    return sound;
  } catch (error) {
    console.error('Error playing alarm sound:', error);
    return null;
  }
};
