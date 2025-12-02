import React from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import COLORS from '@/constants/colors.constant';
import { Header } from '@/components/common/Header/Header.component';

export default function UpdateFlashcard({ navigation, route }: any) {
  const { flashcard, onUpdate } = route.params;
  const [front, setFront] = React.useState(flashcard?.front || '');
  const [back, setBack] = React.useState(flashcard?.back || '');

  const handleUpdateSubmit = () => {
    if (front.trim() === '') {
      return;
    }
    onUpdate({
      deckId: flashcard.deckId,
      front,
      back,
    });
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Header title={'Update Flashcard'} hasBack={true}></Header>

      <ScrollView contentContainerStyle={{
        gap: 20,
        padding: 8
      }}>
        <TextInput
          style={styles.input}
          placeholder="Enter front of flashcard"
          value={front}
          onChangeText={setFront}
          multiline={true}
          numberOfLines={10}
        />

        <TextInput
          style={styles.input}
          placeholder="Enter back of flashcard"
          value={back}
          onChangeText={setBack}
          multiline={true}
          numberOfLines={10}
        />

        <TouchableOpacity onPress={handleUpdateSubmit} style={styles.actionButton}>
          <Text style={styles.buttonText}>Save Changes</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white900,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center'
  },
  cancelButtonText: {
    color: COLORS.black700,
    fontSize: 16,
    textAlign: 'center'
  },
  input: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  actionButton: {
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 8,
    width: '100%',
    marginBottom: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
});
