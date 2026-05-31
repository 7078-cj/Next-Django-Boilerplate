import { jwtDecode } from "jwt-decode";
import { Cookie } from "../utils/cookies";
import { validateLoginFields } from "../utils/validation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/** Clear session and send the user to the login screen. */
export const logoutUser = (router) => {
    Cookie.remove("user");
    Cookie.remove("access");
    Cookie.remove("refresh");
    router.replace("/login");
};

export const loginUser = async (e, router, setError) => {
    e.preventDefault();

    const username = e.target.username.value;
    const password = e.target.password.value;
    const { valid, errors } = validateLoginFields(username, password);
    if (!valid) {
        const first = Object.values(errors)[0];
        setError(first);
        return false;
    }

    try {
        const response = await fetch(API_URL + "user/token/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                username: username.trim(),
                password,
            }),
        });

        if (response.status === 401) {
            setError("Invalid username or password.");
            return false;
        }

        const data = await response.json().catch(() => ({}));

        const tokens = data;
        Cookie.set("user", JSON.stringify(jwtDecode(tokens.access)), 540000);

        Cookie.set("access", tokens.access, 540000);
        Cookie.set("refresh", tokens.refresh, 604800);

        router.replace("/");
        return true;
    } catch (error) {
        console.error("Error during login:", error);
        return false;
    }
};

export const updateToken = async () => {
    const refresh = Cookie.get("refresh");

    if (!refresh) return;

    const response = await fetch(API_URL + "user/token/refresh/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh }),
    });

    const data = await response.json();

    if (response.ok) {
        const newAccess = data.access;

        Cookie.set("access", newAccess, 540000);
        Cookie.set("refresh", refresh, 604800);
        Cookie.set("user", JSON.stringify(jwtDecode(newAccess)), 540000);
    } else {
        Cookie.remove("access");
        Cookie.remove("refresh");
        Cookie.remove("user");
    }
};