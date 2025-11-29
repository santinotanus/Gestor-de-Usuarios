import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

// Thunk para GET (Lista de usuarios)
export const fetchUsers = createAsyncThunk('users/fetchUsers', async () => {
  const response = await fetch('https://reqres.in/api/users?page=1');
  if (!response.ok) {
    throw new Error('Error al cargar usuarios');
  }
  const data = await response.json();
  // OJO: ReqRes devuelve la lista dentro de "data"
  return data.data;
});

// Thunk para POST (Crear usuario)
export const createUser = createAsyncThunk('users/createUser', async (userData) => {
  const response = await fetch('https://reqres.in/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': 'reqres-free-v1'},
    body: JSON.stringify(userData), // name y job
  });

  if (!response.ok) {
    throw new Error('Error al crear usuario');
  }

  const data = await response.json();
  return data; // Devuelve el objeto creado
});

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // GET
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      // POST
      .addCase(createUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // Agregamos el nuevo usuario al principio
        state.items.unshift(action.payload);
      })
      .addCase(createUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export default usersSlice.reducer;