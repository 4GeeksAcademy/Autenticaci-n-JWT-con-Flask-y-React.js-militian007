"""
This module takes care of starting the API Server, Loading the DB and Adding the endpoints
"""
from flask import Flask, request, jsonify, url_for, Blueprint
from api.models import db, User
from api.utils import generate_sitemap, APIException
from flask_cors import CORS
# <-- Importamos JWT
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity

api = Blueprint('api', __name__)

# Allow CORS requests to this API
CORS(api)


@api.route('/hello', methods=['POST', 'GET'])
def handle_hello():
    response_body = {
        "message": "Hello! I'm a message that came from the backend, check the network tab on the google inspector and you will see the GET request"
    }
    return jsonify(response_body), 200


# 1. Ruta de Registro de Usuario
@api.route('/signup', methods=['POST'])
def handle_signup():
    body = request.get_json()

    # Validar que lleguen los datos requeridos
    if not body or "email" not in body or "password" not in body:
        return jsonify({"msg": "El correo y la contraseña son obligatorios"}), 400

    # Verificar si el correo ya está registrado
    user_exists = User.query.filter_by(email=body["email"]).first()
    if user_exists:
        return jsonify({"msg": "Este correo electrónico ya está registrado"}), 400

    # Crear y guardar el nuevo usuario
    new_user = User(email=body["email"],
                    password=body["password"], is_active=True)
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"msg": "Usuario registrado exitosamente"}), 201


# 2. Ruta de Inicio de Sesión (Login)
@api.route('/login', methods=['POST'])
def handle_login():
    body = request.get_json()

    if not body or "email" not in body or "password" not in body:
        return jsonify({"msg": "El correo y la contraseña son obligatorios"}), 400

    # Buscar al usuario por email y contraseña
    user = User.query.filter_by(
        email=body["email"], password=body["password"]).first()
    if not user:
        return jsonify({"msg": "Correo o contraseña incorrectos"}), 401

    # Generar el token de acceso JWT usando el ID del usuario como identidad
    access_token = create_access_token(identity=str(user.id))
    return jsonify({"token": access_token, "user_id": user.id}), 200


# 3. Ruta Privada (Verificación del Token)
@api.route('/private', methods=['GET'])
@jwt_required()  # Protege este endpoint, requiere un token JWT válido en las cabeceras
def handle_private():
    # Obtiene el ID del usuario codificado en el token
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)

    if not user:
        return jsonify({"msg": "Usuario no encontrado"}), 404

    return jsonify({
        "msg": "Acceso permitido a la zona privada",
        "user": user.serialize()
    }), 200


# 4. Ruta para listar todos los usuarios registrados (Método GET)
@api.route('/users', methods=['GET'])
def get_all_users():
    # Consultamos todos los usuarios en la base de datos
    all_users = User.query.all()

    # Serializamos la lista para que Flask la pueda enviar como JSON
    results = [user.serialize() for user in all_users]

    # Devolvemos la lista con un estado 200 OK
    return jsonify(results), 200
