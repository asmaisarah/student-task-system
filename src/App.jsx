import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

function App() {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        const getInitialSession = async () => {
            const { data, error } = await supabase.auth.getSession();

            if (error) {
                console.error("Session error:", error.message);
            }

            if (mounted) {
                setSession(data?.session ?? null);
                setLoading(false);
            }
        };

        getInitialSession();

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange((_event, newSession) => {
            if (mounted) {
                setSession(newSession);
                setLoading(false);
            }
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    if (loading) {
        return (
            <div className="app-loading">
                <div>✿</div>
                <p>Preparing your little study space...</p>
            </div>
        );
    }

    return session
        ? <Dashboard />
        : <Login />;
}

export default App;