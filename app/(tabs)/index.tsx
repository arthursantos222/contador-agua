import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Home() {
  const copo = 500; // ml por copo
  const metaDiaria = 3000; // 3 litros
  const [agua, setAgua] = useState<number>(0);
  const progressoAnim = useRef(new Animated.Value(0)).current;

  // Carregar valor salvo
  useEffect(() => {
    const carregarAgua = async () => {
      try {
        const valor = await AsyncStorage.getItem('agua');
        if (valor !== null) {
          setAgua(Number(valor));
        }
      } catch (e) {
        console.log('Erro ao carregar dados:', e);
      }
    };
    carregarAgua();
  }, []);

  // Salvar valor e animar barra
  useEffect(() => {
    const salvarAgua = async () => {
      try {
        await AsyncStorage.setItem('agua', agua.toString());
      } catch (e) {
        console.log('Erro ao salvar dados:', e);
      }
    };
    salvarAgua();

    const progresso = (agua / metaDiaria) * 100;
    Animated.timing(progressoAnim, {
      toValue: progresso,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [agua]);

  // Reset automático à meia-noite
  useEffect(() => {
    const agora = new Date();
    const proximaMeiaNoite = new Date(
      agora.getFullYear(),
      agora.getMonth(),
      agora.getDate() + 1,
      0, 0, 0, 0
    );
    const tempoParaReset = proximaMeiaNoite.getTime() - agora.getTime();

    const timer = setTimeout(() => setAgua(0), tempoParaReset);
    return () => clearTimeout(timer);
  }, [agua]);

  const adicionarAgua = () => setAgua(prev => Math.min(prev + copo, metaDiaria));
  const resetarAgua = () => setAgua(0);

  const formatarLitros = (ml: number) => (ml / 1000).toFixed(1);
  const numeroCopos = Math.floor(agua / copo);
  const totalCopos = Math.floor(metaDiaria / copo);

  // Gradiente de cores para barra
  const corBarra = progressoAnim.interpolate({
    inputRange: [0, 50, 99, 100],
    outputRange: ['#64b5f6', '#4caf50', '#ffeb3b', '#ff9800'],
  });

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>💧 Contador de Água</Text>

      <View style={styles.infoContainer}>
        <Text style={styles.valor}>{agua} ml</Text>
        <Text style={styles.litros}>{formatarLitros(agua)} L</Text>
        <Text style={styles.copos}>🥤 {numeroCopos}/{totalCopos} copos</Text>
      </View>

      <View style={styles.barraFundo}>
        <Animated.View
          style={[
            styles.barraProgresso,
            {
              width: progressoAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
              backgroundColor: corBarra,
            },
          ]}
        />
      </View>

      <TouchableOpacity style={styles.botao} onPress={adicionarAgua}>
        <Text style={styles.textoBotao}>Adicionar 500ml</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.botao, styles.botaoReset]} onPress={resetarAgua}>
        <Text style={styles.textoBotao}>Resetar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#e0f7fa', padding: 20 },
  titulo: { fontSize: 34, fontWeight: 'bold', marginBottom: 30, color: '#00796b' },
  infoContainer: { alignItems: 'center', marginBottom: 20 },
  valor: { fontSize: 32, fontWeight: 'bold', color: '#004d40' },
  litros: { fontSize: 22, color: '#00695c', marginTop: 5 },
  copos: { fontSize: 18, color: '#00796b', marginTop: 5 },
  barraFundo: { width: '85%', height: 25, backgroundColor: '#b2ebf2', borderRadius: 15, overflow: 'hidden', marginBottom: 30 },
  barraProgresso: { height: '100%', borderRadius: 15 },
  botao: { backgroundColor: '#00796b', paddingVertical: 15, paddingHorizontal: 50, borderRadius: 12, marginBottom: 15 },
  botaoReset: { backgroundColor: '#c62828' },
  textoBotao: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
