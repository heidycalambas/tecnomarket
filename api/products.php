<?php
require_once 'config.php';

$pdo = getDBConnection();
$input = json_decode(file_get_contents('php://input'), true);
$action = $input['action'] ?? $_GET['action'] ?? '';

switch ($action) {
    case 'getAll':
    case 'getPublic':
        $stmt = $pdo->query("
            SELECT p.*, u.name as seller_name 
            FROM products p 
            LEFT JOIN users u ON p.seller_email = u.email 
            ORDER BY p.created_at DESC
        ");
        $products = $stmt->fetchAll();
        sendJSONResponse(true, ['products' => $products]);
        break;
        
    case 'getMyProducts':
        $email = $_GET['email'] ?? '';
        if (empty($email)) {
            sendJSONResponse(false, null, 'Email requerido');
        }
        $stmt = $pdo->prepare("
            SELECT p.*, u.name as seller_name 
            FROM products p 
            LEFT JOIN users u ON p.seller_email = u.email 
            WHERE p.seller_email = ?
            ORDER BY p.created_at DESC
        ");
        $stmt->execute([$email]);
        $products = $stmt->fetchAll();
        sendJSONResponse(true, ['products' => $products]);
        break;
        
    case 'add':
        $name = $input['name'] ?? '';
        $description = $input['description'] ?? '';
        $price = $input['price'] ?? 0;
        $stock = $input['stock'] ?? 0;
        $category = $input['category'] ?? '';
        $seller_email = $input['seller_email'] ?? '';
        $image = $input['image'] ?? '📦';
        
        if (empty($name) || empty($description) || empty($seller_email)) {
            sendJSONResponse(false, null, 'Nombre, descripción y email del vendedor son requeridos');
        }
        
        $stmt = $pdo->prepare("INSERT INTO products (name, description, price, stock, category, seller_email, image) VALUES (?, ?, ?, ?, ?, ?, ?)");
        if ($stmt->execute([$name, $description, $price, $stock, $category, $seller_email, $image])) {
            sendJSONResponse(true, ['id' => $pdo->lastInsertId()], 'Producto agregado exitosamente');
        } else {
            sendJSONResponse(false, null, 'Error al agregar producto');
        }
        break;
        
    case 'update':
        $id = $input['id'] ?? 0;
        $name = $input['name'] ?? '';
        $price = $input['price'] ?? null;
        $stock = $input['stock'] ?? null;
        
        if (empty($id)) {
            sendJSONResponse(false, null, 'ID del producto requerido');
        }
        
        $updates = [];
        $params = [];
        
        if (!empty($name)) {
            $updates[] = "name = ?";
            $params[] = $name;
        }
        if ($price !== null) {
            $updates[] = "price = ?";
            $params[] = $price;
        }
        if ($stock !== null) {
            $updates[] = "stock = ?";
            $params[] = $stock;
        }
        
        if (empty($updates)) {
            sendJSONResponse(false, null, 'No hay campos para actualizar');
        }
        
        $params[] = $id;
        $sql = "UPDATE products SET " . implode(', ', $updates) . " WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        
        if ($stmt->execute($params)) {
            sendJSONResponse(true, null, 'Producto actualizado exitosamente');
        } else {
            sendJSONResponse(false, null, 'Error al actualizar producto');
        }
        break;
        
    case 'delete':
        $id = $input['id'] ?? 0;
        
        if (empty($id)) {
            sendJSONResponse(false, null, 'ID del producto requerido');
        }
        
        $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
        if ($stmt->execute([$id])) {
            sendJSONResponse(true, null, 'Producto eliminado exitosamente');
        } else {
            sendJSONResponse(false, null, 'Error al eliminar producto');
        }
        break;
        
    default:
        sendJSONResponse(false, null, 'Acción no válida');
}
?>

