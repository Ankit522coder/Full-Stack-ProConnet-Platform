"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import DashboardLayout from "../../layout/DashboardLayout";
import { getAllPosts } from "../../redux/action/postAction";
import {
    getConnectionRequest,
    getMyConnectionRequest,
    sendConnectionRequest,
} from "../../redux/action/authAction";
import { clientServer } from "../../config";
import styles from "../index.module.css";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:9080";

export default function ViewProfilePage() {
    const { username } = useParams();
    const dispatch = useDispatch();
    const authState = useSelector((state) => state.auth);
    const posts = useSelector((state) => state.postReducer.posts);
    const [profile, setProfile] = useState(null);
    const [error, setError] = useState("");
    const [downloadError, setDownloadError] = useState("");
    const [connectionError, setConnectionError] = useState("");
    const [connectionNotice, setConnectionNotice] = useState("");
    const [sendingConnectionRequest, setSendingConnectionRequest] = useState(false);

    useEffect(() => {
        let isMounted = true;
        const loadProfile = async () => {
            try {
                setError("");
                const response = await clientServer.get(
                    "/user/get_profile_based_on_username",
                    { params: { username } }
                );
                if (isMounted) setProfile(response.data.profile);
            } catch (requestError) {
                if (isMounted) {
                    setError(
                        requestError.response?.data?.message ??
                            "Unable to load this profile."
                    );
                }
            }
        };
        if (typeof username === "string") loadProfile();
        dispatch(getAllPosts());
        const token = localStorage.getItem("token");
        if (token) {
            dispatch(getConnectionRequest({ token }));
            dispatch(getMyConnectionRequest({ token }));
        }
        return () => {
            isMounted = false;
        };
    }, [dispatch, username]);

    if (error) {
        return <DashboardLayout><p role="alert">{error}</p></DashboardLayout>;
    }
    if (!profile?.userId) {
        return <DashboardLayout><p>Loading profile...</p></DashboardLayout>;
    }

    const connection = [
        ...authState.connections.map((request) => ({
            request,
            person: request.connectionId,
        })),
        ...authState.connectionRequest.map((request) => ({
            request,
            person: request.userId,
        })),
    ].find(({ request, person }) =>
        person?._id === profile.userId._id &&
        request.status_accepted !== false
    )?.request;
    const isOwnProfile =
        authState.user?.userId?._id === profile.userId._id ||
        authState.user?._id === profile.userId._id;
    const userPosts = posts.filter((post) =>
        post.userId?._id === profile.userId._id ||
        post.userId?.username === profile.userId.username
    );

    const handleConnect = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setConnectionError("Please sign in to send a connection request.");
            return;
        }

        setSendingConnectionRequest(true);
        setConnectionError("");
        setConnectionNotice("");
        try {
            await dispatch(
                sendConnectionRequest({
                    token,
                    user_id: profile.userId._id,
                })
            ).unwrap();
            setConnectionNotice("Connection request sent.");
        } catch (requestError) {
            setConnectionError(
                requestError?.message ??
                    requestError ??
                    "Unable to send the connection request."
            );
        } finally {
            setSendingConnectionRequest(false);
        }
    };

    const downloadResume = async () => {
        setDownloadError("");
        try {
            const response = await clientServer.get(
                "/user/download_resume",
                { params: { id: profile.userId._id } }
            );
            window.open(`${BASE_URL}/${response.data.message}`, "_blank", "noopener,noreferrer");
        } catch (requestError) {
            setDownloadError(
                requestError.response?.data?.message ??
                    "Unable to download the profile."
            );
        }
    };

    return (
        <DashboardLayout>
            <div className={styles.container}>
                <div
                    className={styles.backDropContainer}
                    style={profile.coverPicture ? {
                        backgroundImage: `linear-gradient(180deg, rgba(22, 54, 84, 0.05), rgba(36, 22, 75, 0.18)), url("${BASE_URL}/${profile.coverPicture}")`,
                    } : undefined}
                >
                    <img
                        className={styles.backDrop}
                        src={profile.userId.profilePicture
                            ? `${BASE_URL}/${profile.userId.profilePicture}`
                            : "/images/default.jpg"}
                        alt={`${profile.userId.name}'s profile`}
                    />
                </div>
                <div className={styles.profileContainer__details}>
                    <div className={styles.profileLayout}>
                        <div className={styles.profileMain}>
                            <div className={styles.profileName}>
                                <h2>{profile.userId.name}</h2>
                                <p className={styles.username}>@{profile.userId.username}</p>
                            </div>
                            {profile.userId.email && (
                                <p className={styles.profileEmail}>{profile.userId.email}</p>
                            )}
                            <div className={styles.profileActions}>
                                {!connection && !isOwnProfile && (
                                    <button
                                        type="button"
                                        className={styles.connectBtn}
                                        onClick={handleConnect}
                                        disabled={sendingConnectionRequest}
                                    >
                                        {sendingConnectionRequest ? "Sending…" : "Connect"}
                                    </button>
                                )}
                                {connection && (
                                    <button type="button" className={styles.connectedButton}>
                                        {connection.status_accepted === true ? "Connected" : "Pending"}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={downloadResume}
                                    className={styles.downloadBtn}
                                    aria-label="Download profile"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                                    </svg>
                                </button>
                            </div>
                            {connectionError && <p role="alert">{connectionError}</p>}
                            {connectionNotice && <p role="status">{connectionNotice}</p>}
                            {downloadError && <p role="alert">{downloadError}</p>}
                            {profile.currentPost && <p className={styles.currentPost}>{profile.currentPost}</p>}
                            <p className={styles.profileBio}>{profile.bio || "No bio added yet."}</p>
                        </div>
                        <aside className={styles.recentActivity}>
                            <h3>Recent Activity</h3>
                            {userPosts.length > 0 ? (
                                userPosts.slice(0, 3).map((post) => (
                                    <div key={post._id} className={styles.postCard}>
                                        <div className={styles.card}>
                                            <div className={styles.card__profileContainer}>
                                                {post.media ? (
                                                    <img src={`${BASE_URL}/${post.media}`} alt="" />
                                                ) : (
                                                    <div className={styles.postPlaceholder} />
                                                )}
                                            </div>
                                            <p>{post.body}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className={styles.emptyActivity}>No recent posts.</p>
                            )}
                        </aside>
                    </div>
                </div>
                <div className="workHistory">
                    <h4>Work History</h4>
                    <div className={styles.workHistoryContainer}>
                        {(profile.pastWork ?? []).map((work, index) => (
                            <div key={`${work.company}-${work.position}-${index}`} className={styles.workHistoryCard}>
                                <p style={{ fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.8rem" }}>
                                    {work.company} - {work.position}
                                </p>
                                <p>{work.years}</p>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="workHistory">
                    <h4>Education</h4>
                    <div className={styles.workHistoryContainer}>
                        {(profile.education ?? []).map((education, index) => (
                            <div
                                key={`${education.school}-${education.degree}-${index}`}
                                className={styles.workHistoryCard}
                            >
                                <p style={{ fontWeight: "bold" }}>{education.school}</p>
                                {(education.degree || education.fieldofStudy) && (
                                    <p>
                                        {[education.degree, education.fieldofStudy]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
