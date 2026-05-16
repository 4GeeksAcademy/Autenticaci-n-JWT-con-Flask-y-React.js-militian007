import React from "react";
import { Link, useNavigate } from "react-router-dom";
import useGlobalReducer from "../hooks/useGlobalReducer"; // <-- Importamos el hook global

export const Navbar = () => {
	const { store, dispatch } = useGlobalReducer(); // <-- Obtenemos store y dispatch
	const navigate = useNavigate();

	const handleLogout = () => {
		// 1. Eliminamos el token de la memoria del navegador
		sessionStorage.removeItem("token");

		// 2. Limpiamos el token del estado global ejecutando la acción en el reducer
		dispatch({ type: "logout_user" });

		// 3. Redireccionamos obligatoriamente a la vista de login
		navigate("/login");
	};

	return (
		<nav className="navbar navbar-light bg-light mb-3 px-3 shadow-sm">
			<Link to="/">
				<span className="navbar-brand mb-0 h1 text-primary fw-bold">🔐 Auth App</span>
			</Link>
			<div className="ml-auto">
				{/* Condicional: Si NO hay un token activo, muestra Registrarse e Iniciar Sesión */}
				{!store.token ? (
					<>
						<Link to="/signup" className="btn btn-outline-primary me-2 fw-semibold">
							Registrarse
						</Link>
						<Link to="/login" className="btn btn-primary fw-semibold">
							Iniciar Sesión
						</Link>
					</>
				) : (
					/* Si SÍ hay un token activo, muestra únicamente el botón de Cerrar Sesión */
					<button onClick={handleLogout} className="btn btn-danger fw-semibold">
						Cerrar Sesión
					</button>
				)}
			</div>
		</nav>
	);
};
