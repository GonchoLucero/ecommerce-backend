import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { engine } from 'express-handlebars';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import mongoose from 'mongoose';

import productsRouter from './routes/products.router.js';
import cartsRouter from './routes/carts.router.js';
import viewsRouter from './routes/views.router.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(join(__dirname, 'public')));

// Handlebars
app.engine('handlebars', engine({
  helpers: {
    or: (a, b) => a || b
  }
}));
app.set('view engine', 'handlebars');
app.set('views', join(__dirname, 'views'));

// Rutas
app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
app.use('/', viewsRouter);

// MongoDB
mongoose.connect('mongodb+srv://gonza2003lucero_db_user:FgqqINz9MrPZx7gs@cluster0.mi36cnt.mongodb.net/ecommerce?appName=Cluster0')
  .then(() => console.log('MongoDB conectado'))
  .catch(err => console.error('Error de conexión:', err));

// WebSockets
io.on('connection', (socket) => {
  console.log('Cliente conectado:', socket.id);

  socket.on('newProduct', async (productData) => {
    const { ProductManager } = await import('./dao/mongo/productManager.mongo.js');
    const pm = new ProductManager();
    const product = await pm.addProduct(productData);
    const products = await pm.getProducts({});
    io.emit('updateProducts', products.docs);
  });

  socket.on('deleteProduct', async (pid) => {
    const { ProductManager } = await import('./dao/mongo/productManager.mongo.js');
    const pm = new ProductManager();
    await pm.deleteProduct(pid);
    const products = await pm.getProducts({});
    io.emit('updateProducts', products.docs);
  });

  socket.on('disconnect', () => {
    console.log('Cliente desconectado:', socket.id);
  });
});

// Puerto
const PORT = 8080;
httpServer.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});