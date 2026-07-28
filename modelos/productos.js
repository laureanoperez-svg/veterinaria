export class ModeloProductos {
    constructor() {
        this.keyStorage = 'productos_veterinaria';
        localStorage.removeItem(this.keyStorage);
        this.inicializarDatos();
    }

    inicializarDatos() {
        if (!localStorage.getItem(this.keyStorage)) {
            const productosIniciales = [
                { 
                    id: '1', 
                    codigo: 'P-001', 
                    nombre: 'Alimento Perro Adulto 15kg', 
                    categoria: 'Alimentos', 
                    precio: 28500, 
                    stock: 5,
                    imagen : './imagenes/alimentos-pets.png'
                },
                { 
                    id: '2', 
                    codigo: 'P-002', 
                    nombre: 'Collar Regulable Mascotas', 
                    categoria: 'Accesorios', 
                    precio: 8200, 
                    stock: 12,
                    imagen: './imagenes/accesorios-pets.png'
                },
                { 
                    id: '3', 
                    codigo: 'P-003', 
                    nombre: 'Pelota Cuerda Mordillo', 
                    categoria: 'Juguetes', 
                    precio: 3400, 
                    stock: 8,
                    imagen: './imagenes/juguete-pets.png'
                }
            ];
            this.guardarEnStorage(productosIniciales);
        }
    }

    obtenerTodos() {
        return JSON.parse(localStorage.getItem(this.keyStorage)) || [];
    }

    guardarEnStorage(productos) {
        localStorage.setItem(this.keyStorage, JSON.stringify(productos));
    }

    guardar(producto) {
        const productos = this.obtenerTodos();
        if (producto.id) {
            const index = productos.findIndex(p => p.id === producto.id);
            if (index !== -1) productos[index] = producto;
        } else {
            producto.id = Date.now().toString();
            productos.push(producto);
        }
        this.guardarEnStorage(productos);
    }

    eliminar(id) {
        const productos = this.obtenerTodos().filter(p => p.id !== id);
        this.guardarEnStorage(productos);
    }

    // Método para simular compra y restar del Stock
    comprar(id) {
        const productos = this.obtenerTodos();
        const producto = productos.find(p => p.id === id);

        if (producto && producto.stock > 0) {
            producto.stock -= 1;
            this.guardarEnStorage(productos);
            return { exito: true, stockRestante: producto.stock };
        }
        return { exito: false, mensaje: "Sin stock disponible" };
    }
}