import express, { Express } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import UserRouter from './routes/user.route.js';
import SubscriberRouter from './routes/subscriber.route.js';
import videoRouter from './routes/video.route.js';
import likeRouter from './routes/like.route.js';
import commentRouter from './routes/comment.route.js';

const app: Express = express();

// Trust reverse proxy (Nginx / Render / Railway) for accurate HTTPS protocol & client IP detection
app.set('trust proxy', 1);

// HTTP security headers (HSTS, X-Content-Type-Options, X-Frame-Options, etc.)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Dynamic CORS configuration that echoes back the request origin for credentials
app.use(
  cors({
    origin: function (origin, callback) {
      return callback(null, origin || true);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(cookieParser());

// Routes
app.use('/api/v2/users', UserRouter);
app.use('/api/v2/subscribers', SubscriberRouter);
app.use('/api/v2/video', videoRouter);
app.use('/api/v2/likes', likeRouter);
app.use('/api/v2/comments', commentRouter);

export default app;
