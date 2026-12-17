"use client";

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import UserLayout from "../layout/UserLayout";
import { useDispatch, useSelector } from 'react-redux';
import styles from './style.module.css';
import { loginUser, registerUser } from '../redux/action/authAction/index.js';
import { emptyMessage, reset } from '../redux/reducer/authReducer';
import { clientServer } from '../config/index.jsx';

const subscribeToSearch = (callback) => {
    window.addEventListener("popstate", callback);
    return () => window.removeEventListener("popstate", callback);
};

const getResetTokenFromSearch = () => new URLSearchParams(window.location.search).get("resetToken") ?? "";
const getServerResetToken = () => "";


function LoginComponent() {



    const authState = useSelector((state) => state.auth);

    const router = useRouter();

    const dispatch = useDispatch();

    const [isLoginMethod, setUserLoginMethod] = useState(false);
    

    const [email, setEmailAddress] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [name, setName] = useState("");
    const [recoveryMode, setRecoveryMode] = useState("");
    const resetToken = useSyncExternalStore(subscribeToSearch, getResetTokenFromSearch, getServerResetToken);
    const currentRecoveryMode = resetToken ? "reset" : recoveryMode;
    const [confirmPassword, setConfirmPassword] = useState("");
    const [statusMessage, setStatusMessage] = useState("");
    const [statusIsError, setStatusIsError] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    

    useEffect(() => {
        const hasResetToken = new URLSearchParams(window.location.search).has("resetToken");
        if (authState.loggedIn && !hasResetToken) {
            router.replace("/dashboard");
        }
    }, [authState.loggedIn, router]);

    useEffect(() => {
        const hasResetToken = new URLSearchParams(window.location.search).has("resetToken");
        if (localStorage.getItem("token") && !hasResetToken) {
            router.replace("/dashboard");
        }
    }, [router]);

    useEffect(() => {
        dispatch(emptyMessage())

    }, [dispatch, isLoginMethod]);
    

   
    const handleSubmit = async (event) => {
        event.preventDefault();
        setStatusMessage("");

        if (currentRecoveryMode === "forgot") {
            setIsSubmitting(true);
            try {
                const response = await clientServer.post("/forgot-password", { email });
                setStatusMessage(response.data.message);
                setStatusIsError(false);
            } catch (error) {
                setStatusMessage(error.response?.data?.message ?? "Unable to send a password reset email");
                setStatusIsError(true);
            } finally {
                setIsSubmitting(false);
            }
            return;
        }

        if (currentRecoveryMode === "reset") {
            if (password !== confirmPassword) {
                setStatusMessage("Passwords do not match");
                setStatusIsError(true);
                return;
            }

            setIsSubmitting(true);
            try {
                const response = await clientServer.post("/reset-password", {
                    token: resetToken,
                    password
                });
                setStatusMessage(response.data.message);
                setStatusIsError(false);
                window.localStorage.removeItem("token");
                dispatch(reset());
                setRecoveryMode("");
                setUserLoginMethod(true);
                setPassword("");
                setConfirmPassword("");
                window.history.replaceState({}, "", window.location.pathname);
                window.dispatchEvent(new PopStateEvent("popstate"));
            } catch (error) {
                setStatusMessage(error.response?.data?.message ?? "Unable to reset your password");
                setStatusIsError(true);
            } finally {
                setIsSubmitting(false);
            }
            return;
        }

        setIsSubmitting(true);
        try {
            if (isLoginMethod) {
                await dispatch(loginUser({ email, password })).unwrap();
            } else {
                await dispatch(registerUser({ username, password, email, name })).unwrap();
                setUserLoginMethod(true);
            }
        } catch {
            // Authentication errors are rendered from the auth state.
        } finally {
            setIsSubmitting(false);
        }
    }

    const startRecovery = (mode) => {
        setRecoveryMode(mode);
        setStatusMessage("");
        setStatusIsError(false);
        setPassword("");
        setConfirmPassword("");
    }

    const returnToSignIn = () => {
        if (resetToken) {
            window.history.replaceState({}, "", window.location.pathname);
            window.dispatchEvent(new PopStateEvent("popstate"));
        }
        startRecovery("");
    }

    return (
        <UserLayout>
            <div className={styles.container}>

            <div className={styles.cardContainer}>

                <div className={styles.cardContainer__left}>
                    <p className={styles.cardleft_heading}>
                        {currentRecoveryMode === "forgot" ? "Forgot Password" : currentRecoveryMode === "reset" ? "Set New Password" : isLoginMethod ? "Sign In" : "Sign Up"}
                    </p>
                    <p
                        role="status"
                        aria-live="polite"
                        style={{ color: statusMessage ? (statusIsError ? "red" : "green") : (authState.isError ? "red" : "green") }}
                    >
                        {statusMessage || (!currentRecoveryMode ? authState.message.message : "")}
                    </p>

                    <form onSubmit={handleSubmit} className={styles.inputContainers}>
                        {currentRecoveryMode === "forgot" ? (
                            <input
                                onChange={(e) => setEmailAddress(e.target.value)}
                                value={email}
                                className={styles.inputField}
                                type="email"
                                placeholder="Email"
                                aria-label="Email"
                                autoComplete="email"
                                required
                            />
                        ) : currentRecoveryMode === "reset" ? (
                            <>
                                <input
                                    onChange={(e) => setPassword(e.target.value)}
                                    value={password}
                                    className={styles.inputField}
                                    type="password"
                                    placeholder="New password (at least 8 characters)"
                                    aria-label="New password"
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                />
                                <input
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    value={confirmPassword}
                                    className={styles.inputField}
                                    type="password"
                                    placeholder="Confirm new password"
                                    aria-label="Confirm new password"
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                />
                            </>
                        ) : (
                            <>
                                {!isLoginMethod && <div className={styles.inputRow}>
                                    <input onChange={(e) => setUsername(e.target.value)} className={styles.inputField} type="text" placeholder="Username" aria-label="Username" autoComplete="username" required />
                                    <input onChange={(e) => setName(e.target.value)} className={styles.inputField} type="text" placeholder="Name" aria-label="Name" autoComplete="name" required />
                                </div>}
                                <input onChange={(e) => setEmailAddress(e.target.value)} value={email} className={styles.inputField} type="email" placeholder="Email" aria-label="Email" autoComplete="email" required />
                                <input onChange={(e) => setPassword(e.target.value)} value={password} className={styles.inputField} type="password" placeholder="Password" aria-label="Password" autoComplete={isLoginMethod ? "current-password" : "new-password"} required />
                            </>
                        )}

                        <button type="submit" className={styles.buttonWithOutline} disabled={isSubmitting}>
                            {isSubmitting ? "Please wait..." : currentRecoveryMode === "forgot" ? "Send reset link" : currentRecoveryMode === "reset" ? "Reset password" : isLoginMethod ? "Sign In" : "Sign Up"}
                        </button>
                        {!currentRecoveryMode && isLoginMethod && (
                            <button type="button" className={styles.textButton} onClick={() => startRecovery("forgot")}>
                                Forgot password?
                            </button>
                        )}
                    </form>
                </div>

                <div className={styles.cardContainer__right}>
                    
                    {currentRecoveryMode ? (
                        <>
                            <p>Remember your password?</p>
                            <button type="button" onClick={returnToSignIn} className={styles.buttonWithOutline}>Back to Sign In</button>
                        </>
                    ) : (
                        <>
                            {isLoginMethod ? <p>Don&apos;t Have an Account?</p> : <p>Already Have an Account?</p>}
                            <button
                                type="button"
                                onClick={() => {
                                    setUserLoginMethod(!isLoginMethod);
                                    setStatusMessage("");
                                    setStatusIsError(false);
                                }}
                                className={styles.buttonWithOutline}
                            >
                                {isLoginMethod ? "Sign Up" : "Sign In"}
                            </button>
                        </>
                    )}
                    
                </div>
            </div>
            </div>

            
        </UserLayout>
    )
}

export default LoginComponent;