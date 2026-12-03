
// =====================================
// CONFIGURACIÓN INICIAL
// =====================================

let tareas = JSON.parse(localStorage.getItem("unitask_tareas")) || [];

const login = document.getElementById("login");
const dashboard = document.getElementById("dashboard");
const pantallaTareas = document.getElementById("tareas");

const formLogin = document.getElementById("formLogin");
const formTarea = document.getElementById("formTarea");

// =====================================
// NAVEGACIÓN ENTRE INTERFACES
// =====================================

function mostrarPantalla(nombre) {

    const pantallas = [login, dashboard, pantallaTareas];

    pantallas.forEach(pantalla => {
        const activa = pantalla.id === nombre;
        pantalla.hidden = !activa;
        pantalla.classList.toggle("activa", activa);
    });

    window.scrollTo(0, 0);

    if (nombre === "dashboard") {
        actualizarEstadisticas();
    }

    if (nombre === "tareas") {
        mostrarTareas();
    }
}

// =====================================
// INICIO DE SESIÓN
// =====================================

formLogin.addEventListener("submit", function(event) {

    event.preventDefault();

    const correo = document.getElementById("correo");
    const password = document.getElementById("password");

    const errorCorreo = document.getElementById("errorCorreo");
    const errorPassword = document.getElementById("errorPassword");
    const mensaje = document.getElementById("mensajeLogin");

    errorCorreo.textContent = "";
    errorPassword.textContent = "";
    mensaje.textContent = "";

    let valido = true;

    if (!correo.value.trim() || !correo.validity.valid) {
        errorCorreo.textContent = "Ingresa un correo electrónico válido.";
        valido = false;
    }

    if (password.value.length < 6) {
        errorPassword.textContent =
            "La contrasena debe tener al menos 6 caracteres.";
        valido = false;
    }

    if (!valido) {
        document.querySelector("#formLogin input:invalid")?.focus();
        return;
    }

    document.getElementById("saludo").textContent =
        "¡Bienvenido a UniTask, " + correo.value + "!";

    formLogin.reset();
    mostrarPantalla("dashboard");
});

// =====================================
// BOTONES DE NAVEGACION
// =====================================

document.querySelectorAll("[data-vista]").forEach(boton => {

    boton.addEventListener("click", function() {
        mostrarPantalla(this.dataset.vista);
    });

});

document.getElementById("irTareas").addEventListener("click", function() {
    mostrarPantalla("tareas");
});

// Cerrar sesión
function cerrarSesion() {
    mostrarPantalla("login");
}

document.getElementById("cerrarSesion").addEventListener("click", cerrarSesion);
document.getElementById("cerrarSesion2").addEventListener("click", cerrarSesion);

// =====================================
// REGISTRO DE TAREAS
// =====================================

formTarea.addEventListener("submit", function(event) {

    event.preventDefault();

    const nombre = document.getElementById("nombreTarea");
    const asignatura = document.getElementById("asignatura");
    const fecha = document.getElementById("fecha");

    const errorTarea = document.getElementById("errorTarea");
    const errorAsignatura = document.getElementById("errorAsignatura");
    const errorFecha = document.getElementById("errorFecha");

    const mensaje = document.getElementById("mensajeTarea");

    errorTarea.textContent = "";
    errorAsignatura.textContent = "";
    errorFecha.textContent = "";
    mensaje.textContent = "";

    let valido = true;

    if (!nombre.value.trim()) {
        errorTarea.textContent = "Escribe el nombre de la tarea.";
        valido = false;
    }

    if (!asignatura.value.trim()) {
        errorAsignatura.textContent = "Escribe la asignatura.";
        valido = false;
    }

    if (!fecha.value) {
        errorFecha.textContent = "Selecciona una fecha de entrega.";
        valido = false;
    } else {
        const partes = fecha.value.split("-").map(Number);
        const fechaElegida = new Date(partes[0], partes[1] - 1, partes[2]);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        if (fechaElegida < hoy) {
            errorFecha.textContent =
                "La fecha de entrega no puede estar en el pasado.";
            valido = false;
        }
    }

    if (!valido) {
        formTarea.querySelector(".error:not(:empty)")?.previousElementSibling?.focus();
        return;
    }

    const nuevaTarea = {
        id: Date.now(),
        nombre: nombre.value.trim(),
        asignatura: asignatura.value.trim(),
        fecha: fecha.value,
        completada: false
    };

    tareas.push(nuevaTarea);

    guardarTareas();
    formTarea.reset();

    mensaje.textContent = "La tarea se registró correctamente.";

    mostrarTareas();
    actualizarEstadisticas();

});


