"use client";

import { useEffect } from "react";
import { updateToken } from "../api/auth";

export default function TokenRefresher() {
    useEffect(() => {
        // refresh on mount
        updateToken();

        // refresh every 9 minutes (before 540000ms access token expires)
        const interval = setInterval(() => {
        updateToken();
        }, 9 * 60 * 1000);

        return () => clearInterval(interval);
    }, []);

    return null;
}