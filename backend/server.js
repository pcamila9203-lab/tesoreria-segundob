//importamos la librerias
const express =require("express");
const cors = require ("cors");
const { Pool } = require ("pg");
require ("dotenv").config();

//creamos la aplicacion
const app  = express ();
app.use (cors());
app.use(express.json());
app.use(express.static("../frontend"));
app.get("/", function(req, res) {
    res.send("Backend de Tesoreria funcionando");
});

//conexion base de da
const pool = new Pool ({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

//COMPROBAMOS LA CONEXION
pool.query("SELECT NOW()")
    .then (function(){
        console.log("Conexion exitosa a PostgreSql");
        })
        .catch(function(error) {
            console.log("Error de conexion", error.message);
        });

//servidor iniciando
app.get("/alumnos", function(req, res) {
    pool.query(`SELECT a.alumno_id, a.nombre, c.mes, c.monto, c.pagado
        FROM alumnos a
        INNER JOIN cuotas c
        ON a.alumno_id = c.alumno_id 
        ORDER BY a.nombre, c.mes`)
    
    .then(function(resultado){
        res.json(resultado.rows);
    })
    .catch(function(error){
        console.log(error.message);
        res.status(500).json({
            mensaje:"Error al consultar alumnos"
        });
    });
}); 
app.post ("/pagar", function(req, res){
    const alumno_id = req.body.alumno_id;
    const mes = req.body.mes;

    pool.query(
        "UPDATE cuotas SET pagado = true WHERE alumno_id = $1 and mes = $2 RETURNING*",
        [alumno_id, mes]
    )
    .then(function(){
        res.json({
            mensaje: "Pago Registrado"
        });
    })
    .catch(function(error){
        console.log(error.message);
        res.status(500).json({
            mensaje: "Error al ingresar el pago"
        });
    });
});
app.listen(process.env.PORT, function(){
    console.log("Servidor funcionando en puerto 3000");
});  