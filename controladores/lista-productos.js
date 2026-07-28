import { ModeloProductos } from '../modelos/productos.js';

const modelo = new ModeloProductos();

document.addEventListener('DOMContentLoaded', () => {
    // Referencias principales del DOM
    const contenedor = document.querySelector('#contenedor-productos');
    const modal = document.querySelector('#modal-producto');
    const form = document.querySelector('#form-producto');
    const btnNuevo = document.querySelector('#btn-nuevo-producto');
    const btnCancelar = document.querySelector('#btn-cancelar');
    const toast = document.querySelector('#toast-notificacion');

    // Elementos del Modal de Eliminar (DIV)
    const modalConfirmar = document.querySelector('#modal-confirmar');
    const btnCancelarEliminar = document.querySelector('#btn-cancelar-eliminar');
    const btnConfirmarEliminar = document.querySelector('#btn-confirmar-eliminar');
    
    let idParaEliminar = null;

    // --- FUNCIÓN PARA MOSTRAR NOTIFICACIONES TOAST ---
    const mostrarNotificacion = (mensaje, esError = false) => {
        if (!toast) return;
        toast.textContent = mensaje;
        toast.className = esError ? 'toast error mostrar' : 'toast mostrar';

        setTimeout(() => {
            toast.classList.remove('mostrar');
        }, 3000);
    };

    // --- RENDERIZADO DE TARJETAS ---
    const renderTarjetas = () => {
        if (!contenedor) return;

        const productos = modelo.obtenerTodos();
        contenedor.innerHTML = '';

        if (!productos || productos.length === 0) {
            contenedor.innerHTML = `<p style="text-align:center; grid-column: 1/-1; font-size: 1.8rem; color: #ffffff;">No hay productos registrados en el Pet Shop.</p>`;
            return;
        }

        productos.forEach(prod => {
            const imgUrl = prod.imagen || './imagenes/alimentos-pets.png';
            const sinStock = prod.stock <= 0;

            const card = document.createElement('div');
            card.className = 'card-producto';
            card.innerHTML = `
                <img src="${imgUrl}" alt="${prod.nombre}" class="img-card-producto">
                <div class="card-body">
                    <span class="badge-categoria">${prod.categoria}</span>
                    <h3 class="card-titulo">${prod.nombre}</h3>
                    <p class="card-precio">$${Number(prod.precio).toLocaleString('es-AR')}</p>
                    <p class="card-stock ${sinStock ? 'sin-stock' : ''}">
                        ${sinStock ? 'Agotado' : `Stock: ${prod.stock} un.`}
                    </p>
                    
                    <button class="btn-comprar" data-id="${prod.id}" ${sinStock ? 'disabled' : ''}>
                        ${sinStock ? 'Agotado' : 'Comprar'}
                    </button>

                    <div class="card-acciones">
                        <button class="boton-tabla editar" data-id="${prod.id}">Editar</button>
                        <button class="boton-tabla eliminar" data-id="${prod.id}">Eliminar</button>
                    </div>
                </div>
            `;
            contenedor.appendChild(card);
        });
    };

    // --- EVENTOS MODAL CREAR / EDITAR PRODUCTO (<dialog>) ---
    if (btnNuevo && modal) {
        btnNuevo.addEventListener('click', () => {
            if (form) form.reset();
            const idInput = document.querySelector('#producto-id');
            const tituloModal = document.querySelector('#modal-titulo');
            if (idInput) idInput.value = '';
            if (tituloModal) tituloModal.textContent = 'Nuevo Producto';
            modal.showModal();
        });
    }

    if (btnCancelar && modal) {
        btnCancelar.addEventListener('click', () => modal.close());
    }

    // --- EVENTOS MODAL ELIMINAR (DIV CON CLASE .activo) ---
    if (btnCancelarEliminar && modalConfirmar) {
        btnCancelarEliminar.addEventListener('click', (e) => {
            e.preventDefault();
            idParaEliminar = null;
            modalConfirmar.classList.remove('activo');
        });
    }

    if (btnConfirmarEliminar && modalConfirmar) {
        btnConfirmarEliminar.addEventListener('click', (e) => {
            e.preventDefault();
            if (idParaEliminar) {
                modelo.eliminar(idParaEliminar);
                renderTarjetas();
                mostrarNotificacion('🗑️ Producto eliminado correctamente.', true);
                idParaEliminar = null;
            }
            modalConfirmar.classList.remove('activo');
        });
    }

    // --- GUARDAR / EDITAR PRODUCTO ---
    if (form && modal) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const idInput = document.querySelector('#producto-id');
            const id = idInput ? idInput.value : '';
            const productoExistente = id ? modelo.obtenerTodos().find(p => p.id === id) : null;

            const producto = {
                id: id,
                codigo: document.querySelector('#codigo')?.value.trim() || '',
                nombre: document.querySelector('#nombre')?.value.trim() || '',
                categoria: document.querySelector('#categoria')?.value || '',
                precio: parseFloat(document.querySelector('#precio')?.value) || 0,
                stock: parseInt(document.querySelector('#stock')?.value) || 0,
                imagen: productoExistente ? productoExistente.imagen : './imagenes/alimentos-pets.png'
            };

            modelo.guardar(producto);
            modal.close();
            renderTarjetas();
            mostrarNotificacion('¡Producto guardado correctamente!');
        });
    }

    // --- DELEGACIÓN DE EVENTOS EN EL CONTENEDOR (COMPRAR, EDITAR, ELIMINAR) ---
    if (contenedor) {
        contenedor.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            if (!id) return;

            // COMPRAR
            if (e.target.classList.contains('btn-comprar')) {
                const resultado = modelo.comprar(id);
                if (resultado && resultado.exito) {
                    mostrarNotificacion('🎉 ¡Gracias por tu compra! Producto procesado.');
                    renderTarjetas();
                } else {
                    mostrarNotificacion('❌ No hay más stock disponible de este producto.', true);
                }
            }

            // EDITAR
            if (e.target.classList.contains('editar') && modal) {
                const prod = modelo.obtenerTodos().find(p => p.id === id);
                if (prod) {
                    if (document.querySelector('#producto-id')) document.querySelector('#producto-id').value = prod.id;
                    if (document.querySelector('#codigo')) document.querySelector('#codigo').value = prod.codigo;
                    if (document.querySelector('#nombre')) document.querySelector('#nombre').value = prod.nombre;
                    if (document.querySelector('#categoria')) document.querySelector('#categoria').value = prod.categoria;
                    if (document.querySelector('#precio')) document.querySelector('#precio').value = prod.precio;
                    if (document.querySelector('#stock')) document.querySelector('#stock').value = prod.stock;

                    if (document.querySelector('#modal-titulo')) {
                        document.querySelector('#modal-titulo').textContent = 'Editar Producto';
                    }
                    modal.showModal();
                }
            }

            // ELIMINAR (Muestra el div usando la clase .activo)
            if (e.target.classList.contains('eliminar') && modalConfirmar) {
                idParaEliminar = id;
                modalConfirmar.classList.add('activo');
            }
        });
    }

    // Carga inicial de tarjetas
    renderTarjetas();
});