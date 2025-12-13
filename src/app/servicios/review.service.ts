// src/app/services/review.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {Reseña} from '../model/review.model';// Asegúrate de que la ruta sea correcta

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = 'http://localhost/api_proyecto/reviews'; // Ajusta el puerto si es necesario

  constructor(private http: HttpClient) { }

  /**
   * Obtiene todas las reseñas para un producto específico.
   * Corresponde a: GET /api/reviews/:id_product
   * @param id_product El ID del producto cuyas reseñas se desean obtener.
   * @returns Un Observable que emite un array de Reseñas.
   */
  obtenerReseñasPorProducto(id_product: number): Observable<Reseña[]> {
    const url = `${this.apiUrl}/${id_product}`;
    return this.http.get<Reseña[]>(url);
  }

  /**
   * Envía una nueva reseña al backend.
   * Corresponde a: POST /api/reviews
   * @param reseña Los datos de la nueva reseña (incluyendo ID_user, ID_product, rating y comment).
   * @returns Un Observable que emite la respuesta del servidor (el ID de la reseña creada).
   */
  crearReseña(reseña: Reseña): Observable<any> {
    return this.http.post(this.apiUrl, reseña);
  }
}