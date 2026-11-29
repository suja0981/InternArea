import { createSlice } from "@reduxjs/toolkit";

export const userSlice = createSlice({
    name: "user",
    initialState: {
        user: null,
        dbUser: null,
        authReady: false,
    },
    reducers: {
        login: (state, action) => {
            state.user = action.payload;
        },
        setDbUser: (state, action) => {
            state.dbUser = action.payload;
        },
        setAuthReady: (state, action) => {
            state.authReady = action.payload;
        },
        logout: (state) => {
            state.user = null;
            state.dbUser = null;
        },
    },
});

export const { login, setDbUser, setAuthReady, logout } = userSlice.actions;

export const selectuser = (state) => state.user.user;
export const selectDbUser = (state) => state.user.dbUser;
export const selectAuthReady = (state) => state.user.authReady;
export default userSlice.reducer;
