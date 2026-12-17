import { createSlice } from "@reduxjs/toolkit";
import {
    getAboutUser,
    getAllUsers,
    getConnectionRequest,
    getMyConnectionRequest,
    loginUser,
    registerUser,
} from "../../action/authAction/index.js";

const initialState = {
    user: undefined,
    isError: false,
    isSuccess: false,
    isLoading: false,
    loggedIn: false,
    message: { message: "" },
    isTokenThere: false,
    profileFetched: false,
    connections: [],
    connectionRequest: [],
    all_users: [],
    all_profiles_fetched: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        reset: () => initialState,
        handleLoginUser: (state) => {
            state.message = "hello";
        },
        emptyMessage: (state) => {
            state.message = { message: "" }
        },
        setTokenIsThere: (state) => {
            state.isTokenThere = true;
        },
        setTokenIsNotThere: (state) => {
            state.isTokenThere = false;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.isLoading = true;
                state.message = { message: "Logging in..." };
            })
            .addCase(loginUser.fulfilled, (state) => {
                state.isLoading = false;
                state.isError = false;
                state.isSuccess = true;
                state.loggedIn = true;
                state.message = { message: "Login is successful" };
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload?.message
                    ? action.payload
                    : { message: action.payload?.error ?? "Unable to log in" };
            })
            .addCase(registerUser.pending, (state) => {
                state.isLoading = true;
                state.message = { message: "Registering you..." };
            })
            .addCase(registerUser.fulfilled, (state) => {
                state.isLoading = false;
                state.isError = false;
                state.isSuccess = true;
                state.loggedIn = false;
                state.message = {
                    message: "Registration successful. Please sign in."
                }
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload?.message
                    ? action.payload
                    : { message: action.payload?.error ?? "Unable to register" };
            })
            .addCase(getAboutUser.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getAboutUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = false;
                state.loggedIn = true;
                state.profileFetched = true;
                state.user = action.payload;
            })
            .addCase(getAboutUser.rejected, (state) => {
                state.isLoading = false;
                state.isError = true;
                state.loggedIn = false;
                state.isTokenThere = false;
                state.profileFetched = false;
                state.user = undefined;
                state.message = { message: "Your session has expired. Please sign in again." };
                if (typeof window !== "undefined") {
                    window.localStorage.removeItem("token");
                }
            })
            .addCase(getAllUsers.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = false;
                state.all_users = action.payload.Profiles ?? action.payload.profiles ?? [];
                state.all_profiles_fetched = true;
                console.log(state.all_users)
            })
            .addCase(getConnectionRequest.fulfilled, (state, action) => {
                state.connections = action.payload;
            })
            .addCase(getConnectionRequest.rejected, (state, action) => {
                state.message = action.payload
            })
            .addCase(getMyConnectionRequest.fulfilled, (state, action) => {
                state.connectionRequest = action.payload
            })
            .addCase(getMyConnectionRequest.rejected, (state, action) => {
                state.message = action.payload
            })
    }
});

export const { reset, emptyMessage, setTokenIsThere, setTokenIsNotThere } = authSlice.actions;

export default authSlice.reducer;
