import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, CameraType } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/RootNavigator';
import { Button } from '../../components/Button';
import { api } from '../../services/api';
import { useAuthStore } from '../../stores/auth';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Kyc'>;
};

export function KycScreen({ navigation }: Props) {
  const [step, setStep] = useState<'intro' | 'id-front' | 'id-back' | 'selfie' | 'processing'>('intro');
  const [idFront, setIdFront] = useState<string | null>(null);
  const [idBack, setIdBack] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();

  const requestCameraPermission = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera access is required for ID verification');
      return false;
    }
    return true;
  };

  const captureImage = async (type: 'id-front' | 'id-back' | 'selfie') => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      
      if (type === 'id-front') {
        setIdFront(imageUri);
        setStep('id-back');
      } else if (type === 'id-back') {
        setIdBack(imageUri);
        setStep('selfie');
      } else if (type === 'selfie') {
        setSelfie(imageUri);
        submitVerification(imageUri);
      }
    }
  };

  const submitVerification = async (selfieUri: string) => {
    setStep('processing');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('documentType', 'drivers_license');
      
      // In production, these would be actual file uploads
      formData.append('documentFront', {
        uri: idFront!,
        type: 'image/jpeg',
        name: 'id-front.jpg',
      } as any);
      
      formData.append('documentBack', {
        uri: idBack!,
        type: 'image/jpeg',
        name: 'id-back.jpg',
      } as any);
      
      formData.append('selfie', {
        uri: selfieUri,
        type: 'image/jpeg',
        name: 'selfie.jpg',
      } as any);

      const response = await api.post('/kyc/verify', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.status === 'APPROVED') {
        Alert.alert(
          'Verification Successful',
          'Your age has been verified. Welcome to VapeFleet!',
          [{ text: 'Continue', onPress: () => navigation.navigate('Main') }]
        );
      } else {
        Alert.alert(
          'Verification Failed',
          response.data.rejectionReason || 'Unable to verify your age. Please try again.',
          [{ text: 'OK' }]
        );
        setStep('intro');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to submit verification. Please try again.');
      setStep('intro');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 'intro':
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>Age Verification Required</Text>
            <Text style={styles.subtitle}>
              To comply with regulations, we need to verify you're 21 or older
            </Text>
            
            <View style={styles.requirements}>
              <Text style={styles.requirementsTitle}>You'll need:</Text>
              <Text style={styles.requirement}>• Government-issued photo ID</Text>
              <Text style={styles.requirement}>• Good lighting for photos</Text>
              <Text style={styles.requirement}>• 2-3 minutes to complete</Text>
            </View>

            <View style={styles.privacy}>
              <Text style={styles.privacyTitle}>🔒 Your Privacy Matters</Text>
              <Text style={styles.privacyText}>
                Your information is encrypted and only used for age verification.
                We never share your data with third parties.
              </Text>
            </View>

            <Button
              title="Start Verification"
              onPress={() => setStep('id-front')}
              variant="primary"
            />
          </View>
        );

      case 'id-front':
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>Step 1: Front of ID</Text>
            <Text style={styles.subtitle}>
              Take a clear photo of the front of your driver's license or state ID
            </Text>
            
            <View style={styles.imagePreview}>
              {idFront ? (
                <Image source={{ uri: idFront }} style={styles.previewImage} />
              ) : (
                <View style={styles.placeholder}>
                  <Text style={styles.placeholderText}>📷</Text>
                  <Text>ID Front</Text>
                </View>
              )}
            </View>

            <Button
              title="Capture Front of ID"
              onPress={() => captureImage('id-front')}
              variant="primary"
            />
          </View>
        );

      case 'id-back':
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>Step 2: Back of ID</Text>
            <Text style={styles.subtitle}>
              Now take a photo of the back of your ID
            </Text>
            
            <View style={styles.imagePreview}>
              {idBack ? (
                <Image source={{ uri: idBack }} style={styles.previewImage} />
              ) : (
                <View style={styles.placeholder}>
                  <Text style={styles.placeholderText}>📷</Text>
                  <Text>ID Back</Text>
                </View>
              )}
            </View>

            <Button
              title="Capture Back of ID"
              onPress={() => captureImage('id-back')}
              variant="primary"
            />
          </View>
        );

      case 'selfie':
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>Step 3: Take a Selfie</Text>
            <Text style={styles.subtitle}>
              Take a clear selfie to match with your ID photo
            </Text>
            
            <View style={styles.imagePreview}>
              {selfie ? (
                <Image source={{ uri: selfie }} style={styles.previewImage} />
              ) : (
                <View style={styles.placeholder}>
                  <Text style={styles.placeholderText}>🤳</Text>
                  <Text>Selfie</Text>
                </View>
              )}
            </View>

            <Button
              title="Take Selfie"
              onPress={() => captureImage('selfie')}
              variant="primary"
            />
          </View>
        );

      case 'processing':
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>Verifying...</Text>
            <Text style={styles.subtitle}>
              Please wait while we verify your information
            </Text>
            <View style={styles.processingContainer}>
              <Text style={styles.processingIcon}>⏳</Text>
              <Text style={styles.processingText}>This usually takes 10-30 seconds</Text>
            </View>
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {renderStep()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flexGrow: 1,
    padding: 20,
  },
  stepContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  requirements: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  requirementsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  requirement: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 8,
    lineHeight: 20,
  },
  privacy: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  privacyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 8,
  },
  privacyText: {
    fontSize: 14,
    color: '#1e40af',
    lineHeight: 20,
  },
  imagePreview: {
    marginBottom: 32,
    alignItems: 'center',
  },
  previewImage: {
    width: 300,
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  placeholder: {
    width: 300,
    height: 200,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
  },
  placeholderText: {
    fontSize: 48,
    marginBottom: 8,
  },
  processingContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  processingIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  processingText: {
    fontSize: 16,
    color: '#6b7280',
  },
});