// modelos/mascotas.js

// Array de datos iniciales de prueba para mascotas
export const mascotasIniciales = [
    {
        codigo: 101,
        nombre: "Rocco",
        especie: "Perro",
        raza: "Dogo Argentino",
        edad: 4,
        salud: "Vacunación completa. Buen estado general.",
        clienteCodigo: 1 // Asociado a Juan Pérez (codigo: 1)
    },
    {
        codigo: 102,
        nombre: "Mishi",
        especie: "Gato",
        raza: "Siamés",
        edad: 2,
        salud: "Control anual al día. Alergia a ciertas marcas de alimento.",
        clienteCodigo: 2 // Asociado a María Gómez (codigo: 2)
    }
];

// Clase Mascota (Para instanciar nuevas mascotas)
export class Mascota {
    constructor(codigo, nombre, especie, raza, edad, salud, clienteCodigo) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.especie = especie;
        this.raza = raza;
        this.edad = edad;
        this.salud = salud;
        this.clienteCodigo = clienteCodigo;
    }
}