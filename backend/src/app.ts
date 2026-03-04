import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import budgetRoutes from './routes/budget.routes';
import transactionRoutes from './routes/transaction.routes';
import analyticsRoutes from './routes/analytics.routes';
import canteenRoutes from './routes/canteen.routes';
import menuRoutes from './routes/menu.routes';
import mealPlanRoutes from './routes/mealPlan.routes';
import orderRoutes from './routes/order.routes';
// Campus Media
import mediaRoutes from './routes/media.routes';
// Feature 04
import assistantRoutes from './routes/assistant.routes';
import { ensureCanteensPopulated } from './services/canteenData.service';
import { ragService } from './services/rag.service';

dotenv.config();

const app = express();

// Populate canteens if database is empty
ensureCanteensPopulated();

// Initialize RAG system
ragService.initialize();

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Feature 01 Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);

// Feature 02 Routes
app.use('/api/budget', budgetRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/analytics', analyticsRoutes);

// Feature 03 Routes
app.use('/api/canteens', canteenRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/meal-plans', mealPlanRoutes);
app.use('/api/orders', orderRoutes);

// Campus Media Platform
app.use('/api/media', mediaRoutes);

// Feature 04 Routes — Conversational Assistant
app.use('/api/assistant', assistantRoutes);

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

export default app;
