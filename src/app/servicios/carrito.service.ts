import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Producto } from '../model/producto.model';

@Injectable({
  providedIn: 'root'
})
export class CarritoService {

  // ================================================
  // 📦 PRODUCTOS LOCALES (tu parte original)
  // ================================================
  private productos: Producto[] = [
    {
      id: 1,
      nombre: 'Impresora HP Deskjet',
      descripcion: 'Impresora económica de buena calidad.',
      precio: 999,
      imagen: 'assets/img/hp.jpg',
      disponibilidad: true,
      categoria: 'impresoras',
      marca: 'HP'
    },
    {
      id: 2,
      nombre: 'Impresora Epson EcoTank',
      descripcion: 'Muy buen rendimiento de tinta.',
      precio: 1200,
      imagen: 'assets/img/epson.jpg',
      disponibilidad: true,
      categoria: 'impresoras',
      marca: 'Epson'
    }
  ];
  eliminarDelCarrito: any;

  getProductos(): Producto[] {
    return this.productos;
  }

  getProductoById(id: number): Producto | undefined {
    return this.productos.find(p => p.id === id);
  }

  // ================================================
  // 🛒 CARRITO CON OBSERVABLE (profesional)
  // ================================================
  private carritoSubject = new BehaviorSubject<{ producto: Producto; cantidad: number }[]>([]);
  carrito$ = this.carritoSubject.asObservable();


  constructor() { }


  // ================================================
  // ➕ AGREGAR AL CARRITO
  // ================================================
  agregarAlCarrito(producto: Producto) {

    const carrito = this.carritoSubject.getValue();
    const encontrado = carrito.find(p => p.producto.id === producto.id);

    if (encontrado) {
      encontrado.cantidad++;
      this.carritoSubject.next([...carrito]);
    } else {
      this.carritoSubject.next([...carrito, { producto, cantidad: 1 }]);
    }

    this.dispararAnimacionCarrito(); // 🔥 Animación suave
  }

  // ================================================
  // 🗑 ELIMINAR PRODUCTO
  // ================================================
  eliminarProducto(productoId: number) {
    const carrito = this.carritoSubject
      .getValue()
      .filter(item => item.producto.id !== productoId);

    this.carritoSubject.next(carrito);
    this.dispararAnimacionCarrito(); // ✨ animación suave al eliminar
  }

  // ================================================
  // 🧹 VACIAR CARRITO
  // ================================================
  vaciarCarrito() {
    this.carritoSubject.next([]);
    this.dispararAnimacionCarrito();
  }

  // ================================================
  // 🔼 ACTUALIZAR CANTIDAD
  // ================================================
  actualizarCantidad(id: number, cantidad: number) {
    const carrito = this.carritoSubject.getValue().map(item => {
      if (item.producto.id === id) {
        return { ...item, cantidad };
      }
      return item;
    });

    this.carritoSubject.next(carrito);
  }

  // ================================================
  // 💰 TOTAL
  // ================================================
  obtenerTotal(): number {
    return this.carritoSubject.getValue()
      .reduce((t, item) => t + item.producto.precio * item.cantidad, 0);
  }

  // ======================================================
// 📌 MÉTODOS NECESARIOS PARA QUE TU CÓDIGO NO DÉ ERRORES
// ======================================================

// 👉 devuelve los productos del carrito (los que se muestran en compras)
obtenerProductos() {
  return this.carritoSubject.getValue();
}
// 👉 COMPATIBILIDAD: tu proyecto usa este nombre mal escrito
agregarAlcarrito(producto: Producto) {
  this.agregarAlCarrito(producto);
}


  // ================================================
  // ✨ ANIMACIÓN SUAVE GLOBAL
  // ================================================
  dispararAnimacionCarrito() {
    const event = new CustomEvent('carrito-animacion');
    window.dispatchEvent(event);
  }
}
