"use client";

import React, { useSyncExternalStore } from 'react';
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { reset } from "../../redux/reducer/authReducer";
import styles from './styles.module.css';

export default function NavBarComponent() {

    const authState = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const pathname = usePathname();
    const router = useRouter();
    const hasToken = useSyncExternalStore(
        () => () => {},
        () => Boolean(window.localStorage.getItem("token")),
        () => false
    );

    const isAuthenticated = hasToken || authState.loggedIn || authState.isTokenThere || authState.profileFetched;
    const userName = authState.user?.userId?.name || authState.user?.name || "there";

    const handleLogout = () => {
        window.localStorage.removeItem("token");
        dispatch(reset());
        router.replace("/login");
    };


    return (
        <div className={styles.container}>
            <nav className={styles.navBar}>
                
                <Link href="/" style={{ textDecoration: "none", color: "inherit", cursor: "pointer" }}>
                   <h1>Pro Connect</h1>
                </Link>

                <div className={styles.navBarOptionContainer}>
                    {isAuthenticated ? <>
                        
                        <Link className={pathname === "/dashboard" ? styles.activeLink : styles.navLink} href="/dashboard">Home</Link>
                        <Link className={pathname === "/discover" ? styles.activeLink : styles.navLink} href="/discover">Discover</Link>
                        <Link className={pathname === "/my_connections" ? styles.activeLink : styles.navLink} href="/my_connections">Connections</Link>
                        <Link className={pathname === "/profile" ? styles.activeLink : styles.navLink} href="/profile">Profile</Link>
                        <button type="button" className={styles.logoutButton} onClick={handleLogout}>Log out</button>
                    </> : <Link href="/login" className={styles.buttonJoin}>Be a part</Link>}
                </div>
            </nav>

        </div>
    )
}