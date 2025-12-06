import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import mongoose from "mongoose"
import dotenv from "dotenv"
import authRoute from "./routes/authRoute.js"
import adminRoute from "./routes/adminRoute.js"
import executiveRoute from "./routes/executiveRoute.js"
import ticketingstaffRoute from "./routes/ticketingStaffRoute.js"
import ticketingsalesRoute from "./routes/ticketingSalesRoute.js"

import path from 'path'
import { fileURLToPath } from "url";

//For ESM __dirname
const __filename = fileURLToPath(import.meta.url);
const _dirname = path.dirname(__filename); // Fixed: removed asterisks

dotenv.config()

const app = express()
const port = process.env.PORT || 4000

const corsOptions = {
  origin: "http://localhost:5173", 
  credentials: true,              
};
// const corsOptions = {
//   origin: "http://192.168.1.24:5173", 
//   credentials: true,              
// };

// app.get('/',(req,res)=>{
//     res.send("Api is working")
// })
mongoose.set('strictQuery', false)
const connectDB = async()=>{
    try {
       await mongoose.connect(process.env.MONGO_URL) 
       console.log("MongoDB database is connected")
    } catch (err) {
        console.log("MongoDB database connection failed:", err.message);
    }
}


app.use(express.json())
app.use(cookieParser())
app.use(cors(corsOptions))
app.use('/api/v1/auth',authRoute)
app.use("/api/v1/admin", adminRoute);
app.use("/api/v1/executive", executiveRoute);
app.use("/api/v1/ticketing", ticketingstaffRoute);
app.use("/api/v1/ticketing-sales", ticketingsalesRoute);

//Production setup
if (process.env.NODE_ENV === 'production') {
    const parentDir = path.join(_dirname, '..'); // project root (../)
    const distPath = path.join(parentDir, 'frontend', 'dist');
    app.use(express.static(distPath));
    
    // Fixed: Use wildcard (*) instead of regex pattern for Express 5.x
    // app.get('*', (req, res) => {
    //     res.sendFile(path.join(distPath, 'index.html'));
    // });
} else {
    app.get('/', (req, res) => res.send('Server is Ready'));
}

const startServer = async () => {
  await connectDB(); // make sure DB is connected first

  app.listen(port, () => {
    console.log("Server is running on port " + port);
  });
};

// const startServer = async () => {
//   await connectDB(); // make sure DB is connected first

//   app.listen(port, '0.0.0.0',() => {
//     console.log("Server is running on port " + port);
//   });
// };

startServer();