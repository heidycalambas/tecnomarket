# 🚀 TecnoMarket - Marketplace con n8n y Gemini AI

Marketplace de tecnología integrado con n8n y Google Gemini AI para el chatbot.

## 📁 Estructura del Proyecto

```
marketplace/
├── index.html              # Página principal
├── styles.css             # Estilos CSS
├── app.js                 # Lógica JavaScript
├── database.sql           # Script de base de datos
├── api/
│   ├── config.php        # Configuración de BD y n8n
│   ├── auth.php          # API de autenticación
│   ├── products.php      # API de productos
│   ├── orders.php        # API de pedidos
│   └── chatbot.php       # API del chatbot (conecta con n8n)
└── GUIA_N8N.md          # Guía paso a paso completa
```

## 🚀 Inicio Rápido

1. **Importa la base de datos**:
   - Abre phpMyAdmin
   - Crea la base de datos `tecnomarket`
   - Importa `database.sql`

2. **Configura las credenciales**:
   - Edita `api/config.php` con tus credenciales de MySQL
   - Edita `api/config.php` con la URL de tu webhook de n8n

3. **Configura n8n**:
   - Sigue la guía completa en `GUIA_N8N.md`

4. **Abre el proyecto**:
   - Navega a `http://localhost/marketplace/index.html`

## 📚 Documentación

Consulta `GUIA_N8N.md` para la guía completa paso a paso de:
- Configuración de la base de datos
- Configuración de las APIs PHP
- Creación del workflow en n8n
- Integración con Gemini AI
- Solución de problemas

## 🔑 Credenciales por Defecto

### Usuarios de Prueba:
- **Admin**: admin@tecnomarket.co / admin123
- **Vendedor**: vendedor@ejemplo.co / vendedor123
- **Cliente**: cliente@ejemplo.co / cliente123

## 🛠️ Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: PHP 7.4+
- **Base de Datos**: MySQL 5.7+
- **Orquestación**: n8n
- **IA**: Google Gemini AI

## 📝 Licencia

Este proyecto es de código abierto y está disponible para uso educativo.

