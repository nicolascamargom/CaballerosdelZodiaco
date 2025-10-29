import { useEffect, useState, useRef } from "react";
import { View, Text, Image, ActivityIndicator, StyleSheet, Animated, PanResponder, Button, Alert } from "react-native";
import { useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";

export default function Detalle() {
  const { nombre } = useLocalSearchParams();
  const nombreStr = Array.isArray(nombre) ? nombre[0] : nombre ?? "";
  const [caballero, setCaballero] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const pan = useRef(new Animated.ValueXY()).current;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        // capture current offset
        try {
          pan.setOffset({ x: (pan as any).x._value || 0, y: (pan as any).y._value || 0 });
        } catch (e) {
          // ignore if internal fields are not accessible
        }
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: () => {
        pan.flattenOffset();
      },
    })
  ).current;

  useEffect(() => {
    const fetchCaballero = async () => {
      if (!nombreStr) {
        setLoading(false);
        return;
      }

      try {
        console.log('Buscando caballero:', nombreStr); // Debug
        const res = await fetch(`http://localhost:3000/caballeros/${nombreStr}`);
        console.log('Respuesta status:', res.status); // Debug
        
        if (!res.ok) {
          console.log('Respuesta no OK:', res.status);
          setCaballero(null);
          setLoading(false);
          return;
        }

        const data = await res.json();
        console.log('Datos recibidos:', data); // Debug

        if (data) {
          console.log('Actualizando estado con datos:', data.nombre); // Debug
          setCaballero(data);
          setImageUri(data.imagen || null);
        } else {
          console.log('No hay datos en la respuesta');
          setCaballero(null);
        }
      } catch (error) {
        console.error("Error al obtener el caballero:", error);
        setCaballero(null);
      } finally {
        setLoading(false);
      }
    };

    console.log('Efecto iniciado, nombreStr:', nombreStr); // Debug
    setLoading(true);
    fetchCaballero();
  }, [nombreStr]);

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso denegado', 'Necesito permiso para acceder a las imágenes');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });

      // Support both old and new result shapes
      let uri: string | null = null;
      if (typeof (result as any).cancelled !== 'undefined') {
        if (!(result as any).cancelled) uri = (result as any).uri || null;
      } else if ((result as any).assets && (result as any).assets.length) {
        uri = (result as any).assets[0].uri;
      }

      if (uri) {
        setImageUri(uri);
        pan.setValue({ x: 0, y: 0 });
      }
    } catch (error) {
      console.error('Error al seleccionar imagen:', error);
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 40 }} />;

  if (!caballero)
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Caballero no encontrado 😢</Text>
      </View>
    );

  // Simple view: no image picker, no drag — show saved image only

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{caballero.nombre}</Text>

      {imageUri ? (
        <Animated.View style={[styles.imageWrapper, { transform: [{ translateX: pan.x }, { translateY: pan.y }] }]} {...panResponder.panHandlers}>
          <Image source={{ uri: imageUri }} style={styles.image} />
        </Animated.View>
      ) : (
        caballero.imagen && (
          <Animated.View style={[styles.imageWrapper, { transform: [{ translateX: pan.x }, { translateY: pan.y }] }]} {...panResponder.panHandlers}>
            <Image source={{ uri: caballero.imagen }} style={styles.image} />
          </Animated.View>
        )
      )}

      <View style={{ marginVertical: 10 }}>
        <Button title="Cambiar imagen" onPress={pickImage} />
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.text}>Constelación: {caballero.constelacion}</Text>
        <Text style={styles.text}>Edad: {caballero.edad}</Text>
        <Text style={styles.text}>Altura: {caballero.altura}</Text>
        <Text style={styles.text}>Peso: {caballero.peso}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
  },
  image: {
    width: 220,
    height: 280,
    borderRadius: 20,
    marginBottom: 25,
  },
  infoBox: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    width: "90%",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },
  text: {
    fontSize: 18,
    color: "#333",
    marginBottom: 8,
  },
  errorText: {
    fontSize: 18,
    color: "red",
  },
  imageWrapper: {
    width: 220,
    height: 280,
    borderRadius: 20,
    marginBottom: 25,
    overflow: 'hidden',
  },
});
