const alumnos = []; // const nos sirve para crear una variable y guardar 
fetch("http://localhost:3000/alumnos")
    .then(function (respuesta) {
        return respuesta.json();
    })
    .then(function (datos) {
        datos.forEach(function (fila) {
            let alumno = alumnos.find(function (a) {
                return a.nombre === fila.nombre;
            });
            if (!alumno) {
                alumno = {
                    alumno_id: fila.alumno_id,
                    nombre: fila.nombre,
                    pagos: []
                };
                alumnos.push(alumno);
            }
            alumno.pagos[fila.mes - 3] =
                fila.pagado ? "Pagado" : "Pendiente";
        });

        console.log(alumnos);
        filtrarAlumnos();
    })
    .catch(function (error) {
        console.log("Error al cargar alumnos", error)
    });

//creo la variable y guardo en ella el #id que encontre en HTML
const botonBuscar = document.querySelector("#btnBoton");
const nombreAlumno = document.querySelector("#nombreAlumno");


botonBuscar.addEventListener("click", function () {

    // guarda los alumnos y evalua si lo encuentra la (i)funciona como contador
    const nombre = nombreAlumno.value.trim().toUpperCase();  
    let alumnoEncontrado;
    for (let i = 0; i < alumnos.length; i++) {
        if (alumnos[i].nombre.toUpperCase() === nombre) {
            alumnoEncontrado = alumnos[i];
        }
    }

    //aca vemos si encontro al alumno o no encontro al alumno
    if (alumnoEncontrado) {

        const estados = document.querySelectorAll(".estado");
        const botonesPagar = document.querySelectorAll(".btnPagar");//queryselectorall busca todos los elementos que coincidan

        for (let i = 0; i < estados.length; i++)// i comienza desde 0 con esto recorremos los meses
        {
            botonesPagar[i].disabled = false;
            botonesPagar[i].textContent = "Pagar";
            botonesPagar[i].onclick = function(){
                registrarPago(alumnoEncontrado.alumno_id, i +3);
            };
            estados[i].textContent = alumnoEncontrado.pagos[i]; 

            if (alumnoEncontrado.pagos[i] === "Pagado") {
                botonesPagar[i].disabled = true;
                botonesPagar[i].textContent = "Pagado";

                estados[i].style.color = "green";
                estados[i].style.fontWeight = "bold";
            } else {
                estados[i].style.color = "red";
                estados[i].style.fontWeight = "bold";
            }
        }


        // esta vez recorremos las cuotas pagadas y lo va aumentando ++
        let cuotasPagadas = 0;

        for (let i = 0; i < alumnoEncontrado.pagos.length; i++) {
            if (alumnoEncontrado.pagos[i] === "Pagado") {
                cuotasPagadas++;
            }
        }
        // aca calculamos el dinero donde i es la posicion y 10 la cantidad de meses
        const totalPagado = cuotasPagadas * 10000;
        const totalPendiente = (10 - cuotasPagadas) * 10000;
        // con esto va actulizando el resumen 
        document.querySelector("#cuotasPagadas").textContent = cuotasPagadas;
        document.querySelector("#totalPagado").textContent = totalPagado.toLocaleString("es-CL");
        document.querySelector("#totalPendiente").textContent = totalPendiente.toLocaleString("es-CL");

        alert("Alumno encontrado: " + alumnoEncontrado.nombre);

        } 
        else {
        const botonesPagar = document.querySelectorAll(".btnPagar");

        for (let i = 0; i < botonesPagar.length; i++) {
            botonesPagar[i].disabled =true;
        }
        alert("Alumno no encontrado");
    }
    });

function registrarPago(alumno_id, mes){
    const confirmar = confirm("Esta seguro de registrar el pago")
    if (confirmar === false){
        return
    }
    fetch("http://localhost:3000/pagar", {
        method: "POST",
        headers: {
            "Content-Type":"application/json"
        },
        body:JSON.stringify({
            alumno_id : alumno_id,
            mes: mes
        })
    })
    .then(function(respuesta){
        return respuesta.json();
    })
    .then(function(datos){
        alert(datos.mensaje);
    })
    .catch(function(error){
        console.log(error);
    })
}

function filtrarAlumnos() {

    const filtro = document.querySelector("#filtroEstado").value;
    const lista = document.querySelector("#listaAlumnos");

    lista.innerHTML = "";

    for (let i = 0; i < alumnos.length; i++) {

        let pagadas = 0;

        for (let j = 0; j < alumnos[i].pagos.length; j++) {

            if (alumnos[i].pagos[j] === "Pagado") {
                pagadas++;
            }
        }

        let estado;
        let color;

        if (pagadas === 10) {
            estado = "Al día";
            color = "green";

        } else if (pagadas === 0) {
            estado = "Sin pagos";
            color = "red";

        } else {
            estado = "Pendiente";
            color = "orange";
        }

        if (filtro === "Todos" || filtro === estado) {

            lista.innerHTML += `
                <tr>
                    <td>${alumnos[i].nombre}</td>
                    <td>${pagadas} de 10</td>
                    <td style="color: ${color}">
                        ${estado}
                    </td>
                </tr>
            `;
        }
    }
}
const filtroEstado = document.querySelector("#filtroEstado");
filtroEstado.addEventListener("change", filtrarAlumnos);
