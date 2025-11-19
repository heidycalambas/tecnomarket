# 📘 Guía Completa: Configuración de TecnoMarket con n8n y Gemini AI

## 📋 Índice
1. [Requisitos Previos](#requisitos-previos)
2. [Configuración de la Base de Datos](#configuración-de-la-base-de-datos)
3. [Configuración de las APIs PHP](#configuración-de-las-apis-php)
4. [Configuración del Workflow en n8n](#configuración-del-workflow-en-n8n)
5. [Configuración de Gemini AI](#configuración-de-gemini-ai)
6. [Pruebas y Verificación](#pruebas-y-verificación)

---

## 🔧 Requisitos Previos

### Software Necesario:
- ✅ XAMPP, WAMP, o servidor PHP con MySQL
- ✅ n8n instalado (local o cloud)
- ✅ Cuenta de Google Cloud con API Key de Gemini AI
- ✅ Navegador web moderno

### Credenciales Necesarias:
- Usuario y contraseña de MySQL
- API Key de Google Gemini AI

---

## 🗄️ Configuración de la Base de Datos

### Paso 1: Importar la Base de Datos

1. Abre **phpMyAdmin** en tu navegador:
   ```
   http://localhost/phpmyadmin
   ```

2. Crea una nueva base de datos llamada `tecnomarket`:
   - Haz clic en "Nueva" en el menú lateral
   - Nombre: `tecnomarket`
   - Cotejamiento: `utf8mb4_unicode_ci`
   - Haz clic en "Crear"

3. Importa el archivo SQL:
   - Selecciona la base de datos `tecnomarket`
   - Ve a la pestaña "Importar"
   - Haz clic en "Elegir archivo" y selecciona `database.sql`
   - Haz clic en "Continuar"

4. Verifica que las tablas se hayan creado:
   - Deberías ver: `users`, `products`, `orders`, `order_items`

### Paso 2: Configurar Credenciales de Base de Datos

1. Abre el archivo `api/config.php`
2. Actualiza las siguientes líneas con tus credenciales:
   ```php
   define('DB_USER', 'root'); // Tu usuario de MySQL
   define('DB_PASS', ''); // Tu contraseña de MySQL
   ```

---

## 🔌 Configuración de las APIs PHP

### Paso 1: Verificar Estructura de Archivos

Asegúrate de que tu estructura de archivos sea:
```
marketplace/
├── index.html
├── styles.css
├── app.js
├── api/
│   ├── config.php
│   ├── auth.php
│   ├── products.php
│   ├── orders.php
│   └── chatbot.php
└── database.sql
```

### Paso 2: Configurar URL de n8n

1. Abre `api/config.php`
2. Actualiza la URL del webhook de n8n:
   ```php
   define('N8N_WEBHOOK_URL', 'http://localhost:5678/webhook/chatbot-gemini');
   ```
   ⚠️ **Nota**: Cambia `localhost:5678` por la URL donde tengas n8n instalado.

---

## 🚀 Configuración del Workflow en n8n

### Paso 1: Iniciar n8n

1. Si n8n está instalado localmente:
   ```bash
   npx n8n
   ```
   O si está en Docker:
   ```bash
   docker run -it --rm --name n8n -p 5678:5678 n8nio/n8n
   ```

2. Abre n8n en tu navegador:
   ```
   http://localhost:5678
   ```

### Paso 2: Crear el Workflow del Chatbot

#### 2.1. Crear Nuevo Workflow

1. En n8n, haz clic en **"Workflows"** → **"Add Workflow"**
2. Nombra el workflow: `Chatbot Gemini AI - TecnoMarket`

#### 2.2. Agregar Nodo Webhook (Trigger)

1. Arrastra el nodo **"Webhook"** al canvas
2. Configura el nodo:
   - **HTTP Method**: `POST`
   - **Path**: `chatbot-gemini`
   - **Response Mode**: `Respond When Last Node Finishes`
   - Haz clic en **"Listen for Test Event"** para obtener la URL
   - Copia la URL completa (ejemplo: `http://localhost:5678/webhook/chatbot-gemini`)

3. **IMPORTANTE**: Actualiza esta URL en `api/config.php`:
   ```php
   define('N8N_WEBHOOK_URL', 'http://localhost:5678/webhook/chatbot-gemini');
   ```

#### 2.3. Agregar Nodo Set (Preparar Datos)

1. Arrastra el nodo **"Set"** después del Webhook
2. Configura los campos:
   - **Keep Only Set Fields**: Desactivado
   - Agrega estos campos:
     - **Name**: `message`
     - **Value**: `{{ $json.body.message }}`
     - **Name**: `timestamp`
     - **Value**: `{{ $json.body.timestamp }}`

#### 2.4. Agregar Nodo HTTP Request (Gemini AI)

1. Arrastra el nodo **"HTTP Request"** después del Set
2. Configura el nodo:
   - **Method**: `POST`
   - **URL**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=TU_API_KEY`
     ⚠️ **Reemplaza `TU_API_KEY` con tu API Key de Gemini**
   - **Authentication**: `None`
   - **Send Headers**: 
     - **Name**: `Content-Type`
     - **Value**: `application/json`
   - **Send Body**: `Yes`
   - **Body Content Type**: `JSON`
   - **Specify Body**: 
     ```json
     {
       "contents": [{
         "parts": [{
           "text": "Eres un asistente virtual de TecnoMarket Colombia, una tienda de tecnología. Responde de manera amigable y profesional en español. El mensaje del usuario es: {{ $json.message }}"
         }]
       }]
     }
     ```

#### 2.5. Agregar Nodo Function (Procesar Respuesta)

1. Arrastra el nodo **"Code"** después del HTTP Request
2. Selecciona **"JavaScript"**
3. Ingresa este código:
   ```javascript
   const geminiResponse = $input.item.json;
   
   // Extraer el texto de la respuesta de Gemini
   let responseText = '';
   
   if (geminiResponse.candidates && geminiResponse.candidates[0]) {
     const candidate = geminiResponse.candidates[0];
     if (candidate.content && candidate.content.parts) {
       responseText = candidate.content.parts[0].text || 'Lo siento, no pude procesar tu mensaje.';
     }
   }
   
   // Si no hay respuesta, usar un mensaje por defecto
   if (!responseText) {
     responseText = 'Lo siento, hubo un error al procesar tu mensaje. Por favor intenta de nuevo.';
   }
   
   return {
     json: {
       response: responseText
     }
   };
   ```

#### 2.6. Agregar Nodo Respond to Webhook

1. Arrastra el nodo **"Respond to Webhook"** al final
2. Configura:
   - **Response Code**: `200`
   - **Response Body**: `JSON`
   - **Response Data**: 
     ```json
     {
       "response": "{{ $json.response }}"
     }
     ```

#### 2.7. Conectar Todos los Nodos

Conecta los nodos en este orden:
```
Webhook → Set → HTTP Request (Gemini) → Code → Respond to Webhook
```

#### 2.8. Activar el Workflow

1. Haz clic en el botón **"Active"** en la esquina superior derecha
2. El workflow ahora está activo y escuchando peticiones

---

## 🤖 Configuración de Gemini AI

### Paso 1: Obtener API Key de Google Gemini

1. Ve a [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Inicia sesión con tu cuenta de Google
3. Haz clic en **"Create API Key"**
4. Copia la API Key generada

### Paso 2: Configurar API Key en n8n

1. En el nodo **HTTP Request** del workflow
2. Reemplaza `TU_API_KEY` en la URL con tu API Key real:
   ```
   https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=TU_API_KEY_AQUI
   ```

### Paso 3: Probar la Conexión

1. En n8n, haz clic en **"Execute Workflow"**
2. En el nodo Webhook, haz clic en **"Test"**
3. Ingresa un mensaje de prueba:
   ```json
   {
     "message": "Hola, ¿qué productos tienen disponibles?",
     "timestamp": "2024-01-01 12:00:00"
   }
   ```
4. Verifica que la respuesta de Gemini llegue correctamente

---

## ✅ Pruebas y Verificación

### Paso 1: Probar las APIs PHP

1. Abre tu navegador y ve a:
   ```
   http://localhost/marketplace/index.html
   ```

2. Prueba el registro de usuario:
   - Haz clic en "Registrarse"
   - Completa el formulario
   - Verifica que se cree el usuario en la base de datos

3. Prueba el login:
   - Inicia sesión con las credenciales creadas
   - Verifica que cargue correctamente

4. Prueba la carga de productos:
   - Deberías ver los 15 productos de ejemplo
   - Verifica que se muestren correctamente

### Paso 2: Probar el Chatbot

1. En la página web, haz clic en el botón del chatbot (💬)
2. Escribe un mensaje de prueba: "Hola, ¿qué productos tienen?"
3. Verifica que:
   - El mensaje se envíe correctamente
   - La respuesta de Gemini AI aparezca
   - El chatbot responda de manera coherente

### Paso 3: Verificar Logs de n8n

1. En n8n, ve a **"Executions"**
2. Verifica que aparezcan las ejecuciones del chatbot
3. Revisa que no haya errores

---

## 🔍 Solución de Problemas

### Error: "No se puede conectar a la base de datos"
- ✅ Verifica que MySQL esté corriendo
- ✅ Verifica las credenciales en `api/config.php`
- ✅ Verifica que la base de datos `tecnomarket` exista

### Error: "Webhook no responde"
- ✅ Verifica que n8n esté corriendo
- ✅ Verifica que el workflow esté activo
- ✅ Verifica la URL en `api/config.php`
- ✅ Verifica que el puerto 5678 esté abierto

### Error: "Gemini AI no responde"
- ✅ Verifica que tu API Key sea válida
- ✅ Verifica que tengas créditos en Google Cloud
- ✅ Verifica la URL del endpoint de Gemini

### El chatbot no funciona
- ✅ Abre la consola del navegador (F12) y revisa errores
- ✅ Verifica que `api/chatbot.php` esté accesible
- ✅ Verifica los logs de n8n en "Executions"

---

## 📝 Notas Importantes

1. **Seguridad**: En producción, cambia:
   - Las contraseñas de la base de datos
   - Usa HTTPS para las APIs
   - Implementa autenticación JWT
   - Valida y sanitiza todas las entradas

2. **Rendimiento**: 
   - Considera usar caché para productos
   - Optimiza las consultas SQL
   - Implementa rate limiting para el chatbot

3. **Escalabilidad**:
   - Considera usar un servidor de producción
   - Implementa balanceadores de carga
   - Usa CDN para archivos estáticos

---

## 🎉 ¡Listo!

Tu marketplace está configurado con:
- ✅ HTML separado en archivos
- ✅ Base de datos MySQL funcionando
- ✅ APIs PHP conectadas
- ✅ Chatbot integrado con Gemini AI vía n8n
- ✅ Todo funcionando desde n8n

**¿Necesitas ayuda?** Revisa los logs de n8n y la consola del navegador para más detalles.

