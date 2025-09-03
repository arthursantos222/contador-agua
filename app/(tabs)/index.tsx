import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ConfettiCannon from 'react-native-confetti-cannon';

export default function App() {
  const copo = 500;
  const [metaDiaria, setMetaDiaria] = useState(2000);
  const [agua, setAgua] = useState(0);
  const [historico, setHistorico] = useState<number[]>([]);
  const [iniciado, setIniciado] = useState(false);
  const progressoAnim = useRef(new Animated.Value(0)).current;
  const confettiRef = useRef<ConfettiCannon | null>(null);

  const metas = [1000,1500,2000,2500,3000,3500,4000,4500,5000,5500,6000];

  useEffect(() => {
    const carregar = async () => {
      try {
        const valor = await AsyncStorage.getItem('agua');
        if (valor) setAgua(Number(valor));
        const meta = await AsyncStorage.getItem('metaDiaria');
        if (meta) setMetaDiaria(Number(meta));
        const hist = await AsyncStorage.getItem('historico');
        if (hist) setHistorico(JSON.parse(hist));
      } catch (e) { console.log(e); }
    };
    carregar();
  }, []);

  useEffect(() => {
    const salvar = async () => {
      try {
        await AsyncStorage.setItem('agua', agua.toString());
        await AsyncStorage.setItem('metaDiaria', metaDiaria.toString());
        await AsyncStorage.setItem('historico', JSON.stringify(historico));
      } catch (e) { console.log(e); }
    };
    salvar();

    const progresso = (agua/metaDiaria)*100;
    Animated.timing(progressoAnim, { toValue: Math.min(progresso,100), duration:500, useNativeDriver:false }).start();

    if(agua >= metaDiaria){
      confettiRef.current?.start();
      setHistorico(prev => [...prev, metaDiaria].slice(-7));
      setAgua(0);
    }
  }, [agua, metaDiaria]);

  const formatarLitros = (ml:number) => (ml/1000).toFixed(1);
  const numeroCopos = Math.floor(agua/copo);
  const totalCopos = Math.floor(metaDiaria/copo);

  const apagarHistorico = async () => {
    setHistorico([]);
    await AsyncStorage.removeItem('historico');
  }

  if(!iniciado){
    // Tela Inicial
    return (
      <View style={styles.container}>
        <Text style={styles.titulo}>💧 HidrataBem</Text>
        <Text style={styles.frase}>Mantenha-se hidratado, seu corpo agradece!</Text>
        <TouchableOpacity style={styles.botao} onPress={()=>setIniciado(true)}>
          <Text style={styles.textoBotao}>Iniciar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Tela Principal
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Consumo Diário</Text>

      <View style={styles.infoContainer}>
        <Text style={styles.valor}>{agua} ml</Text>
        <Text style={styles.litros}>{formatarLitros(agua)} L</Text>
        <Text style={styles.copos}>🥤 {numeroCopos}/{totalCopos} copos</Text>
      </View>

      <View style={styles.barraFundo}>
        <Animated.View style={[
          styles.barraProgresso,
          { 
            width: progressoAnim.interpolate({ inputRange:[0,100], outputRange:['0%','100%'] }),
            backgroundColor: progressoAnim.interpolate({
              inputRange:[0,50,99,100],
              outputRange:['#64b5f6','#4caf50','#ffeb3b','#ff9800']
            })
          }
        ]}/>
      </View>

      <TouchableOpacity style={styles.botao} onPress={()=>setAgua(prev=>Math.min(prev+copo,metaDiaria))}>
        <Text style={styles.textoBotao}>Adicionar 500 ml</Text>
      </TouchableOpacity>

      <Text style={styles.subTitulo}>Escolha sua meta diária:</Text>
      <View style={styles.scrollMetas}>
        {metas.map(m=>(
          <TouchableOpacity key={m} style={[styles.metaCard, metaDiaria===m && styles.metaSelecionada]} onPress={()=>setMetaDiaria(m)}>
            <Text style={styles.metaTexto}>{(m/1000).toFixed(1)} L</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[styles.botao,styles.botaoReset]} onPress={()=>setAgua(0)}>
        <Text style={styles.textoBotao}>Resetar</Text>
      </TouchableOpacity>

      <Text style={styles.subTitulo}>Histórico de metas atingidas:</Text>
      {historico.length===0 ? (
        <Text style={{color:'#004d40', fontSize:16}}>Nenhuma meta ainda.</Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {historico.map((h,index)=>(
            <View key={index} style={styles.histCard}>
              <Text style={styles.histTexto}>{(h/1000).toFixed(1)} L</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {historico.length > 0 && (
        <TouchableOpacity style={[styles.botao, styles.botaoApagar]} onPress={apagarHistorico}>
          <Text style={styles.textoBotao}>Apagar Histórico</Text>
        </TouchableOpacity>
      )}

      <ConfettiCannon ref={confettiRef} count={150} origin={{x:-10,y:0}} fadeOut={true}/>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:{flexGrow:1,justifyContent:'center',alignItems:'center',backgroundColor:'#e0f7fa',padding:20},
  titulo:{fontSize:36,fontWeight:'bold',color:'#00796b',marginBottom:5},
  frase:{fontSize:16,color:'#004d40',marginBottom:20,textAlign:'center'},
  infoContainer:{alignItems:'center',marginBottom:10},
  valor:{fontSize:32,fontWeight:'bold',color:'#004d40'},
  litros:{fontSize:20,color:'#00695c',marginTop:5},
  copos:{fontSize:18,color:'#00796b',marginTop:3},
  barraFundo:{width:'85%',height:25,backgroundColor:'#b2ebf2',borderRadius:15,overflow:'hidden',marginBottom:15},
  barraProgresso:{height:'100%',borderRadius:15},
  botao:{backgroundColor:'#00796b',paddingVertical:15,paddingHorizontal:50,borderRadius:12,marginVertical:10},
  botaoReset:{backgroundColor:'#c62828'},
  botaoApagar:{backgroundColor:'#ff5722'},
  textoBotao:{color:'#fff',fontSize:18,fontWeight:'bold'},
  subTitulo:{fontSize:18,fontWeight:'bold',color:'#004d40',marginTop:15,marginBottom:5},
  scrollMetas:{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',marginVertical:5},
  metaCard:{backgroundColor:'#b2ebf2',padding:15,borderRadius:12,margin:5,minWidth:70,alignItems:'center'},
  metaSelecionada:{backgroundColor:'#4caf50'},
  metaTexto:{fontWeight:'bold',fontSize:16,color:'#004d40'},
  histCard:{backgroundColor:'#64b5f6',padding:10,borderRadius:10,marginHorizontal:5,minWidth:70,alignItems:'center'},
  histTexto:{color:'#fff',fontWeight:'bold',fontSize:16},
});
