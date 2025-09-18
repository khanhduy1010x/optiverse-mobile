import React from 'react';
import { View, Text, Button } from 'react-native';

export default function Dashboard({ navigation }: any) {
  return (
    <View style={{ padding: 16 }}>
      <Text>Dashboard</Text>
      <Button title="Go to Settings" onPress={() => navigation.navigate('SettingsStack', { id: 1 })} />
    </View>
  );
}