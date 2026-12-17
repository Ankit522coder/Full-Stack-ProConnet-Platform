import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authReducer/index.js";
import postReducer from "./postReducer/index.js";

export const store = configureStore({
    reducer: {
        auth: authReducer,
        postReducer: postReducer,
    }
});
