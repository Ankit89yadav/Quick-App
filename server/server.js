import express from "express";
// import "dotenv/config";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { connectDB } from "./library/db.js";
import userRouter from "./routes/userRoutes.js";
import messageRouter from "./routes/messageRoutes.js";
dotenv.config();
import { Server } from "socket.io";
// create express app and http server
const app = express();
const server = http.createServer(app)

//initialize socket.io server
export const io = new Server(server, {
    cors:{origin: "*"}
}); 
//store online users
export const userSocketMap = {}; //    usr=er id  : socket id

//socket.io connection handler
io.on("connection", (socket)=>{
    const userId = socket.handshake.query.userId;
    console.log("User Connected", userId);

    if(userId) userSocketMap[userId] = socket.id;

    //emit online users to all connected clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    socket.on("disconnect", ()=>{
        console.log("User Disconnected", userId);
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap))
    });
});

//middleware setup
app.use(express.json({limit: "4mb"}));
app.use(cors());

// route setup
app.use("/api/status", (req, res)=> res.send("server is live to the internet"));
app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter);
//app.use("/api/message", messageRouter)

// connect to mongodb
await connectDB();



const PORT = process.env.PORT || 5000;
server.listen(PORT, ()=> console.log("Server is running on PORT: " + PORT));






// import express from "express";
// // import "dotenv/config";
// import dotenv from "dotenv";
// import cors from "cors";
// import http from "http";
// import { connectDB } from "./library/db.js";
// import userRouter from "./routes/userRoutes.js";
// import messageRouter from "./routes/messageRoutes.js";
// import User from "./models/userModel.js";
// dotenv.config();
// import { Server } from "socket.io";
// // create express app and http server
// const app = express();
// const server = http.createServer(app)

// //initialize socket.io server
// export const io = new Server(server, {
//     cors:{origin: "*"}
// }); 
// //store online users
// export const userSocketMap = {}; //    usr=er id  : socket id

// //socket.io connection handler
// io.on("connection", (socket)=>{
//     const userId = socket.handshake.query.userId;
//     console.log("User Connected", userId);

//     if(userId) userSocketMap[userId] = socket.id;

//     //emit online users to all connected clients
//     io.emit("getOnlineUsers", Object.keys(userSocketMap));

//     // ✅ Handle getAllUsers request
//   socket.on("getAllUsers", async (_, callback) => {
//     try {
//       const users = await User.find({}, "fullName profilePic _id");
//       callback({ success: true, users });
//     } catch (error) {
//       callback({ success: false, message: error.message });
//     }
//   });

//      // Handle disconnect event
//     socket.on("disconnect", ()=>{
//         console.log("User Disconnected", userId);
//         delete userSocketMap[userId];
//         io.emit("getOnlineUsers", Object.keys(userSocketMap))
//     });
// });

// //middleware setup
// app.use(express.json({limit: "4mb"}));
// app.use(cors());

// // route setup
// app.use("/api/status", (req, res)=> res.send("server is live to the internet"));
// app.use("/api/auth", userRouter);
// app.use("/api/message", messageRouter)

// // connect to mongodb
// await connectDB();



// const PORT = process.env.PORT || 5000;
// server.listen(PORT, ()=> console.log("Server is running on PORT: " + PORT));