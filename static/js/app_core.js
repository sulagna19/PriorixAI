/**
 * PRIORIX AI ARCHITECTURE FRAMEWORK UTILITIES
 */

document.addEventListener("DOMContentLoaded", () => {
    // Synchronize App Loader states safely
    const loader = document.getElementById("global-app-loader");
    if (loader) {
        setTimeout(() => loader.classList.add("hidden"), 300);
    }
    
    // Evaluate Local Dark Mode Settings
    const cachedTheme = localStorage.getItem("priorix-theme") || 
        (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", cachedTheme);
});

// --- GLOBAL UTILITIES ---
const PriorixUI = {
    toggleTheme: () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("priorix-theme", next);
        PriorixUI.toast(`Theme shifted to ${next} operational profile`, "success");
    },
    
    toast: (msg, variant = "info") => {
        let hub = document.getElementById("toast-delivery-hub");
        if (!hub) {
            hub = document.createElement("div");
            hub.id = "toast-delivery-hub";
            document.body.appendChild(hub);
        }
        const toastNode = document.createElement("div");
        toastNode.className = `priorix-toast toast-${variant}`;
        toastNode.role = "alert";
        toastNode.innerHTML = `<span>${msg}</span>`;
        
        hub.appendChild(toastNode);
        setTimeout(() => {
            toastNode.style.opacity = "0";
            setTimeout(() => toastNode.remove(), 300);
        }, 4000);
    }
};

// --- SECURE SAFE DATA TRANSMISSION LAYER ---
async function secureFetchRequest(url, configurations = {}) {
    try {
        const response = await fetch(url, {
            ...configurations,
            headers: {
                ...configurations.headers,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            const errorPayload = await response.json().catch(() => ({}));
            throw new Error(errorPayload.error || `HTTP Network Protocol Fault: ${response.status}`);
        }
        return await response.json();
    } catch (err) {
        PriorixUI.toast(err.message, "error");
        throw err;
    }
}