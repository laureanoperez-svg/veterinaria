import { mascotasIniciales } from "../modelos/mascotas.js";

// Elementos del DOM (Soporta múltiples nomenclaturas de ID)
const listaMascotas = document.querySelector('#tabla-mascotas-body') || document.querySelector('#lista-mascotas');
const btnNueva = document.querySelector('#btn-nueva-mascota');
const dialogo = document.querySelector('#modal-mascota') || document.querySelector('#dialogo-mascota');
const formMascota = document.querySelector('#form-mascota');
const btnCancelar = document.querySelector('#btn-cancelar-mascota') || document.querySelector('#btn-cancelar');
const dialogoTitulo = document.querySelector('#modal-titulo-mascota') || document.querySelector('#dialogo-titulo-mascota');

// Inputs del Formulario Modal
const inputId = document.querySelector('#mascota-codigo') || document.querySelector('#mas-id');
const inputNombre = document.querySelector('#mascota-nombre') || document.querySelector('#mas-nombre');
const inputEspecie = document.querySelector('#mascota-especie') || document.querySelector('#mas-especie');
const inputRaza = document.querySelector('#mascota-raza') || document.querySelector('#mas-raza');
const inputEdad = document.querySelector('#mascota-edad') || document.querySelector('#mas-edad');
const inputSalud = document.querySelector('#mascota-salud') || document.querySelector('#mas-salud');
const selectDueno = document.querySelector('#mascota-duenio') || document.querySelector('#mas-dueno');

let mascotaAEliminarId = null;

document.addEventListener("DOMContentLoaded", () => {
    cargarDesplegableClientes();
    mostrarMascotas();
    inicializarEventos();
    crearModalConfirmacionMascota(); // Modal "Veterinaria El Dogo dice:"
});

const inicializarEventos = () => {
    if (btnNueva) {
        btnNueva.addEventListener('click', () => {
            if (dialogoTitulo) dialogoTitulo.textContent = "Cargar Nueva Mascota";
            if (formMascota) formMascota.reset();
            if (inputId) inputId.value = '';
            cargarDesplegableClientes(); // Refrescamos lista de dueños al abrir
            if (dialogo) dialogo.showModal();
        });
    }

    if (btnCancelar) {
        btnCancelar.addEventListener('click', () => {
            if (dialogo) dialogo.close();
        });
    }

    if (formMascota) {
        formMascota.addEventListener('submit', (e) => {
            e.preventDefault();
            guardarMascota();
        });
    }
};

const obtenerMascotas = () => {
    const masStr = localStorage.getItem('mascotas');
    if (!masStr) {
        localStorage.setItem('mascotas', JSON.stringify(mascotasIniciales));
        return mascotasIniciales;
    }
    return JSON.parse(masStr);
};

const guardarMascotasStorage = (mascotas) => {
    localStorage.setItem('mascotas', JSON.stringify(mascotas));
};

// Cargar la lista de clientes en el desplegable (<select>)
const cargarDesplegableClientes = () => {
    if (!selectDueno) return;
    const clientes = JSON.parse(localStorage.getItem('clientes')) || [];
    selectDueno.innerHTML = '<option value="">-- Seleccionar Dueño --</option>';

    clientes.forEach(cliente => {
        const option = document.createElement('option');
        option.value = cliente.codigo;
        option.textContent = `${cliente.nombre} ${cliente.apellido || ''} (Cód/DNI: ${cliente.codigo})`;
        selectDueno.appendChild(option);
    });
};

// Obtener nombre del cliente dueño por su código/ID
const obtenerNombreCliente = (clienteCodigo) => {
    const clientes = JSON.parse(localStorage.getItem('clientes')) || [];
    const cliente = clientes.find(c => String(c.codigo) === String(clienteCodigo));
    return cliente ? `${cliente.nombre} ${cliente.apellido || ''}`.trim() : 'Sin dueño asignado';
};

