import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CarritoService } from '../../servicios/carrito.service';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carrito.component.html',
  styleUrl: './carrito.component.css'
})
export class CarritoComponent implements OnInit {

  productosEnCarrito: any[] = [];
  envio: number = 1500;

  constructor(
    private carritoService: CarritoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.carritoService.carrito$.subscribe(data => {
      console.log('🛒 CARRITO REAL:', data);
      this.productosEnCarrito = data;
    });

    // 🔑 CARGA INICIAL
    this.carritoService.cargarCarrito().subscribe();
  }

  agregarCantidad(item: any) {
    const nuevaCantidad = item.cantidad + 1;

    this.carritoService.actualizarCantidad(
      item.id_detalle_carrito,
      nuevaCantidad
    ).subscribe();
  }

  quitarCantidad(item: any) {
    if (item.cantidad > 1) {
      const nuevaCantidad = item.cantidad - 1;

      this.carritoService.actualizarCantidad(
        item.id_detalle_carrito,
        nuevaCantidad
      ).subscribe();
    }
  }

  eliminarProducto(item: any) {
    this.carritoService
      .eliminarProducto(item.id_detalle_carrito)
      .subscribe();
  }

  vaciarCarrito() {
    this.carritoService.vaciarCarrito().subscribe();
  }

  calcularSubtotal(): number {
    return this.productosEnCarrito.reduce(
      (total, item) => total + Number(item.subtotal),
      0
    );
  }

  calcularTotalConEnvio(): number {
    return this.calcularSubtotal() + this.envio;
  }

  irAFormulario() {
    this.router.navigate(['/pago']);
  }
}
