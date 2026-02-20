import express from 'express';
import path from 'path';
import { Server } from 'socket.io';
import http from 'http';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
 const app=express();
 const server=http.createServer(app);
 const io=new Server(server);

 
app.set('view engine','ejs');
app.use(express.static(path.join(__dirname,'public')));

io.on("connection",function(socket){
   
    socket.on("sendLocation",function(data){
        io.emit("receiveLocation",{id:socket.id, ...data});
    });
    socket.on("disconnect",function(){
        io.emit("user-disconnected",socket.id);
    })
     console.log("New User Connected", socket.id);
})
app.get('/',function(req,res){
    res.render('index')
})
server.listen(3000);