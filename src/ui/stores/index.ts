import { configureStore } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import { authSessionReducer } from "./features/authSessionSlice";
import { loggedUserReducer } from "./features/loggedUserSlice";

export const store = configureStore({
    reducer: {
        loggedUser: loggedUserReducer,
        authSession: authSessionReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
