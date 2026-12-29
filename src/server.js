// import 'dotenv/config';
// import express from 'express';
// import cors from 'cors';
// import mongoose from 'mongoose';
// import { execFile } from 'node:child_process';
// import { mkdtemp, rm, writeFile } from 'node:fs/promises';
// import { tmpdir } from 'node:os';
// import { join } from 'node:path';
// import { promisify } from 'node:util';
// import analysisRoutes from './routes/analysis.js';
// // import dy from 'body-parser';

// const app = express();

// const mURL = "mongodb+srv://ravigupta77389:Ravi500@ravip.d9vmqop.mongodb.net/?retryWrites=true&w=majority&appName=ravip"  ;
// const mconnect = () => {
//     if (mongoose.connect(mURL)) {
//         console.log("connected");
//     }
//     else {
//         console.log("not connected");
//     }
// }

// mconnect();

// const port = 8000;
// const execFileAsync = promisify(execFile);
// const CLIENT_ORIGIN ='http://localhost:5173';

// app.use(cors());
// // app.use(dy.json());
// // app.use(dy.urlencoded({ extended: true }));



// // app.use(cors({ origin: CLIENT_ORIGIN.split(',') || true }));
// app.use(express.json({ limit: '1mb' }));
// app.get('/api/health', (_request, response) => {
//   response.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
// });
// app.use('/api', analysisRoutes);
// app.post('/api/run', async (request, response) => {
//   const { code, language } = request.body ?? {};
//   if (typeof code !== 'string' || !code.trim()) {
//     return response.status(400).json({ error: 'Provide non-empty code to run.' });
//   }
//   if (code.length > 50000) {
//     return response.status(413).json({ error: 'Code must be 50,000 characters or fewer.' });
//   }
//   if (!['javascript', 'python', 'cpp'].includes(language)) {
//     return response.status(400).json({ error: 'Language must be javascript, python, or cpp.' });
//   }

//   try {
//     if (language === 'javascript') {
//       const result = await execFileAsync(process.execPath, ['-e', code], { timeout: 5000, maxBuffer: 1024 * 1024 });
//       return response.json({ stdout: result.stdout, stderr: result.stderr, exitCode: 0 });
//     }
//     if (language === 'python') {
//       const result = await execFileAsync('python', ['-c', code], { timeout: 5000, maxBuffer: 1024 * 1024 });
//       return response.json({ stdout: result.stdout, stderr: result.stderr, exitCode: 0 });
//     }

//     const tempDirectory = await mkdtemp(join(tmpdir(), 'patchwork-cpp-'));
//     const sourcePath = join(tempDirectory, 'main.cpp');
//     const executablePath = join(tempDirectory, 'main.exe');
//     try {
//       await writeFile(sourcePath, code, 'utf8');
//       await execFileAsync('g++', [sourcePath, '-std=c++17', '-o', executablePath], { timeout: 10000, maxBuffer: 1024 * 1024 });
//       const result = await execFileAsync(executablePath, [], { timeout: 5000, maxBuffer: 1024 * 1024 });
//       return response.json({ stdout: result.stdout, stderr: result.stderr, exitCode: 0 });
//     } finally {
//       await rm(tempDirectory, { recursive: true, force: true });
//     }
//   } catch (error) {
//     const exitCode = Number.isInteger(error?.code) ? error.code : 1;
//     return response.json({
//       stdout: error?.stdout ?? '',
//       stderr: error?.stderr || error?.message || 'Execution failed.',
//       exitCode,
//     });
//   }
// });
// app.use((error, _request, response, _next) => {
//   console.error(error);
//   response.status(500).json({ error: 'Unexpected server error' });
// });

// app.get('/', (_request, response) => {
//   response.send('Hello from the backend!');
// });

// app.listen(port, () => console.log(`API listening on http://localhost:${port}`));








// const express = require('express');
// const mongoose = require("mongoose") ;
// const cp = require('cookie-parser');
// const cors = require('cors');
// const dy = require('body-parser'); 
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dy from 'body-parser';
const app = express();
const PORT = 8000 // process.env.PORT || 



