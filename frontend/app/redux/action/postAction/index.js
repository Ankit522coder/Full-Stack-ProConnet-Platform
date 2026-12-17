import { createAsyncThunk } from "@reduxjs/toolkit";
import { clientServer } from "../../../config/index.jsx";




export const getAllPosts = createAsyncThunk (
    "post/getAllPosts",
    async(_, thunkAPI) => {
        try {
            const response = await clientServer.get('/posts');

            return thunkAPI.fulfillWithValue(response.data);

        } catch (err) {
            return thunkAPI.rejectWithValue(err.response?.data ?? {
                message: "Unable to fetch posts"
            });
        }
    }
)


export const createPost = createAsyncThunk(
    "post/createPost",
    async (userData, thunkAPI) => {
        const { file, body } = userData;

        try {
            const formData = new FormData();
            formData.append('token', localStorage.getItem('token'))
            formData.append('body', body.trim());
            if (file) {
                formData.append('media', file);
            }

            const response = await clientServer.post('/post', formData);

            if(response.status === 200) {
                return thunkAPI.fulfillWithValue("Post Uploaded Successfully");
            } else {
                return thunkAPI.rejectWithValue("Post not uploaded");
            }

        } catch (err) {
            return thunkAPI.rejectWithValue(err.response?.data ?? {
                message: "Unable to create post"
            });
        }
    }
)


export const deletePost = createAsyncThunk(
    "post/deletePost",
    async (post_id, thunkAPI) => {
        try {
            const response = await clientServer.delete("/delete_post", {
                data: {
                    token: localStorage.getItem("token"),
                    post_id: post_id.post_id
                }
            });
            return thunkAPI.fulfillWithValue(response.data);
        } catch {
            return thunkAPI.rejectWithValue("Something went wrong");
        }
    }
)


export const incrementPostLike = createAsyncThunk(
    "post/incrementLike",

    async (post, thunkAPI) => {
        try {
            const response = await clientServer.post(`/increment_post_like`, {
                token: localStorage.getItem("token"),
                post_id: post.post_id
            })

            return thunkAPI.fulfillWithValue(response.data);
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response?.data?.message ?? "Unable to update like");
        }
    }
)



export const getAllComments = createAsyncThunk(
    "post/getAllComments",
    async (postData, thunkAPI) => {
        try {
            const response = await clientServer.get("/get_comments", {
                params: {
                    post_id: postData.post_id
                }
            });
            return thunkAPI.fulfillWithValue({
                comments: response.data,
                post_id: postData.post_id
            })

        } catch (error) {
            return thunkAPI.rejectWithValue(error.response?.data?.message ?? "Unable to load comments");
        }
    }
)


export const postComment = createAsyncThunk(
    "post/postComment",
    async (commentData, thunkAPI) => {
        try {
            const response = await clientServer.post("/comments", {
                token: localStorage.getItem("token"),
                post_id: commentData.post_id,
                commentBody: commentData.body
            });
            return thunkAPI.fulfillWithValue(response.data);
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response?.data?.message ?? "Unable to add comment");
        }
    }
)