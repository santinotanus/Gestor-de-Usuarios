import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Button,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { fetchUsers, createUser } from '../features/users/usersSlice';

const HomeScreen = () => {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((state) => state.users);

  const [name, setName] = useState('');
  const [job, setJob] = useState('');

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const handleCreateUser = async () => {
    if (!name.trim() || !job.trim()) {
      Alert.alert('Error', 'Por favor completá el nombre y el trabajo.');
      return;
    }

    const newUser = { name, job };

    // Enviamos la acción y esperamos el resultado para confirmar
    const resultAction = await dispatch(createUser(newUser));

    if (createUser.fulfilled.match(resultAction)) {
      Alert.alert('Éxito', 'Usuario creado correctamente');
      setName('');
      setJob('');
    }
  };

  const isLoading = status === 'loading';

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Gestor de Usuarios</Text>

      {isLoading && (
        <View style={{ alignItems: 'center', marginVertical: 10 }}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={{ marginTop: 5 }}>Cargando usuarios...</Text>
        </View>
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={items}
        // Clave única combinando ID + index
        keyExtractor={(item, index) => (item.id ? item.id.toString() : index.toString()) + '-' + index}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* ReqRes devuelve 'first_name' en GET, pero 'name' en el POST de respuesta */}
            <Text style={styles.title}>
               {item.first_name ? `${item.first_name} ${item.last_name}` : item.name}
            </Text>

            {/* Si tiene email (viene de API) lo mostramos, si es nuevo mostramos su Job */}
            {item.email ? (
              <Text style={styles.subtitle}>{item.email}</Text>
            ) : (
              <Text style={[styles.subtitle, { fontStyle: 'italic', color: 'blue' }]}>
                Nuevo - Rol: {item.job}
              </Text>
            )}
          </View>
        )}
        ListEmptyComponent={
          !isLoading && (
            <Text style={styles.empty}>No hay usuarios.</Text>
          )
        }
      />

      <View style={styles.form}>
        <Text style={styles.formTitle}>Crear Usuario</Text>
        <TextInput
          style={styles.input}
          placeholder="Nombre"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Trabajo (Job)"
          value={job}
          onChangeText={setJob}
        />
        <Button
          title={isLoading ? 'Guardando...' : 'Crear Usuario'}
          onPress={handleCreateUser}
          disabled={!name.trim() || !job.trim() || isLoading}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 40 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  card: {
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  title: { fontWeight: 'bold', fontSize: 16 },
  subtitle: { color: '#555', marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 16, fontStyle: 'italic' },
  form: { marginTop: 16, borderTopWidth: 1, borderColor: '#eee', paddingTop: 16 },
  formTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 8,
    marginBottom: 8,
    backgroundColor: '#f9f9f9',
  },
  error: { color: 'red', marginVertical: 8, textAlign: 'center' },
});

export default HomeScreen;