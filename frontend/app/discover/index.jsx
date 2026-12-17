"use client";

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/app/layout/DashboardLayout';
import { getAllUsers } from '@/app/redux/action/authAction';
import { API_BASE_URL } from '@/app/config';
import styles from "./index.module.css";

export default function DiscoverPage() {

    const authState = useSelector((state) => state.auth);

    const dispatch = useDispatch();

    useEffect(() => {
        if(!authState.all_profiles_fetched){
            dispatch(getAllUsers());
        }
    }, [authState.all_profiles_fetched, dispatch]);


    const router= useRouter();


    
    return (
        <DashboardLayout>
            <div>
                <h1>Discover</h1>

                <div className={styles.allUserProfile}>
                    {authState.all_profiles_fetched && authState.all_users.map((user) => {
                        return (
                            <div onClick={() => {
                                router.push(`/view_profile/${encodeURIComponent(user.userId._id)}`)
                            }} key={user._id} className={styles.userCard}>
                                <img className={styles.userCard__image} src={`${API_BASE_URL}/${user.userId.profilePicture}`} alt="profile" />
                                <div>
                                    <h1>{user.userId.name}</h1>
                                    <p>{user.userId.email}</p>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </DashboardLayout>
    )
}