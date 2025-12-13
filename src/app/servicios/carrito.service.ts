import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class CarritoService {

  private apiUrl = 'http://localhost/api_proyecto/public/carrito';

  private carritoSubject = new BehaviorSubject<any[]>([]);
  carrito$ = this.carritoSubject.asObservable();

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  // 🔐 Headers seguros para SSR
  private getHeaders() {
    let token = '';

    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token') ?? '';
    }

    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : ''
      })
    };
  }

  // 📦 Obtener carrito
  obtenerCarrito(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl, this.getHeaders());
  }

  // 🔄 Cargar carrito y sincronizar estado
  cargarCarrito(): Observable<any[]> {
    return this.obtenerCarrito().pipe(
      tap({
        next: items => this.carritoSubject.next(items),
        error: () => this.carritoSubject.next([])
      })
    );
  }

  // ➕ Agregar producto
  agregarAlCarrito(producto: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/agregar`,
      {
        id_producto: producto.id,
        cantidad: 1,
        precio_unitario: producto.precio
      },
      this.getHeaders()
    ).pipe(
      tap(r => {
        if (r?.carrito) this.carritoSubject.next(r.carrito);
      })
    );
  }

  // ✏️ ACTUALIZAR CANTIDAD (ESTE ERA EL QUE FALTABA)
  actualizarCantidad(idDetalleCarrito: number, cantidad: number): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/actualizar/${idDetalleCarrito}`,
      { cantidad },
      this.getHeaders()
    ).pipe(
      tap(r => {
        if (r?.carrito) this.carritoSubject.next(r.carrito);
      })
    );
  }

  // ❌ Eliminar producto
  eliminarProducto(idDetalleCarrito: number): Observable<any> {
    return this.http.delete<any>(
      `${this.apiUrl}/eliminar/${idDetalleCarrito}`,
      this.getHeaders()
    ).pipe(
      tap(r => {
        if (r?.carrito) this.carritoSubject.next(r.carrito);
      })
    );
  }

  // 🧹 Vaciar carrito
  vaciarCarrito(): Observable<any> {
    return this.http.delete<any>(
      `${this.apiUrl}/vaciar`,
      this.getHeaders()
    ).pipe(
      tap(() => this.carritoSubject.next([]))
    );
  }
}
