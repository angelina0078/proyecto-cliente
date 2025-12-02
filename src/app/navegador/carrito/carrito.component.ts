import { Component, OnInit } from '@angular/core';
import { Producto } from '../../model/producto.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CarritoService } from '../../servicios/carrito.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-carrito',
  imports: [CommonModule, FormsModule],
  templateUrl: './carrito.component.html',
  styleUrl: './carrito.component.css'
})
export class CarritoComponent implements OnInit {

  productosEnCarrito: { producto: Producto; cantidad: number }[] = [];
  envio: number = 1500;

  constructor(
    private carritoService: CarritoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.carritoService.carrito$.subscribe((producto) => {
      this.productosEnCarrito = producto;
    });
  }

  agregarCantidad(index: number) {
    this.productosEnCarrito[index].cantidad++;
    this.carritoService.actualizarCantidad(
      this.productosEnCarrito[index].producto.id,
      this.productosEnCarrito[index].cantidad
    );
  }

  quitarCantidad(index: number) {
    if (this.productosEnCarrito[index].cantidad > 1) {
      this.productosEnCarrito[index].cantidad--;
      this.carritoService.actualizarCantidad(
        this.productosEnCarrito[index].producto.id,
        this.productosEnCarrito[index].cantidad
      );
    }
  }

  eliminarProducto(productoId: number) {
    this.carritoService.eliminarProducto(productoId);
  }

  vaciarCarrito() {
    this.carritoService.vaciarCarrito();
  }

  calcularSubtotal(): number {
    return this.productosEnCarrito.reduce((total, item) => {
      return total + item.producto.precio * item.cantidad;
    }, 0);
  }

  calcularTotalConEnvio(): number {
    return this.calcularSubtotal() + this.envio;
  }

  irAFormulario() {
    this.router.navigate(['/compras']);
  }
}