const mostrarMascotas = () => {
    if (!listaMascotas) return;
    listaMascotas.innerHTML = '';
    const mascotas = obtenerMascotas();

    if (mascotas.length === 0) {
        listaMascotas.innerHTML = `<tr><td colspan="6" style="text-align:center;">No hay mascotas registradas.</td></tr>`;
        return;
    }

    mascotas.forEach(mascota => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${mascota.nombre}</strong></td>
            <td>${mascota.especie || ''} (${mascota.raza || 'Sin raza'})</td>
            <td>${mascota.edad ? mascota.edad + ' años' : 'N/A'}</td>
            <td>${mascota.salud || 'Buena'}</td>
            <td>${obtenerNombreCliente(mascota.clienteCodigo)}</td>
            <td>
                <button class="boton-tabla editar btn-editar-mas" data-id="${mascota.codigo}">Modificar / Reasignar</button>
                <button class="boton-tabla eliminar btn-eliminar-mas" data-id="${mascota.codigo}">Eliminar</button>
            </td>
        `;
        listaMascotas.appendChild(tr);
    });

    asignarEventosAcciones();
};

const asignarEventosAcciones = () => {
    document.querySelectorAll('.btn-editar-mas').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.getAttribute('data-id');
            prepararEdicion(id);
        });
    });

    document.querySelectorAll('.btn-eliminar-mas').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.getAttribute('data-id');
            confirmarEliminacionMascotaPersonalizada(id);
        });
    });
};

const guardarMascota = () => {
    const mascotas = obtenerMascotas();
    const id = inputId ? inputId.value : '';

    const mascotaData = {
        codigo: id ? id : `MAS-${Date.now().toString().slice(-4)}`, // Genera código único si es nueva
        nombre: inputNombre ? inputNombre.value : '',
        especie: inputEspecie ? inputEspecie.value : '',
        raza: inputRaza ? inputRaza.value : '',
        edad: inputEdad && inputEdad.value ? Number(inputEdad.value) : 0,
        salud: inputSalud ? inputSalud.value : 'Sano',
        clienteCodigo: selectDueno ? selectDueno.value : '' // Guarda el código del dueño seleccionado
    };

    if (id) {
        // Modificación / Reasignación
        const index = mascotas.findIndex(m => String(m.codigo) === String(id));
        if (index !== -1) {
            mascotas[index] = { ...mascotas[index], ...mascotaData };
        }
    } else {
        // Alta nueva
        mascotas.push(mascotaData);
    }

    guardarMascotasStorage(mascotas);
    mostrarMascotas();
    if (dialogo) dialogo.close();
};

const prepararEdicion = (id) => {
    cargarDesplegableClientes(); // Refrescamos la lista de clientes disponibles
    const mascotas = obtenerMascotas();
    const mascota = mascotas.find(m => String(m.codigo) === String(id));

    if (mascota) {
        if (dialogoTitulo) dialogoTitulo.textContent = "Modificar Mascota / Reasignar Dueño";
        if (inputId) inputId.value = mascota.codigo;
        if (inputNombre) inputNombre.value = mascota.nombre;
        if (inputEspecie) inputEspecie.value = mascota.especie || '';
        if (inputRaza) inputRaza.value = mascota.raza || '';
        if (inputEdad) inputEdad.value = mascota.edad || '';
        if (inputSalud) inputSalud.value = mascota.salud || '';
        if (selectDueno) selectDueno.value = mascota.clienteCodigo || '';
        if (dialogo) dialogo.showModal();
    }
};

// --- DIÁLOGO PERSONALIZADO "Veterinaria El Dogo dice:" PARA MASCOTAS ---
const crearModalConfirmacionMascota = () => {
    if (document.querySelector('#modal-confirmar-eliminar-mascota')) return;

    const modalHTML = `
        <dialog id="modal-confirmar-eliminar-mascota" style="padding: 2.5rem; border-radius: 1.2rem; border: none; box-shadow: 0 10px 30px rgba(0,0,0,0.3); text-align: center; background: #ffffff;">
            <h3 style="color: #003b7e; font-size: 2.2rem; margin-bottom: 1rem; border-bottom: 2px solid #003b7e; padding-bottom: 0.8rem;">Veterinaria "El Dogo" dice:</h3>
            <p style="font-size: 1.6rem; color: #202020; margin-bottom: 2rem;">¿Está seguro de que desea dar de baja a esta mascota?</p>
            <div style="display: flex; justify-content: center; gap: 1.5rem;">
                <button id="btn-cancelar-eliminar-mas" class="boton-dialogo cancelar">Cancelar</button>
                <button id="btn-aceptar-eliminar-mas" class="boton-dialogo guardar" style="background-color: #ff0707;">Eliminar</button>
            </div>
        </dialog>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    document.querySelector('#btn-cancelar-eliminar-mas').addEventListener('click', () => {
        document.querySelector('#modal-confirmar-eliminar-mascota').close();
    });

    document.querySelector('#btn-aceptar-eliminar-mas').addEventListener('click', () => {
        if (mascotaAEliminarId) {
            ejecutarEliminacionMascota(mascotaAEliminarId);
        }
        document.querySelector('#modal-confirmar-eliminar-mascota').close();
    });
};

const confirmarEliminacionMascotaPersonalizada = (id) => {
    mascotaAEliminarId = id;
    const modal = document.querySelector('#modal-confirmar-eliminar-mascota');
    if (modal) {
        modal.showModal();
    }
};

const ejecutarEliminacionMascota = (id) => {
    let mascotas = obtenerMascotas();
    mascotas = mascotas.filter(m => String(m.codigo) !== String(id));
    guardarMascotasStorage(mascotas);
    mostrarMascotas();
};