import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { attachWorkspace } from './middleware/workspace.js';
import { errorHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/health.routes.js';
import repositoryRoutes from './routes/repository.routes.js';
import scanRoutes from './routes/scan.routes.js';
import opportunityRoutes from './routes/opportunity.routes.js';
import savedRoutes from './routes/saved.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
const app = express();
app.use(cors({
    origin: env.frontendUrl,
    credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(attachWorkspace);
app.use('/api/health', healthRoutes);
app.use('/api/repositories', repositoryRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use(errorHandler);
app.listen(env.port, () => {
    console.log(`[IssueX Backend] Listening on http://localhost:${env.port}`);
});
export default app;
