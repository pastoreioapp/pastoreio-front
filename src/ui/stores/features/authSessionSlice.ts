import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface AuthSessionState {
    initialized: boolean;
    erro: string | null;
}

const initialState: AuthSessionState = {
    initialized: false,
    erro: null,
};

const authSessionSlice = createSlice({
    name: "authSession",
    initialState,
    reducers: {
        setAuthInitialized: (state) => {
            state.initialized = true;
            state.erro = null;
        },
        setAuthError: (state, action: PayloadAction<string>) => {
            state.initialized = true;
            state.erro = action.payload;
        },
        resetAuthSession: () => initialState,
    },
});

export const { setAuthInitialized, setAuthError, resetAuthSession } = authSessionSlice.actions;
export const { reducer: authSessionReducer } = authSessionSlice;
