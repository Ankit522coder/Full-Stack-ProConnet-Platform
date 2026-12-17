"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import DashboardLayout from "@/app/layout/DashboardLayout";
import {
    AcceptConnection,
    getConnectionRequest,
    getMyConnectionRequest,
} from "@/app/redux/action/authAction";
import styles from "./index.module.css";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:9080";
const DEFAULT_PROFILE_IMAGE = "/images/default.jpg";
const TABS = [
    { id: "received", label: "Received" },
    { id: "sent", label: "Sent" },
    { id: "connections", label: "Connections" },
];

const isPending = (request) => request.status_accepted == null;

function getPersonId(person) {
    return person?._id ?? person;
}

export default function MyConnectionsPage() {
    const dispatch = useDispatch();
    const { connectionRequest = [], connections = [] } = useSelector((state) => state.auth);
    const [activeTab, setActiveTab] = useState("received");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [busyRequestId, setBusyRequestId] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const refreshRequests = useCallback(async (token) => {
        await Promise.all([
            dispatch(getConnectionRequest({ token })).unwrap(),
            dispatch(getMyConnectionRequest({ token })).unwrap(),
        ]);
    }, [dispatch]);

    useEffect(() => {
        let isMounted = true;
        const token = localStorage.getItem("token");

        if (!token) {
            return () => {
                isMounted = false;
            };
        }

        refreshRequests(token)
            .catch((requestError) => {
                if (isMounted) {
                    setError(
                        requestError?.message ??
                        requestError ??
                        "Unable to load your connections."
                    );
                }
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [refreshRequests]);

    const incoming = useMemo(
        () => connectionRequest.filter(isPending),
        [connectionRequest]
    );
    const outgoing = useMemo(
        () => connections.filter(isPending),
        [connections]
    );
    const acceptedConnections = useMemo(() => {
        const uniqueConnections = new Map();
        const addConnection = (request, person) => {
            if (request.status_accepted !== true) return;
            const personId = getPersonId(person);
            if (personId && !uniqueConnections.has(personId)) {
                uniqueConnections.set(personId, {
                    person,
                    requestId: request._id,
                });
            }
        };
        connectionRequest.forEach((request) => addConnection(request, request.userId));
        connections.forEach((request) => addConnection(request, request.connectionId));
        return [...uniqueConnections.values()];
    }, [connectionRequest, connections]);

    const currentItems = useMemo(() => {
        if (activeTab === "received") {
            return incoming.map((request) => ({
                id: request._id,
                person: request.userId,
                request,
            }));
        }
        if (activeTab === "sent") {
            return outgoing.map((request) => ({
                id: request._id,
                person: request.connectionId,
                request,
            }));
        }
        return acceptedConnections.map((connection) => ({
            id: connection.requestId,
            person: connection.person,
            requestId: connection.requestId,
        }));
    }, [activeTab, acceptedConnections, incoming, outgoing]);

    const filteredItems = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();
        if (!normalizedSearch) return currentItems;
        return currentItems.filter(({ person }) =>
            `${person?.name ?? ""} ${person?.username ?? ""}`
                .toLowerCase()
                .includes(normalizedSearch)
        );
    }, [currentItems, search]);

    const handleRequestAction = async (requestId, action, successMessage) => {
        const token = localStorage.getItem("token");
        if (!token || !requestId) return;

        setBusyRequestId(requestId);
        setError("");
        setNotice("");
        try {
            await dispatch(AcceptConnection({
                token,
                requestId,
                action,
            })).unwrap();
            setNotice(successMessage);
        } catch (requestError) {
            setError(
                requestError?.message ??
                requestError ??
                "Unable to update this connection."
            );
        } finally {
            setBusyRequestId("");
        }
    };

    const selectedTab = TABS.find((tab) => tab.id === activeTab);

    return (
        <DashboardLayout>
            <main className={styles.page}>
                <header className={styles.header}>
                    <div>
                        <p className={styles.eyebrow}>Your network</p>
                        <h1>Connections</h1>
                        <p className={styles.subtitle}>
                            Manage invitations and stay connected with your professional network.
                        </p>
                    </div>
                    <div className={styles.networkCount}>
                        <strong>{acceptedConnections.length}</strong>
                        <span>connections</span>
                    </div>
                </header>

                <section className={styles.panel} aria-label="Connection requests">
                    <nav className={styles.tabs} aria-label="Connection categories">
                        {TABS.map((tab) => {
                            const count = tab.id === "received"
                                ? incoming.length
                                : tab.id === "sent"
                                    ? outgoing.length
                                    : acceptedConnections.length;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    className={`${styles.tab} ${activeTab === tab.id ? styles.activeTab : ""}`}
                                    aria-current={activeTab === tab.id ? "page" : undefined}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    {tab.label}
                                    <span className={styles.count}>{count}</span>
                                </button>
                            );
                        })}
                    </nav>

                    <div className={styles.listHeader}>
                        <div>
                            <h2>{selectedTab?.label}</h2>
                            <p>
                                {activeTab === "received" && "People who would like to connect with you"}
                                {activeTab === "sent" && "Invitations you have sent"}
                                {activeTab === "connections" && "People in your network"}
                            </p>
                        </div>
                        <label className={styles.search}>
                            <span className={styles.visuallyHidden}>Search {selectedTab?.label.toLowerCase()}</span>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="11" cy="11" r="7" />
                                <path d="m16 16 4 4" />
                            </svg>
                            <input
                                type="search"
                                placeholder="Search by name"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                            />
                        </label>
                    </div>

                    {error && <p className={styles.alert} role="alert">{error}</p>}
                    {notice && <p className={styles.notice} role="status">{notice}</p>}

                    {loading ? (
                        <p className={styles.emptyState} role="status">Loading your network…</p>
                    ) : filteredItems.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon} aria-hidden="true">
                                {activeTab === "received" ? "✉" : activeTab === "sent" ? "↗" : "＋"}
                            </div>
                            <h3>{search ? "No matches found" : `No ${selectedTab?.label.toLowerCase()} yet`}</h3>
                            <p>
                                {search
                                    ? "Try another name or username."
                                    : activeTab === "received"
                                        ? "When someone invites you to connect, their request will appear here."
                                        : activeTab === "sent"
                                            ? "Invitations you send will show up here until they respond."
                                            : "Accepted invitations will appear here."}
                            </p>
                            {activeTab === "connections" && !search && (
                                <Link className={styles.discoverLink} href="/discover">
                                    Discover people
                                </Link>
                            )}
                        </div>
                    ) : (
                        <ul className={styles.peopleList}>
                            {filteredItems.map(({ id, person, request, requestId }) => {
                                const isBusy = busyRequestId === (request?._id ?? requestId);
                                const displayName = person?.name ?? "LinkedIn member";
                                const content = (
                                    <>
                                        <Image
                                            className={styles.avatar}
                                            src={person?.profilePicture
                                                ? `${BASE_URL}/${person.profilePicture}`
                                                : DEFAULT_PROFILE_IMAGE}
                                            alt=""
                                            width={56}
                                            height={56}
                                            unoptimized
                                        />
                                        <span className={styles.personDetails}>
                                            <strong>{displayName}</strong>
                                            {person?.username && <span>@{person.username}</span>}
                                        </span>
                                    </>
                                );

                                return (
                                    <li className={styles.personRow} key={id}>
                                        {person?.username ? (
                                            <Link className={styles.personLink} href={`/view_profile/${encodeURIComponent(person.username)}`}>
                                                {content}
                                            </Link>
                                        ) : (
                                            <div className={styles.personLink}>{content}</div>
                                        )}
                                        <div className={styles.actions}>
                                            {activeTab === "received" && (
                                                <>
                                                    <button
                                                        type="button"
                                                        className={styles.primaryButton}
                                                        disabled={isBusy}
                                                        onClick={() => handleRequestAction(request._id, "accept", `You are now connected with ${displayName}.`)}
                                                    >
                                                        {isBusy ? "Working…" : "Accept"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={styles.secondaryButton}
                                                        disabled={isBusy}
                                                        onClick={() => handleRequestAction(request._id, "reject", "Invitation declined.")}
                                                    >
                                                        Decline
                                                    </button>
                                                </>
                                            )}
                                            {activeTab === "sent" && (
                                                <>
                                                    <span className={styles.pendingLabel}>Pending</span>
                                                    <button
                                                        type="button"
                                                        className={styles.secondaryButton}
                                                        disabled={isBusy}
                                                        onClick={() => handleRequestAction(request._id, "withdraw", "Invitation withdrawn.")}
                                                    >
                                                        {isBusy ? "Working…" : "Withdraw"}
                                                    </button>
                                                </>
                                            )}
                                            {activeTab === "connections" && (
                                                <>
                                                    <span className={styles.connectedLabel}>Connected</span>
                                                    <button
                                                        type="button"
                                                        className={styles.secondaryButton}
                                                        disabled={isBusy}
                                                        onClick={() => handleRequestAction(requestId, "remove", `You are no longer connected with ${displayName}.`)}
                                                    >
                                                        {isBusy ? "Working…" : "Remove"}
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            </main>
        </DashboardLayout>
    );
}
