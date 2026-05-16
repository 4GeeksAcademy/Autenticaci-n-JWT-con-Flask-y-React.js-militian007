import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import useGlobalReducer from "../hooks/useGlobalReducer"; // <-- Importamos el hook de la plantilla

export const Login = () => {
    const { dispatch } = useGlobalReducer(); // <-- Obtenemos la función dispatch
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        try {
            // Corregido: Usamos import.meta.env.VITE_BACKEND_URL para Vite
            const resp = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/login`, {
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
                setError(data.msg || "Credenciales incorrectas");
                return;
            }

            const data = await resp.json();

            // 1. Guardar el token en el almacenamiento del navegador (sessionStorage)
            sessionStorage.setItem("token", data.token);

            // 2. Guardar el token en el estado global usando el reducer
            dispatch({ type: "login_user", payload: data.token });

            // 3. Redireccionar a la página privada
            navigate("/private");

        } catch (err) {
            console.error("Error en el login:", err);
            setError("Hubo un problema al conectar con el servidor");
        }
    };

    return (
        <div className="container text-center mt-5" style={{ maxWidth: "400px" }}>
            <h2>Inicio de Sesión</h2>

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
                <button type="submit" className="btn btn-success w-100">Ingresar</button>
            </form>
        </div>
    );
};
