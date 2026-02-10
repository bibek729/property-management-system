import 'dotenv/config';
import express from 'express';
import passport from 'passport';
import cors from 'cors';
import { router } from './routes';
import './config/passport';
import helmet from 'helmet';

const app = express();
const PORT = process.env.PORT || 3000;

// helmet
app.use(helmet());

// CORS config
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3002',
    credentials: true,
  }),
);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Passport (no sessions)
app.use(passport.initialize());

// Routes
app.use('/api', router);

// Error handler
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    console.error(err.stack);
    res.status(500).json({
      message: 'An internal server error occurred',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  },
);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
