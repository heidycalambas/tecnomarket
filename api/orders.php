<?php
require_once 'config.php';

$pdo = getDBConnection();
$input = json_decode(file_get_contents('php://input'), true);

$user_email = $input['user_email'] ?? '';
$items = $input['items'] ?? [];
$shipping = $input['shipping'] ?? [];
$total = $input['total'] ?? 0;

if (empty($user_email) || empty($items) || empty($shipping) || $total <= 0) {
    sendJSONResponse(false, null, 'Datos incompletos para procesar el pedido');
}

try {
    $pdo->beginTransaction();
    
    // Crear el pedido
    $stmt = $pdo->prepare("
        INSERT INTO orders (user_email, total, shipping_name, shipping_address, shipping_city, shipping_phone) 
        VALUES (?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $user_email,
        $total,
        $shipping['name'] ?? '',
        $shipping['address'] ?? '',
        $shipping['city'] ?? '',
        $shipping['phone'] ?? ''
    ]);
    
    $orderId = $pdo->lastInsertId();
    
    // Agregar items del pedido y actualizar stock
    foreach ($items as $item) {
        // Insertar item del pedido
        $stmt = $pdo->prepare("
            INSERT INTO order_items (order_id, product_id, quantity, price) 
            VALUES (?, ?, ?, ?)
        ");
        $stmt->execute([$orderId, $item['productId'], $item['quantity'], $item['price']]);
        
        // Actualizar stock del producto
        $stmt = $pdo->prepare("UPDATE products SET stock = stock - ? WHERE id = ?");
        $stmt->execute([$item['quantity'], $item['productId']]);
    }
    
    $pdo->commit();
    sendJSONResponse(true, ['order_id' => $orderId], 'Pedido procesado exitosamente');
    
} catch (Exception $e) {
    $pdo->rollBack();
    sendJSONResponse(false, null, 'Error al procesar el pedido: ' . $e->getMessage());
}
?>

