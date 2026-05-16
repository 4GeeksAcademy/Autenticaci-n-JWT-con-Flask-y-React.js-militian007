import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useGlobalReducer from "../hooks/useGlobalReducer";

export const Private = () => {
    const { store } = useGlobalReducer(); // <-- Obtenemos el store global para verificar el token
    const navigate = useNavigate();
    const [privateMessage, setPrivateMessage] = useState("");
    const [userEmail, setUserEmail] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Validación inmediata: Si no hay token en el estado, redirige al login
        if (!store.token) {
            navigate("/login");
            return;
        }

        // Si hay token, hacemos una petición al backend para validar que sea real y seguro
        const getPrivateData = async () => {
            try {
                const resp = await fetch(`${process.env.BACKEND_URL}/api/private`, {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${store.token}` // <-- Enviamos el JWT en las cabeceras
                    }
                });

                if (!resp.ok) {
                    // Si el servidor rechaza el token (vencido o inválido), lo mandamos al login
                    navigate("/login");
                    return;
                }

                const data = await resp.json();
                setPrivateMessage(data.msg);
                setUserEmail(data.user.email);
                setLoading(false);

            } catch (error) {
                console.error("Error al obtener los datos privados:", error);
                navigate("/login");
            }
        };

        getPrivateData();

    }, [store.token, navigate]);

    if (loading) {
        return (
            <div className="container text-center mt-5">
                <h3>Cargando área segura...</h3>
            </div>
        );
    }

	return (
		<div className="container text-center mt-5">
			<div className="alert alert-success border-2 shadow-sm p-5 rounded">
				<h1 className="display-4 mb-3">🔑 {privateMessage}</h1>
				<p className="lead fs-4">Felicidades, has ingresado correctamente a la vista protegida.</p>
				<hr className="my-4" />
				<p className="fs-5">
					Tu sesión está firmada de forma segura bajo el correo: <strong className="text-primary">{userEmail}</strong>
				</p>
			</div>
		</div>
	);
};