// const mongoose = require('mongoose') ;
// const mURL = "mongodb://localhost:27017/";
// const mURL = "mongodb+srv://ravigupta77389:Ravi500@ravip.d9vmqop.mongodb.net/?retryWrites=true&w=majority&appName=ravip" 
// const mconnect = () => {
//     if(mongoose.connect(mURL)) {
//         console.log("connected");
//     }
//     else {
//         console.log("not connected");
//     }
// }

// mconnect() ;



const LoSchema = new mongoose.Schema({ 
    name : {
        type : String ,
        required : true 
        // title : String 
    },
    email_id : {
        type : String ,
        required : true ,
        unique :  true 
    },
    password : { 
        type : String ,
        required : true 
    },
    hash_password : {
        type : String ,
        required : true 
    }

})


const Lo = mongoose.model('login' , LoSchema)  ;



const StSchema =new mongoose.Schema({ 
    sno : {
        type: Number ,
        required : true 
    } ,
    // id : {  
    //     type : String,
    //     required : true ,
    //     // unique : true 
    // },
    name : {
        type : String,
        required : true
    },
    age : { 
        type : Number,
        required : true
    }, 
    user_id :{
        type : String ,
        required : true 
    }
});

const User = mongoose.model('stud' , StSchema)  ; 



app.get('/', async (req, res) => {  
    const f = await User.find({});    // finding all  data from mongo db like (select * in mysql)
    // console.log(f) ;
    res.json(f); 

});
  
// app.use(cp());
app.use(cors());
app.use(dy.json());
app.use(dy.urlencoded({ extended: true })); 


// function is_safe( r , c , oard , v ) {
//     let e = 0 , f = 0 ;
//     for(let i = 0 ; i < 9 ; i++){
//         if(oard[r][i] === v){
//             return false ;
//         }
//         if(oard[i][c] === v){
//             return false ;
//         }
//         e = 3*(Math.floor(r/3)) + Math.floor(i/3) ;
//         f = 3*(Math.floor(c/3)) + Math.floor(i%3)  ;
        
//         if(oard[e][f] === v){
//             return false ;
//         } 
//     } 
//     return true ;
    
// }



// function suduko_solver( oard ){
//     let n = 9;
//     for(let r = 0 ; r < n ; r++){
//         for(let c = 0 ; c < n ; c++ ){
//             if(oard[r][c] === 0){
//                 for(let v = 1 ; v <= 9 ; v++){
//                     if(is_safe(r,c, oard ,v)){
//                         oard[r][c] = v ; 
//                         const as = suduko_solver(oard);
//                         if(as){
//                             return true ;
//                         }
//                         else {
//                             oard[r][c] = 0 ;
//                         }
//                     }
//                 }
//                 return false ;
//             }
//         }
//     }
//     return true ;
// }




app.get('/' , (req, res) => {
    res.send("Helhkgfkubcghdfhggdhlo") ;
}) ;


// app.post('/ans' , (req,res)=> {
//     const array= req.body.array ; 
//     // console.log(array) ;    

//     if( suduko_solver(array)){
//         // console.log("error") ;
//         res.send(array) ;
//     } 
 
// })


// app.post('/server' , (req,res)=> {
//     const array= req.body.array ; 
//     // console.log(array) ;    

//     res.send(array) ; 
 
// })



// app.get('/ans' , (req,res)=> {
//     const array= [[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]];
//     // console.log(array) ;    

//     if( suduko_solver(array)){
//         // console.log("error") ;
//         res.send(array) ;
//     } 
 
// })


app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Checking email
        const user = await User.findOne({ email });
        if(!user) {
            return res.send({ success:'false', message:'User not found'});
        }

        // Compare passwords
        // const isMatch = await bcrypt.compare(password, user.password);
        // if (!isMatch) {
        //     return res.send({ success:'false', message:'Invalid password' });
        // }

        res.send({ success:'true', message: 'Login successful', user});
    } catch (error) {
        res.send({ success:'false', message: 'Server error', error: error.message});
    }
});

app.listen(PORT, () => {
    console.log('app started successsfuly');
}) 