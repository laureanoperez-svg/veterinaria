// Elementos del DOM
const formLogin = document.querySelector('#form-login') || document.querySelector('form');
const inputUsuario = document.querySelector('#usuario') || document.querySelectorAll('input[type="text"]')[0];
const inputPassword = document.querySelector('#password') || document.querySelectorAll('input[type="password"]')[0];

document.addEventListener('DOMContentLoaded', () => {
    crearModalAlertaLogin();
    inicializarLogin();
});

const inicializarLogin = () => {
    if (formLogin) {
        formLogin.addEventListener('submit', (e) => {
            e.preventDefault();
            validarLogin();
        });
    }
};

const validarLogin = () => {
    const usuario = inputUsuario ? inputUsuario.value.trim() : '';
    const password = inputPassword ? inputPassword.value.trim() : '';

    // Credenciales de prueba
    if (usuario === 'admin' && password === '1234') {
        mostrarAlertaCustom( "¡Bienvenido!", "¡Es un gusto, Admin!", () => {
            // Redirige a clientes al presionar Aceptar
            window.location.href = './clientes.html'; 
        });
    } else {
        mostrarAlertaCustom("Error de Autenticación", "Usuario o contraseña incorrectos. Por favor, intente nuevamente.");
    }
};

// --- MODAL PERSONALIZADO "Veterinaria El Dogo dice:" ---
const crearModalAlertaLogin = () => {
    if (document.querySelector('#modal-alerta-login')) return;

    const modalHTML = `
        <dialog id="modal-alerta-login" style="padding: 2.5rem; border-radius: 1.2rem; border: none; box-shadow: 0 10px 30px rgba(0,0,0,0.3); text-align: center; background: #ffffff; width: min(400px, 90vw);">
            <h3 style="color: #003b7e; font-size: 2.2rem; margin-bottom: 1rem; border-bottom: 2px solid #003b7e; padding-bottom: 0.8rem;">Veterinaria "El Dogo" dice:</h3>
            <p id="modal-mensaje-texto" style="font-size: 1.6rem; color: #202020; margin-bottom: 2rem;"></p>
            <div style="display: flex; justify-content: center;">
                <button id="btn-aceptar-alerta" class="boton-dialogo guardar" style="background-color: #003b7e; padding: 1rem 3rem;">Aceptar</button>
            </div>
        </dialog>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
};

let callbackAceptar = null;

const mostrarAlertaCustom = (titulo, mensaje, accionAlAceptar = null) => {
    const modal = document.querySelector('#modal-alerta-login');
    const texto = document.querySelector('#modal-mensaje-texto');
    const btnAceptar = document.querySelector('#btn-aceptar-alerta');

    if (modal && texto) {
        texto.textContent = mensaje;
        callbackAceptar = accionAlAceptar;

        // Limpiamos listeners viejos y asignamos el nuevo
        btnAceptar.onclick = () => {
            modal.close();
            if (callbackAceptar) {
                callbackAceptar();
            }
        };

        modal.showModal();
    }
};