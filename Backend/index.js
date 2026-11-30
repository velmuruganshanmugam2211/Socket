
import express from "express";
import { WebSocketServer } from "ws";

const app = express();
app.use(express.json());

const PORT = 3030;

const Server = app.listen(PORT, () => {
  console.log(`App is Running on the port ${PORT}`);
})

const wss = new WebSocketServer({ port:3031  });


wss.on("connection",(socket)=>{
socket.on("message",(message)=>{
    console.log(message.toString());
    socket.send(`Echo : ${message.toString()}`);
});

socket.on("close",()=>{
    console.log(`Websocket Server is Running port ${PORT}`)
})
})