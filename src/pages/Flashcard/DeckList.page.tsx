import React from 'react';
import { View, Text, Button } from 'react-native';

export default function DeckList({ navigation }: any) {
  return (
    <View style={{ padding: 16 }}>
      <Text>DeckList</Text>
      <Button title="Go to Dashboard" onPress={() => navigation.navigate('DashboardStack', { id: 1 })} />
    </View>
  );
}