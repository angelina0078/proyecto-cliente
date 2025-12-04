// product-detail.component.ts (Example of use)

import { Component, OnInit } from '@angular/core';
import { ReviewService } from '../../servicios/review.service';
import { Reseña } from '../../model/review.model';
import { CommonModule } from '@angular/common'; // <-- ¡AÑADIR ESTA IMPORTACIÓN!
import { Producto } from '../../model/producto.model';

@Component({

  selector: 'app-detail',
  // 1. Declarar como standalone
  standalone: true,
  // 2. AÑADIR CommonModule (y otros que necesites) a la propiedad 'imports'
  imports: [
    CommonModule,
    // FormsModule // Añade si usas ngModel en la plantilla
  ],
  templateUrl: './detalle.component.html',
  styleUrls: ['./detalle.component.css']
})

export class ProductDetailComponent implements OnInit {
  productId = 123; // ID del producto actual
  reviews: Reseña[] = [];
  nuevaReseña: Reseña = { ID_user: 1, ID_product: this.productId, rating: 5, comment: '', date: '' };

  producto: Producto | undefined;
  constructor(private reviewService: ReviewService) { }

  ngOnInit() {
    this.cargarReseñas();
  }

  cargarReseñas() {
    this.reviewService.obtenerReseñasPorProducto(this.productId).subscribe({
      next: (res) => this.reviews = res,
      error: (err) => console.error('Error cargando reseñas', err)
    });
  }

  enviarReseña() {
    // Aquí podrías obtener la fecha actual si tu backend no lo hace
    this.nuevaReseña.date = new Date().toISOString().slice(0, 10);

    this.reviewService.crearReseña(this.nuevaReseña).subscribe({
      next: () => {
        alert('Reseña enviada con éxito!');
        this.cargarReseñas(); // Recargar la lista
        // Resetea el formulario de la reseña
        this.nuevaReseña.comment = '';
        this.nuevaReseña.rating = 5;
      },
      error: (err) => console.error('Error al enviar la reseña', err)
    });
  }
}