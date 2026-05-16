import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export const Signup = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        try {
            // Corregido: Usamos import.meta.env.VITE_BACKEND_URL para Vite
            const resp = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/signup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            if (!resp.ok) {
                const data = await resp.json();
                setError(data.msg || "Error al registrar el usuario");
                return;
            }

            // Si el registro es exitoso, redirigimos al Login de inmediato
            navigate("/login");

        } catch (err) {
            console.error("Error en la petición:", err);
            setError("Hubo un problema de conexión con el servidor");
        }
    };

    return (
        <div className="container text-center mt-5" style={{ maxWidth: "400px" }}>
            <h2>Registro de Usuario</h2>

            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={handleSubmit} className="mt-4">
                <input
                    type="email"
                    className="form-control mb-3"
                    placeholder="Correo electrónico"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="password"
                    className="form-control mb-3"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button type="submit" className="btn btn-primary w-100">Registrarse</button>
            </form>
        </div>
    );
};