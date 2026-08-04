import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'

const app = express()

// Dynamic CORS configuration that echoes back the request origin for credentials
app.use(cors({
    origin: function (origin, callback) {
        // Echo back the request origin or fallback to allowed origins
        return callback(null, origin || true);
    },
    credentials: true
}))

app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({ extended: true }))
app.use(express.static("public"))
app.use(cookieParser())

// Routes
import UserRouter from './routes/user.route.js'
import SubscriberRouter from './routes/subscriber.route.js'
import videoRouter from './routes/video.route.js'
import likeRouter from './routes/like.route.js'
import commentRouter from './routes/comment.route.js'

app.use("/api/v2/users", UserRouter)
app.use("/api/v2/subscribers", SubscriberRouter)
app.use("/api/v2/video", videoRouter)
app.use("/api/v2/likes", likeRouter)
app.use("/api/v2/comments", commentRouter)

export default app
