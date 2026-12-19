import express from 'express';
import cors from 'cors';
import productsRouter from './routers/productsRouter.js';
import categoriesRouter from './routers/categoriesRouter.js';
import subcategoriesRouter from './routers/subcategoriesRouter.js';
import errorsHandler from './Middlewares/errorsHandler.js';
import notFound from './Middlewares/notFound.js';


const app = express();
const port = process.env.APP_PORT || 3001;

// Middleware 
app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use(express.static('public'));
app.use(express.json());

// Routers, una rotta di prova
app.get('/', (req, res) => {
    res.send('Server express online');
});

app.use('/products', productsRouter);
app.use('/categories', categoriesRouter);
app.use('/subcategories', subcategoriesRouter);

app.use(notFound);
app.use(errorsHandler);

// Avvio del server
app.listen(port, () =>
    console.log(`Server avviato su http://localhost:${port}`),
);