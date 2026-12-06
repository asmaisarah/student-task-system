import { useState } from "react";
import { supabase } from "../supabaseClient";

function Login() {
    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            if (isRegister) {
                const { data, error } = await supabase.auth.signUp({
                    email: email.trim(),
                    password
                });

                if (error) throw error;

                if (data.session) {
                    setSuccess("Your account has been created successfully!");
                } else {
                    setSuccess(
                        "Account created! Please check your email to confirm your account before logging in."
                    );
                }
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password
                });

                if (error) throw error;
            }
        } catch (err) {
            if (err.message?.toLowerCase().includes("already registered")) {
                setError("This email is already registered. Try logging in!");
            } else if (
                err.message?.toLowerCase().includes("invalid login credentials")
            ) {
                setError("Incorrect email or password. Please try again.");
            } else if (
                err.message?.toLowerCase().includes("password should be at least")
            ) {
                setError("Your password must be at least 6 characters.");
            } else if (err.message?.toLowerCase().includes("valid email")) {
                setError("Please enter a valid email address.");
            } else {
                setError(err.message || "Something went wrong. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const switchMode = () => {
        setIsRegister(!isRegister);
        setError("");
        setSuccess("");
        setPassword("");
    };

    return (
        <main className="auth-page">
            <div className="auth-decoration decoration-one">✿</div>
            <div className="auth-decoration decoration-two">♡</div>
            <div className="auth-decoration decoration-three">✧</div>

            <section className="auth-card">
                <div className="auth-illustration">
                    <div className="illustration-sparkle sparkle-one">✦</div>
                    <div className="illustration-sparkle sparkle-two">♡</div>

                    <div className="planner-illustration">
                        <div className="planner-rings">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>

                        <div className="planner-paper">
                            <div className="planner-heading"></div>

                            <div className="planner-line">
                                <span>✓</span>
                                <i></i>
                            </div>

                            <div className="planner-line">
                                <span>✓</span>
                                <i></i>
                            </div>

                            <div className="planner-line">
                                <span></span>
                                <i></i>
                            </div>

                            <div className="planner-line">
                                <span></span>
                                <i></i>
                            </div>

                            <div className="planner-heart">♡</div>
                        </div>
                    </div>

                    <p className="illustration-caption">
                        A little progress every day
                    </p>
                </div>

                <div className="auth-content">
                    <div className="brand-label">
                        <span>✿</span> YOUR LITTLE STUDY SPACE
                    </div>

                    <h1>
                        {isRegister
                            ? "Let's get started!"
                            : "Welcome back!"}
                    </h1>

                    <p className="auth-subtitle">
                        {isRegister
                            ? "Create your account and make every day count."
                            : "Ready to make today a productive one?"}
                    </p>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <label htmlFor="email">Email address</label>

                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />

                        <label htmlFor="password">Password</label>

                        <input
                            id="password"
                            type="password"
                            placeholder="At least 6 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            autoComplete={
                                isRegister
                                    ? "new-password"
                                    : "current-password"
                            }
                        />

                        {error && (
                            <div className="auth-error">
                                <span>!</span>
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="auth-success">
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Please wait..."
                                : isRegister
                                    ? "Create my account →"
                                    : "Let's get productive →"}
                        </button>
                    </form>

                    <div className="auth-switch">
                        {isRegister
                            ? "Already have an account?"
                            : "New to your study space?"}

                        <button type="button" onClick={switchMode}>
                            {isRegister ? "Log in" : "Create account"}
                        </button>
                    </div>

                    <p className="auth-footer">
                        Made with ♡ for your little achievements
                    </p>
                </div>
            </section>
        </main>
    );
}

export default Login;