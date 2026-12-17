"use client";

import { useSelector } from "react-redux";
import DashboardLayout from "../layout/DashboardLayout";
import { useDispatch } from "react-redux";
import { useEffect, useRef, useState } from "react";
import styles from "./index.module.css";
import { getAboutUser } from "../redux/action/authAction/index.js";
import { getAllPosts } from "../redux/action/postAction/index.js";
import { clientServer } from "../config/index.jsx";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:9080";

export default function ProfilePage() {



    const authState = useSelector((state) => state.auth);
    const postReducer = useSelector((state) => state.postReducer);

    const dispatch = useDispatch();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEducationModalOpen, setIsEducationModalOpen] = useState(false);
    const [profileDraft, setProfileDraft] = useState({});
    const [inputData, setInputData] = useState({ company: "", position: "", years: "" });
    const [educationInput, setEducationInput] = useState({
        school: "",
        degree: "",
        fieldofStudy: "",
    });
    const [isCoverPictureUploading, setIsCoverPictureUploading] = useState(false);
    const [coverPictureError, setCoverPictureError] = useState("");
    const coverPictureInputRef = useRef(null);
    const userProfile = authState.user
        ? {
            ...authState.user,
            ...profileDraft,
            userId: { ...authState.user.userId, ...profileDraft.userId },
        }
        : {};
    const userPosts = postReducer.posts.filter((post) =>
        post.userId?.username === authState.user?.userId?.username
    );

    const handleWorkInputChange = (e) => {
        const { name, value } = e.target;
        setInputData((currentData) => ({ ...currentData, [name]: value }));
    }

    const handleEducationInputChange = (e) => {
        const { name, value } = e.target;
        setEducationInput((currentData) => ({ ...currentData, [name]: value }));
    }
    

    useEffect(() => {
        dispatch(getAboutUser({ token: localStorage.getItem("token") }));
        dispatch(getAllPosts());
    }, [dispatch])

    const updateProfilePicture = async (file) => {
        const formData = new FormData();
        formData.append("profile_picture", file);
        formData.append("token", localStorage.getItem("token"));

        await clientServer.post("/update_profile_picture", formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        dispatch(getAboutUser({ token: localStorage.getItem("token") }));
    }

    const updateCoverPicture = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("cover_picture", file);
        formData.append("token", localStorage.getItem("token"));

        setIsCoverPictureUploading(true);
        setCoverPictureError("");
        try {
            await clientServer.post("/update_cover_picture", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            await dispatch(
                getAboutUser({ token: localStorage.getItem("token") })
            ).unwrap();
        } catch (error) {
            setCoverPictureError(
                error.response?.data?.message ?? error.message ?? "Unable to update cover image."
            );
        } finally {
            setIsCoverPictureUploading(false);
            event.target.value = "";
        }
    };



    const updateProfileData = async () => {
        await clientServer.post("/user_update", {
            token: localStorage.getItem("token"),
            name: userProfile.userId.name,
        });

        await clientServer.post("/update_profile_data", {
            token: localStorage.getItem("token"),
            bio: userProfile.bio,
            currentPost: userProfile.currentPost,
            pastWork: userProfile.pastWork,
            education: userProfile.education,
        });

        await dispatch(getAboutUser({ token: localStorage.getItem("token") }));
        setProfileDraft({});
    }

    

    return (
        <DashboardLayout>
            {authState.user && userProfile.userId &&
            <div className={styles.container}>
                <div
                    className={styles.backDropContainer}
                    style={userProfile.coverPicture ? {
                        backgroundImage: `linear-gradient(180deg, rgba(22, 54, 84, 0.05), rgba(36, 22, 75, 0.18)), url("${BASE_URL}/${userProfile.coverPicture}")`,
                    } : undefined}
                >
                    <button
                        type="button"
                        className={styles.coverPictureEdit}
                        aria-label={isCoverPictureUploading ? "Uploading cover image" : "Change cover image"}
                        disabled={isCoverPictureUploading}
                        onClick={() => coverPictureInputRef.current?.click()}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                        </svg>
                    </button>
                    <input
                        ref={coverPictureInputRef}
                        type="file"
                        accept="image/*"
                        hidden
                        disabled={isCoverPictureUploading}
                        onChange={updateCoverPicture}
                    />
                    {coverPictureError && (
                        <p className={styles.coverPictureError} role="alert">{coverPictureError}</p>
                    )}
                    <label htmlFor='profilePictureUpload' className={styles.backDrop__overlay}>
                        <p>Edit</p>
                    </label>
                    <input onChange={(e) => {
                        updateProfilePicture(e.target.files[0])
                    }} accept="image/*" hidden type="file" id='profilePictureUpload' />
                    <img
                        
                        src={userProfile.userId.profilePicture
                            ? `${BASE_URL}/${userProfile.userId.profilePicture}`
                            : "/images/default.jpg"}
                        alt={`${userProfile.userId.name}'s profile`}
                    />
                    
                
                </div>
                <section className={styles.profileContainer__details}>
                    <div className={styles.profileLayout}>
                        <div className={styles.profileMain}>
                            <div className={styles.profileName}>
                                <input aria-label="Your name" className={styles.nameEdit} type="text" value={userProfile.userId.name} onChange={(e) =>{
                                    setProfileDraft((draft) => ({
                                        ...draft,
                                        userId: { ...userProfile.userId, name: e.target.value },
                                    }))
                                }} />
                                <p className={styles.username}>@{userProfile.userId.username}</p>
                            </div>
                            {userProfile.userId.email && (
                                <p className={styles.profileEmail}>{userProfile.userId.email}</p>
                            )}
                            
                            
                            {userProfile.currentPost && <p className={styles.currentPost}>{userProfile.currentPost}</p>}
                            <label className={styles.bioLabel} htmlFor="profileBio">About</label>
                            <div>
                                <textarea 
                                       id="profileBio"
                                       className={styles.bioInput}
                                       value={userProfile.bio}
                                        onChange={(e) => {
                                           setProfileDraft((draft) => ({ ...draft, bio: e.target.value }))
                                        }}
                                        rows={Math.max(3, Math.ceil((userProfile.bio ?? "").length / 80 ))}
                                />
                            </div>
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
                </section>
                <section className={styles.workHistory}>
                    <h4>Work History</h4>
                    <div className={styles.workHistoryContainer}>
                        {(userProfile.pastWork ?? []).map((work, index) => (
                            <div key={`${work.company}-${work.position}-${index}`} className={styles.workHistoryCard}>
                                <p style={{ fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.8rem" }}>
                                    {work.company} - {work.position}
                                </p>
                                <p>{work.years}</p>
                            </div>
                        ))}
                    </div>


                    <button type="button" className={styles.addWorkButton} onClick={() => {
                        setIsModalOpen(true)

                    }}>
                        Add Work
                    </button>
                </section>

                <section className={styles.workHistory}>
                    <h4>Education</h4>
                    <div className={styles.workHistoryContainer}>
                        {(userProfile.education ?? []).map((education, index) => (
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
                    <button
                        type="button"
                        className={styles.addWorkButton}
                        onClick={() => setIsEducationModalOpen(true)}
                    >
                        Add Education
                    </button>
                </section>

                {Object.keys(profileDraft).length > 0 &&
                   <button type="button" onClick={() => {
                      updateProfileData()
                   }} className={styles.updateProfileBtn}>
                      Save profile changes
                    </button>
                }
            </div>
            }

            {
                isModalOpen &&
                <div 
                    onClick={() => {
                        setIsModalOpen(false)
                    }}
                    className={styles.commentsContainer}>
                        <div onClick={(e) => {
                            e.stopPropagation()
                        }}
                        className={styles.allCommentsContainer}>
                           <input onChange={handleWorkInputChange} name="company" className={styles.inputField} type="text" placeholder='Enter Company'></input>
                           <input onChange={handleWorkInputChange} name="position" className={styles.inputField} type="text" placeholder='Enter Position'></input>
                           <input onChange={handleWorkInputChange} name="years" className={styles.inputField} type="number" placeholder='Years'></input>


                           <button type="button" onClick={() => {
                              setProfileDraft((draft) => ({
                                  ...draft,
                                  pastWork: [...(userProfile.pastWork ?? []), inputData],
                              }))
                              setInputData({ company: "", position: "", years: "" })
                              setIsModalOpen(false)
                           }} className={styles.updateProfileBtn}>
                               Add Work
                           </button>
                        </div>
                    </div>
            }

            {
                isEducationModalOpen &&
                <div
                    onClick={() => setIsEducationModalOpen(false)}
                    className={styles.commentsContainer}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className={styles.allCommentsContainer}
                    >
                        <input
                            onChange={handleEducationInputChange}
                            name="school"
                            className={styles.inputField}
                            type="text"
                            placeholder="Enter school"
                        />
                        <input
                            onChange={handleEducationInputChange}
                            name="degree"
                            className={styles.inputField}
                            type="text"
                            placeholder="Enter degree"
                        />
                        <input
                            onChange={handleEducationInputChange}
                            name="fieldofStudy"
                            className={styles.inputField}
                            type="text"
                            placeholder="Enter field of study"
                        />
                        <button
                            type="button"
                            onClick={() => {
                                setProfileDraft((draft) => ({
                                    ...draft,
                                    education: [
                                        ...(userProfile.education ?? []),
                                        educationInput,
                                    ],
                                }));
                                setEducationInput({
                                    school: "",
                                    degree: "",
                                    fieldofStudy: "",
                                });
                                setIsEducationModalOpen(false);
                            }}
                            className={styles.updateProfileBtn}
                        >
                            Add Education
                        </button>
                    </div>
                </div>
            }

        </DashboardLayout>
    );
}
