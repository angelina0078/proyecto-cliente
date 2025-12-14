import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompraService } from '../../servicios/compra.service';
import { CarritoService } from '../../servicios/carrito.service';
import { take } from 'rxjs';

@Component({
  selector: 'app-forma-pago',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './forma-pago.component.html',
  styleUrls: ['./forma-pago.component.css']
})
export class FormaPagoComponent {

  tarjeta = {
    numero: '',
    vencimiento: '',
    codigo: '',
    nombre: '',
    documento: ''
  };

  datos = {
    direccion: '',
    telefono: ''
  };

  mensaje: string = '';
  cargando: boolean = false;

  constructor(
    private router: Router,
    private compraService: CompraService,
    private carritoService: CarritoService
  ) {}

  finalizarCompra() {
    // 🔹 Suscribirse al carrito desde el servicio
    this.carritoService.obtenerCarrito().pipe(take(1)).subscribe({
      next: carrito => {

        if (carrito.length === 0) {
          this.mensaje = 'El carrito está vacío';
          return;
        }

        // Validar datos de tarjeta y comprador
        if (
          !this.tarjeta.numero || !this.tarjeta.vencimiento || !this.tarjeta.codigo ||
          !this.tarjeta.nombre || !this.tarjeta.documento ||
          !this.datos.direccion || !this.datos.telefono
        ) {
          this.mensaje = 'Completá todos los campos';
          return;
        }

        // Guardar carrito y datos de pago en localStorage para el ticket
        localStorage.setItem('carrito', JSON.stringify(carrito));
        localStorage.setItem('pago', JSON.stringify({ ...this.tarjeta, ...this.datos }));

        // Marcar cargando y llamar al backend
        this.cargando = true;
        const data = { direccion: this.datos.direccion, telefono: this.datos.telefono };

        this.compraService.finalizarCompra(data).subscribe({
          next: (res: any) => {
            this.mensaje = 'Compra realizada con éxito';

            // Navegar al ticket
            setTimeout(() => {
              this.router.navigate(['/ticket', res.id_compra]);
            }, 500);
          },
          error: err => {
            console.error(err);
            this.mensaje = 'Error al procesar compra.';
            this.cargando = false;
          }
        });
      },
      error: err => {
        this.mensaje = 'Error al cargar el carrito.';
        console.error(err);
      }
    });
  }
}
