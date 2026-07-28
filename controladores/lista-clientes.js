import { clientesIniciales } from "../modelos/clientes.js";

// Elementos del DOM
const listaClientes = document.querySelector('#tabla-clientes-body') || document.querySelector('#lista-clientes');
const btnNuevo = document.querySelector('#btn-nuevo-cliente');
const dialogo = document.querySelector('#modal-cliente') || document.querySelector('#dialogo-cliente');
const formCliente = document.querySelector('#form-cliente');
const btnCancelar = document.querySelector('#btn-cancelar-cliente') || document.querySelector('#btn-cancelar');
const dialogoTitulo = document.querySelector('#modal-titulo') || document.querySelector('#dialogo-titulo');

// Inputs del Formulario Modal
const inputCodigo = document.querySelector('#cliente-codigo') || document.querySelector('#cli-id');
const inputNombre = document.querySelector('#cliente-nombre') || document.querySelector('#cli-nombre');
const inputTelefono = document.querySelector('#cliente-telefono') || document.querySelector('#cli-telefono');
const inputDireccion = document.querySelector('#cliente-direccion') || document.querySelector('#cli-direccion');

let clienteAEliminarId = null;
let esModificacion = false; 

document.addEventListener("DOMContentLoaded", () => {
    mostrarClientes();
    inicializarEventos();
    crearModalConfirmacion();
});

const inicializarEventos = () => {
    if (btnNuevo) {
        btnNuevo.addEventListener('click', () => {
            dialogoTitulo.textContent = "Cargar Nuevo Cliente";
            formCliente.reset();
            
            // --- AQUÍ ESTÁ EL CAMBIO CLAVE ---
            esModificacion = false;
            inputCodigo.removeAttribute('disabled'); // Desbloquea para escribir
            inputCodigo.disabled = false;            // Asegura que se pueda escribir
            
            dialogo.showModal();
        });
    }

    if (btnCancelar) {
        btnCancelar.addEventListener('click', () => {
            dialogo.close();
        });
    }

    if (formCliente) {
        formCliente.addEventListener('submit', (e) => {
            e.preventDefault();
            guardarCliente();
        });
    }
};

const obtenerClientes = () => {
    const cliStr = localStorage.getItem('clientes');
    if (!cliStr) {
        localStorage.setItem('clientes', JSON.stringify(clientesIniciales));
        return clientesIniciales;
    }
    return JSON.parse(cliStr);
};

const guardarClientesStorage = (clientes) => {
    localStorage.setItem('clientes', JSON.stringify(clientes));
};

const mostrarClientes = () => {
    if (!listaClientes) return;
    listaClientes.innerHTML = '';
    const clientes = obtenerClientes();

    if (clientes.length === 0) {
        listaClientes.innerHTML = `<tr><td colspan="5" style="text-align:center;">No hay clientes registrados.</td></tr>`;
        return;
    }

    clientes.forEach(cliente => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${cliente.codigo}</td>
            <td>${cliente.nombre}</td>
            <td>${cliente.telefono || 'Sin teléfono'}</td>
            <td>${cliente.direccion || 'Sin dirección'}</td>
            <td>
                <button class="boton-tabla editar btn-editar" data-id="${cliente.codigo}">Modificar</button>
                <button class="boton-tabla eliminar btn-eliminar" data-id="${cliente.codigo}">Eliminar</button>
            </td>
        `;
        listaClientes.appendChild(tr);
    });

    asignarEventosAcciones();
};

const asignarEventosAcciones = () => {
    document.querySelectorAll('.btn-editar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.getAttribute('data-id');
            prepararEdicion(id);
        });
    });

    document.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.getAttribute('data-id');
            confirmarEliminacionPersonalizada(id);
        });
    });
};

const guardarCliente = () => {
    const clientes = obtenerClientes();
    const codigoIngresado = inputCodigo.value.trim();

    const clienteData = {
        codigo: codigoIngresado,
        nombre: inputNombre.value.trim(),
        telefono: inputTelefono.value.trim(),
        direccion: inputDireccion ? inputDireccion.value.trim() : ''
    };

    if (esModificacion) {
        // En modificación busca por el ID existente
        const index = clientes.findIndex(c => String(c.codigo) === String(codigoIngresado));
        if (index !== -1) {
            clientes[index] = clienteData;
        }
    } else {
        // En alta verifica que el ID no exista para no duplicar llaves
        const existe = clientes.some(c => String(c.codigo) === String(codigoIngresado));
        if (existe) {
            alert("Ya existe un cliente registrado con ese DNI / Identificación.");
            return;
        }
        clientes.push(clienteData);
    }

    guardarClientesStorage(clientes);
    mostrarClientes();
    dialogo.close();
};

const prepararEdicion = (id) => {
    const clientes = obtenerClientes();
    const cliente = clientes.find(c => String(c.codigo) === String(id));

    if (cliente) {
        dialogoTitulo.textContent = "Modificar Cliente";
        esModificacion = true;

        inputCodigo.value = cliente.codigo;
        // Al modificar bloqueamos el ID para que no rompa la asociación con sus mascotas
        inputCodigo.disabled = true; 
        
        inputNombre.value = cliente.nombre || '';
        inputTelefono.value = cliente.telefono || '';
        if (inputDireccion) inputDireccion.value = cliente.direccion || '';

        dialogo.showModal();
    }
};

const crearModalConfirmacion = () => {
    if (document.querySelector('#modal-confirmar-eliminar')) return;

    const modalHTML = `
        <dialog id="modal-confirmar-eliminar" style="padding: 2.5rem; border-radius: 1.2rem; border: none; box-shadow: 0 10px 30px rgba(0,0,0,0.3); text-align: center; background: #ffffff;">
            <h3 style="color: #003b7e; font-size: 2.2rem; margin-bottom: 1rem; border-bottom: 2px solid #003b7e; padding-bottom: 0.8rem;">Veterinaria "El Dogo" dice:</h3>
            <p style="font-size: 1.6rem; color: #202020; margin-bottom: 2rem;">¿Está seguro de que desea dar de baja a este cliente?</p>
            <div style="display: flex; justify-content: center; gap: 1.5rem;">
                <button id="btn-cancelar-eliminar" class="boton-dialogo cancelar">Cancelar</button>
                <button id="btn-aceptar-eliminar" class="boton-dialogo guardar" style="background-color: #ff0707;">Eliminar</button>
            </div>
        </dialog>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    document.querySelector('#btn-cancelar-eliminar').addEventListener('click', () => {
        document.querySelector('#modal-confirmar-eliminar').close();
    });

    document.querySelector('#btn-aceptar-eliminar').addEventListener('click', () => {
        if (clienteAEliminarId) {
            ejecutarEliminacion(clienteAEliminarId);
        }
        document.querySelector('#modal-confirmar-eliminar').close();
    });
};

const confirmarEliminacionPersonalizada = (id) => {
    clienteAEliminarId = id;
    const modal = document.querySelector('#modal-confirmar-eliminar');
    if (modal) {
        modal.showModal();
    }
};

const ejecutarEliminacion = (id) => {
    let clientes = obtenerClientes();
    clientes = clientes.filter(c => String(c.codigo) !== String(id));
    guardarClientesStorage(clientes);
    mostrarClientes();
};