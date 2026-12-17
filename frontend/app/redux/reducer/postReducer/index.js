import { createSlice } from "@reduxjs/toolkit";
import {
    getAllComments,
    getAllPosts,
} from "../../action/postAction/index.js";



const initialState = {
    posts: [],
    isError: false,
    postFetched: false,
    isLoading: false,
    loggedIn: false,
    message: "",
    comments: [],
    postId: "",
    commentsLoading: false,
    commentsError: "",
}


const postSlice = createSlice({
    name: "post",
    initialState,
    reducers: {
        reset: () => initialState,
        resetPostId: (state) => {
            state.postId = "";
            state.comments = [];
            state.commentsError = "";
        },
        openComments: (state, action) => {
            state.postId = action.payload;
            state.comments = [];
            state.commentsError = "";
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getAllPosts.pending, (state) => {
                state.isLoading = true;
                state.message = "Fetching all the posts...";
            })
            .addCase(getAllPosts.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = false;
                state.postFetched = true;
                state.posts = [...(action.payload.posts ?? [])].reverse();
                
            })
            .addCase(getAllPosts.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getAllComments.pending, (state) => {
                state.commentsLoading = true;
                state.commentsError = "";
            })
            .addCase(getAllComments.fulfilled, (state, action) => {
                state.commentsLoading = false;
                state.postId = action.payload.post_id;
                state.comments = action.payload.comments;
            })
            .addCase(getAllComments.rejected, (state, action) => {
                state.commentsLoading = false;
                state.commentsError = action.payload ?? "Unable to load comments";
            })
    }
})


export const { resetPostId, openComments } = postSlice.actions;

export default postSlice.reducer;