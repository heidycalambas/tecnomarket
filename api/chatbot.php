<?php
require_once 'config.php';

$input = json_decode(file_get_contents('php://input'), true);
$message = $input['message'] ?? '';

if (empty($message)) {
    sendJSONResponse(false, null, 'Mensaje requerido');
}

// Llamar al webhook de n8n que se conecta con Gemini AI
$n8nUrl = N8N_WEBHOOK_URL;

$data = [
    'message' => $message,
    'timestamp' => date('Y-m-d H:i:s')
];

$ch = curl_init($n8nUrl);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode === 200 && $response) {
    $result = json_decode($response, true);
    if (isset($result['response'])) {
        sendJSONResponse(true, ['response' => $result['response']]);
    } else {
        sendJSONResponse(true, ['response' => 'Lo siento, no pude procesar tu mensaje. Por favor intenta de nuevo.']);
    }
} else {
    // Respuesta de fallback si n8n no está disponible
    $fallbackResponse = generateFallbackResponse($message);
    sendJSONResponse(true, ['response' => $fallbackResponse]);
}

function generateFallbackResponse($message) {
    $lowerMessage = strtolower($message);
    
    if (strpos($lowerMessage, 'hola') !== false || strpos($lowerMessage, 'hi') !== false) {
        return '¡Hola! 👋 Soy tu asistente de TecnoMarket. ¿En qué puedo ayudarte?';
    } elseif (strpos($lowerMessage, 'precio') !== false || strpos($lowerMessage, 'cuánto') !== false) {
        return '💰 Todos nuestros precios están en COP (Pesos Colombianos). ¿Te interesa algún producto en específico?';
    } elseif (strpos($lowerMessage, 'producto') !== false) {
        return '📱 Tenemos smartphones, laptops, tablets, audio, gaming y más. ¡Revisa nuestro catálogo completo!';
    } elseif (strpos($lowerMessage, 'envío') !== false) {
        return '🚚 ¡Envío gratis en compras mayores a $500,000 COP! Tiempo de entrega: 3-5 días hábiles en todo Colombia.';
    } elseif (strpos($lowerMessage, 'garantía') !== false) {
        return '🛡️ Todos nuestros productos tienen 1 año de garantía oficial. Devoluciones dentro de los primeros 30 días.';
    } else {
        return '🤔 ¿Puedes contarme más? Puedo ayudarte con información de productos, precios, envíos y garantías.';
    }
}
?>