// =====================================
// GUARDAR TAREAS
// =====================================

function guardarTareas() {
    localStorage.setItem("unitask_tareas", JSON.stringify(tareas));
}

// =====================================
// MOSTRAR TAREAS
// =====================================

function mostrarTareas() {

    const lista = document.getElementById("listaTareas");
    lista.replaceChildren();

    if (tareas.length === 0) {
        const mensaje = document.createElement("li");
        mensaje.textContent = "Todavía no tienes tareas registradas.";
        lista.appendChild(mensaje);
        return;
    }

    tareas.forEach(tarea => {

        const elemento = document.createElement("li");

        const titulo = document.createElement("h3");
        titulo.textContent = tarea.nombre;

        if (tarea.completada) {
            titulo.classList.add("completada");
        }

        const detalle = document.createElement("p");
        detalle.textContent =
            "Asignatura: " + tarea.asignatura +
            " | Entrega: " + tarea.fecha;

        const estado = document.createElement("p");
        estado.textContent = tarea.completada ?
            "Estado: Completada" : "Estado: Pendiente";

        const botonCompletar = document.createElement("button");
        botonCompletar.type = "button";
        botonCompletar.textContent = tarea.completada ?
            "Marcar como pendiente" : "Completar tarea";

        botonCompletar.setAttribute(
            "aria-label",
            (tarea.completada ? "Marcar como pendiente: " :
            "Completar tarea: ") + tarea.nombre
        );

        botonCompletar.addEventListener("click", function() {

            tarea.completada = !tarea.completada;

            guardarTareas();
            mostrarTareas();
            actualizarEstadisticas();

        });

        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.textContent = "Eliminar";
        botonEliminar.classList.add("eliminar");

        botonEliminar.setAttribute(
            "aria-label",
            "Eliminar tarea: " + tarea.nombre
        );

        botonEliminar.addEventListener("click", function() {

            if (confirm("¿Deseas eliminar esta tarea?")) {

                tareas = tareas.filter(item => item.id !== tarea.id);

                guardarTareas();
                mostrarTareas();
                actualizarEstadisticas();

            }

        });

        elemento.append(titulo, detalle, estado,
                        botonCompletar, botonEliminar);

        lista.appendChild(elemento);

    });

}

// =====================================
// ACTUALIZAR ESTADISTICAS
// =====================================

function actualizarEstadisticas() {

    document.getElementById("totalTareas").textContent = tareas.length;

    document.getElementById("pendientes").textContent =
        tareas.filter(tarea => !tarea.completada).length;

    document.getElementById("completadas").textContent =
        tareas.filter(tarea => tarea.completada).length;

}

// =====================================
// MODO CLARO Y OSCURO
// =====================================

const temaBtn = document.getElementById("temaBtn");

temaBtn.addEventListener("click", function() {

    document.body.classList.toggle("oscuro");

    const oscuro = document.body.classList.contains("oscuro");

    temaBtn.textContent = oscuro ?
        "☀️ Modo claro" : "🌙 Modo oscuro";

    temaBtn.setAttribute(
        "aria-label",
        oscuro ? "Cambiar al modo claro" : "Cambiar al modo oscuro"
    );

});

// =====================================
// INICIO DE LA APLICACION
// =====================================

mostrarPantalla("login");
actualizarEstadisticas();
