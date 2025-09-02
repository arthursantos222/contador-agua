import React, { useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

export default function App() {
  const [agua, setAgua] = useState(0);

  const adicionarAgua = () => {
    setAgua(agua + 500);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>💧 Contador de Água</Text>
      <Text style={styles.valor}>{agua} ml</Text>
      <Button title="Adicionar 500ml" onPress={adicionarAgua} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0f7fa'
  },
  titulo: {
    fontSize: 32,
    marginBottom: 20
  },
  valor: {
    fontSize: 28,
    marginBottom: 20
  }
});
