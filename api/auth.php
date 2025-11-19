<?php
require_once 'config.php';

$pdo = getDBConnection();
$input = json_decode(file_get_contents('php://input'), true);
$action = $input['action'] ?? $_GET['action'] ?? '';

switch ($action) {
    case 'login':
        $email = $input['email'] ?? '';
        $password = $input['password'] ?? '';
        
        if (empty($email) || empty($password)) {
            sendJSONResponse(false, null, 'Email y contraseña son requeridos');
        }
        
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        if ($user && md5($password) === $user['password']) {
            unset($user['password']);
            sendJSONResponse(true, ['user' => $user], 'Login exitoso');
        } else {
            sendJSONResponse(false, null, 'Email o contraseña incorrectos');
        }
        break;
        
    case 'register':
        $email = $input['email'] ?? '';
        $name = $input['name'] ?? '';
        $password = $input['password'] ?? '';
        $type = $input['type'] ?? 'buyer';
        
        if (empty($email) || empty($name) || empty($password)) {
            sendJSONResponse(false, null, 'Todos los campos son requeridos');
        }
        
        if (!isValidEmail($email)) {
            sendJSONResponse(false, null, 'Email inválido');
        }
        
        // Verificar si el email ya existe
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            sendJSONResponse(false, null, 'Este email ya está registrado');
        }
        
        // Crear usuario
        $hashedPassword = md5($password);
        $stmt = $pdo->prepare("INSERT INTO users (email, name, password, type) VALUES (?, ?, ?, ?)");
        if ($stmt->execute([$email, $name, $hashedPassword, $type])) {
            $userId = $pdo->lastInsertId();
            $stmt = $pdo->prepare("SELECT id, email, name, type, address, city, phone FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $user = $stmt->fetch();
            sendJSONResponse(true, ['user' => $user], 'Usuario registrado exitosamente');
        } else {
            sendJSONResponse(false, null, 'Error al registrar usuario');
        }
        break;
        
    case 'updateProfile':
        $email = $input['email'] ?? '';
        $name = $input['name'] ?? '';
        $address = $input['address'] ?? '';
        $city = $input['city'] ?? '';
        $phone = $input['phone'] ?? '';
        
        if (empty($email) || empty($name)) {
            sendJSONResponse(false, null, 'Email y nombre son requeridos');
        }
        
        $stmt = $pdo->prepare("UPDATE users SET name = ?, address = ?, city = ?, phone = ? WHERE email = ?");
        if ($stmt->execute([$name, $address, $city, $phone, $email])) {
            $stmt = $pdo->prepare("SELECT id, email, name, type, address, city, phone FROM users WHERE email = ?");
            $stmt->execute([$email]);
            $user = $stmt->fetch();
            sendJSONResponse(true, ['user' => $user], 'Perfil actualizado exitosamente');
        } else {
            sendJSONResponse(false, null, 'Error al actualizar perfil');
        }
        break;
        
    default:
        sendJSONResponse(false, null, 'Acción no válida');
}
?>

