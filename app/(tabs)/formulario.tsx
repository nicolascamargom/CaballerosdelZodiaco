import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert, Platform } from "react-native";
import { router } from "expo-router";

export default function Formulario() {
  const [nombre, setNombre] = useState("");

  const buscarCaballero = async () => {
    if (!nombre.trim()) {
      Alert.alert("Error", "Por favor ingresa el nombre de un caballero");
      return;
    }

    try {
      console.log('Buscando:', nombre); // Debug
      const res = await fetch(`http://localhost:3000/caballeros/${nombre}`);
      console.log('Status:', res.status); // Debug
      const data = await res.json();
      console.log('Data:', data); // Debug
      
      if (res.ok && data) {
        // On web Alert.alert may not show as expected. Use window.confirm for web.
        if (Platform.OS === "web") {
          const ok = window.confirm('Personaje encontrado. ¿Quieres ver los detalles?');
          if (ok) router.push(`/detalle?nombre=${encodeURIComponent(nombre)}`);
        } else {
          Alert.alert(
            "Personaje encontrado",
            "¿Quieres ver los detalles?",
            [
              { text: "Cancelar", style: "cancel" },
              {
                text: "Ver detalles",
                onPress: () => router.push(`/detalle?nombre=${encodeURIComponent(nombre)}`),
              },
            ],
            { cancelable: true }
          );
        }
      } else {
        Alert.alert("No encontrado", "No se encontró ese caballero en la base de datos");
      }
    } catch (error) {
      console.error("Error al buscar caballero:", error);
      Alert.alert("Error", "No se pudo conectar al servidor");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Buscar Caballero del Zodiaco</Text>
      <TextInput
        style={styles.input}
        placeholder="Ejemplo: Seiya"
        value={nombre}
        onChangeText={setNombre}
        onSubmitEditing={buscarCaballero}
        returnKeyType="search"
      />
      <View style={styles.buttonContainer}>
        <Button 
          title="Buscar" 
          onPress={() => {
            console.log('Botón presionado');
            buscarCaballero();
          }} 
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  titulo: {
    fontSize: 20,
    marginBottom: 15,
    fontWeight: "bold",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    width: "80%",
    padding: 10,
    marginBottom: 10,
    backgroundColor: "white",
  },
  buttonContainer: {
    width: "80%",
    marginTop: 10,
    marginBottom: 20,
  },
});
